// =====================================================================
// Planeta: jerarquía de transformaciones (Unidad I) + cinemática (Unidad III)
// =====================================================================
import * as THREE from 'three';
import { cargarTextura } from '../nucleo/texturas.js';
import { estadoOrbital, radioEnAnomalia } from '../fisica/kepler.js';
import { crearAnillos } from './anillos.js';
import { crearAtmosfera } from './atmosfera.js';

// Rotación axial ralentizada 20×: a 10 días/s la real se vería como parpadeo.
export const ESCALA_ROTACION = 0.05;
const SEGMENTOS_ORBITA = 256;
const COLOR_ORBITA = 0x5a6070;
const EJE_X = new THREE.Vector3(1, 0, 0);
const EJE_Y = new THREE.Vector3(0, 1, 0);
const aRadianes = THREE.MathUtils.degToRad;

/**
 * Orientación de un plano orbital a partir de los elementos keplerianos:
 * q = Ry(Ω) · Rx(i) · Ry(ω). El perihelio queda sobre el eje +X local.
 */
export function orientacionPlanoOrbital(nodoAscendente, inclinacion, argumentoPerihelio) {
  return new THREE.Quaternion()
    .setFromAxisAngle(EJE_Y, aRadianes(nodoAscendente))
    .multiply(new THREE.Quaternion().setFromAxisAngle(EJE_X, aRadianes(inclinacion)))
    .multiply(new THREE.Quaternion().setFromAxisAngle(EJE_Y, aRadianes(argumentoPerihelio)));
}

/**
 * Inclina el eje Y local `oblicuidad` grados hacia la longitud eclíptica `azimut`.
 * El eje de giro k = Y × d es perpendicular al plano que contiene a Y y a la dirección d.
 */
function orientacionEje(oblicuidad, azimut) {
  const lambda = aRadianes(azimut);
  const ejeGiro = new THREE.Vector3(-Math.sin(lambda), 0, -Math.cos(lambda));
  return new THREE.Quaternion().setFromAxisAngle(ejeGiro, aRadianes(oblicuidad));
}

/** Elipse con foco en el origen, muestreada en anomalía verdadera. */
export function crearLineaOrbita(semiejeMayor, excentricidad) {
  const puntos = [];
  for (let i = 0; i < SEGMENTOS_ORBITA; i++) {
    const nu = (i / SEGMENTOS_ORBITA) * Math.PI * 2;
    const r = radioEnAnomalia(semiejeMayor, excentricidad, nu);
    // Mismo convenio que Ry(ν) aplicado a (r, 0, 0): (r·cos ν, 0, −r·sen ν)
    puntos.push(new THREE.Vector3(r * Math.cos(nu), 0, -r * Math.sin(nu)));
  }
  const linea = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(puntos),
    new THREE.LineBasicMaterial({ color: COLOR_ORBITA, transparent: true, opacity: 0.7 })
  );
  linea.name = 'Orbita';
  return linea;
}

/** Construye la jerarquía completa de un planeta a partir de sus datos. */
export function crearPlaneta(datos) {
  const planoOrbital = new THREE.Group();
  planoOrbital.name = `PlanoOrbital_${datos.nombre}`;
  planoOrbital.quaternion.copy(orientacionPlanoOrbital(
    datos.nodoAscendente, datos.inclinacionOrbital, datos.longPerihelio - datos.nodoAscendente
  ));

  const pivote = new THREE.Group();
  pivote.name = `Pivote_${datos.nombre}`;
  planoOrbital.add(pivote);

  const grupo = new THREE.Group();
  grupo.name = `Grupo_${datos.nombre}`;
  pivote.add(grupo);

  const eje = new THREE.Group();
  eje.name = `Eje_${datos.nombre}`;
  eje.quaternion.copy(orientacionEje(datos.oblicuidad, datos.azimutPolo));
  grupo.add(eje);

  const malla = new THREE.Mesh(
    new THREE.SphereGeometry(datos.radio, 64, 64),
    new THREE.MeshStandardMaterial({ map: cargarTextura(datos.textura) })
  );
  malla.name = datos.nombre;
  malla.castShadow = true;
  malla.receiveShadow = true;
  eje.add(malla);

  if (datos.anillos) malla.add(crearAnillos(datos.radio, datos.anillos));
  if (datos.brilloAtmosferico) eje.add(crearAtmosfera(datos.radio, datos.brilloAtmosferico));

  const orbita = crearLineaOrbita(datos.distancia, datos.excentricidad);
  planoOrbital.add(orbita);

  const rotacionAcumulada = new THREE.Quaternion();
  let estado = { anomaliaVerdadera: 0, radioRelativo: 1 };

  return {
    datos, planoOrbital, pivote, grupo, eje, malla, orbita,

    /** r/a actual: 1 − e en el perihelio, 1 + e en el afelio. */
    get radioRelativo() { return estado.radioRelativo; },
    /** Ángulo ν (rad) medido desde el perihelio. */
    get anomaliaVerdadera() { return estado.anomaliaVerdadera; },

    actualizar(dias) {
      estado = estadoOrbital(datos, dias);

      // Traslación: ángulo en el pivote y radio en el grupo (coordenadas polares).
      pivote.rotation.y = estado.anomaliaVerdadera;
      grupo.position.x = datos.distancia * estado.radioRelativo;

      // Contrarrotación: grupo = (PlanoOrbital · Pivote)⁻¹ → orientación fija respecto a las estrellas.
      rotacionAcumulada.copy(planoOrbital.quaternion).multiply(pivote.quaternion).invert();
      grupo.quaternion.copy(rotacionAcumulada);

      // Rotación propia. Los retrógrados (Venus, Urano) ya giran "al revés" porque
      // su oblicuidad > 90° voltea el eje; por eso el periodo se usa siempre positivo.
      malla.rotation.y = 2 * Math.PI * dias / datos.periodoRotacion * ESCALA_ROTACION;
    }
  };
}
