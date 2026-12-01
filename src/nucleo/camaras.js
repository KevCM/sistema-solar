// =====================================================================
// Sistema de cámaras (Unidad I: Proyecciones · Unidad III: Animación)
// =====================================================================
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

const CAMPO_VISION = 60; // grados (vertical)
const TAN_MEDIO_CAMPO = Math.tan(THREE.MathUtils.degToRad(CAMPO_VISION / 2));
const PLANO_CERCANO = 0.1;
const PLANO_LEJANO = 4000;
const DISTANCIA_MIN = 2;
const DISTANCIA_MAX = 1000;
// En proyección ortográfica el tamaño aparente no depende de la distancia,
// así que la cámara se mantiene lejos para no recortar objetos con el plano cercano.
const DISTANCIA_CAMARA_ORTO = 900;
const DURACION_TRANSICION = 1.2; // segundos (tiempo real, no simulado)
const DISTANCIA_VISTA_GENERAL = 200; // al soltar un cuerpo, la cámara se aleja al menos esto del Sol
const POSICION_INICIAL = new THREE.Vector3(0, 140, 260);

/** Curva ease-in-out cúbica: arranca y frena suavemente. */
const suavizar = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export class SistemaCamaras {
  constructor(lienzo) {
    const aspecto = window.innerWidth / window.innerHeight;

    this.perspectiva = new THREE.PerspectiveCamera(CAMPO_VISION, aspecto, PLANO_CERCANO, PLANO_LEJANO);
    this.perspectiva.position.copy(POSICION_INICIAL);

    this.ortografica = new THREE.OrthographicCamera(-1, 1, 1, -1, PLANO_CERCANO, PLANO_LEJANO);
    this.semialturaOrto = 100; // semialtura del volumen de visión con zoom = 1

    this.activa = this.perspectiva;

    this.controles = new OrbitControls(this.perspectiva, lienzo);
    this.controles.enableDamping = true;
    this.controles.minDistance = DISTANCIA_MIN;
    this.controles.maxDistance = DISTANCIA_MAX;

    this.objetivo = null;   // Object3D que la cámara sigue
    this.transicion = null; // estado de la animación de encuadre en curso

    this._posObjetivo = new THREE.Vector3();
    this._destinoCamara = new THREE.Vector3();
    this._desplazamiento = new THREE.Vector3();
    this._origen = new THREE.Vector3(0, 0, 0);
  }

  get esOrtografica() {
    return this.activa === this.ortografica;
  }

  /**
   * Distancia de una cámara en perspectiva que mostraría el mismo encuadre.
   * En ortográfica se deduce del zoom: semialtura visible = d·tan(fov/2).
   */
  distanciaEquivalente() {
    if (!this.esOrtografica) return this.activa.position.distanceTo(this.controles.target);
    return this.semialturaOrto / this.ortografica.zoom / TAN_MEDIO_CAMPO;
  }

  /** Cambia entre perspectiva y ortográfica conservando el encuadre. Devuelve true si quedó ortográfica. */
  alternarProyeccion() {
    // Una transición a medias guarda datos de la otra cámara: se da por terminada.
    this.transicion = null;
    this.controles.enabled = true;

    const objetivo = this.controles.target;
    const direccion = this.activa.position.clone().sub(objetivo).normalize();
    const distancia = this.distanciaEquivalente();
    const anterior = this.activa;

    if (this.esOrtografica) {
      this.perspectiva.position.copy(objetivo).addScaledVector(direccion, distancia);
      this.activa = this.perspectiva;
    } else {
      this.semialturaOrto = distancia * TAN_MEDIO_CAMPO;
      this.ortografica.zoom = 1;
      this.ortografica.position.copy(objetivo).addScaledVector(direccion, DISTANCIA_CAMARA_ORTO);
      this.controles.minZoom = this.semialturaOrto / (DISTANCIA_MAX * TAN_MEDIO_CAMPO);
      this.controles.maxZoom = this.semialturaOrto / (DISTANCIA_MIN * TAN_MEDIO_CAMPO);
      this.activa = this.ortografica;
      this.ajustarVolumenOrtografico();
    }

    this.activa.up.copy(anterior.up);
    this.activa.lookAt(objetivo);
    this.controles.object = this.activa;
    this.controles.update();
    return this.esOrtografica;
  }

  /** Volumen de visión ortográfico: caja [−w, w] × [−h, h] con w = h·aspecto. */
  ajustarVolumenOrtografico() {
    const aspecto = window.innerWidth / window.innerHeight;
    const h = this.semialturaOrto;
    Object.assign(this.ortografica, { left: -h * aspecto, right: h * aspecto, top: h, bottom: -h });
    this.ortografica.updateProjectionMatrix();
  }

  redimensionar() {
    this.perspectiva.aspect = window.innerWidth / window.innerHeight;
    this.perspectiva.updateProjectionMatrix();
    this.ajustarVolumenOrtografico();
  }

  /**
   * Inicia la transición hacia un cuerpo y lo sigue al terminar.
   * @param {THREE.Object3D} objeto
   * @param {number} distanciaFinal  distancia (o equivalente ortográfico) a la que se encuadra
   * @param {THREE.Vector3} [direccion]  desde dónde mirar (unitario); por omisión, desde la cámara actual
   */
  enfocar(objeto, distanciaFinal, direccion) {
    this.objetivo = objeto;
    objeto.getWorldPosition(this._posObjetivo);
    this._iniciarTransicion({
      distanciaFinal,
      direccion: direccion ?? this.activa.position.clone().sub(this._posObjetivo).normalize()
    });
  }

  /** Deja de seguir al cuerpo y regresa suavemente a una vista general centrada en el Sol. */
  liberar() {
    this.objetivo = null;
    const distanciaAlSol = this.esOrtografica ? this.distanciaEquivalente() : this.activa.position.length();
    this._iniciarTransicion({
      distanciaFinal: Math.max(distanciaAlSol, DISTANCIA_VISTA_GENERAL),
      direccion: this.activa.position.clone().normalize()
    });
  }

  _iniciarTransicion({ distanciaFinal, direccion }) {
    this.transicion = {
      progreso: 0,
      distanciaFinal,
      direccion,
      direccionOrto: this.activa.position.clone().sub(this.controles.target).normalize(),
      objetivoInicial: this.controles.target.clone(),
      camaraInicial: this.activa.position.clone(),
      zoomInicial: this.ortografica.zoom
    };
    this.controles.enabled = false; // evita que el usuario pelee con la animación
  }

  /** Avanza transición/seguimiento y actualiza los controles. Llamar una vez por cuadro. */
  actualizar(dt) {
    if (this.transicion) {
      this._avanzarTransicion(dt);
    } else if (this.objetivo) {
      // Seguimiento: misma traslación para cámara y objetivo → la vista relativa se conserva.
      this.objetivo.getWorldPosition(this._posObjetivo);
      this._desplazamiento.subVectors(this._posObjetivo, this.controles.target);
      this.controles.target.add(this._desplazamiento);
      this.activa.position.add(this._desplazamiento);
    }
    this.controles.update();
  }

  _avanzarTransicion(dt) {
    const t = this.transicion;
    t.progreso = Math.min(t.progreso + dt / DURACION_TRANSICION, 1);
    const s = suavizar(t.progreso);

    // El destino se recalcula cada cuadro porque el cuerpo sigue orbitando.
    const destino = this.objetivo ? this.objetivo.getWorldPosition(this._posObjetivo) : this._origen;
    this.controles.target.lerpVectors(t.objetivoInicial, destino, s);

    if (this.esOrtografica) {
      // El zoom se interpola en escala geométrica para que el acercamiento se perciba uniforme.
      const zoomFinal = this.semialturaOrto / (t.distanciaFinal * TAN_MEDIO_CAMPO);
      this.ortografica.zoom = t.zoomInicial * Math.pow(zoomFinal / t.zoomInicial, s);
      this.ortografica.updateProjectionMatrix();
      this.activa.position.copy(this.controles.target).addScaledVector(t.direccionOrto, DISTANCIA_CAMARA_ORTO);
    } else {
      this._destinoCamara.copy(destino).addScaledVector(t.direccion, t.distanciaFinal);
      this.activa.position.lerpVectors(t.camaraInicial, this._destinoCamara, s);
    }

    if (t.progreso >= 1) {
      this.transicion = null;
      this.controles.enabled = true;
    }
  }
}
