// =====================================================================
// Etiquetas flotantes
// =====================================================================
import { Vector3 } from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js';

const _posicion = new Vector3();

export class CapaEtiquetas {
  constructor() {
    this.renderer = new CSS2DRenderer();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.domElement.className = 'capa-etiquetas';
    document.body.appendChild(this.renderer.domElement);
    this.porNombre = new Map();
    this.conAlturaMundo = []; // etiquetas cuya altura se mide hacia el "arriba" del mundo
  }

  /**
   * @param {string} texto
   * @param {THREE.Object3D} ancla  objeto al que sigue la etiqueta
   * @param {object} opciones
   * @param {() => void} opciones.alHacerClic
   * @param {number} [opciones.altura]       desplazamiento sobre el ancla en su eje Y local
   * @param {number} [opciones.alturaMundo]  desplazamiento hacia +Y del MUNDO; se usa cuando el eje
   *        local del ancla está inclinado (las lunas de Urano orbitan en un plano casi vertical)
   */
  crear(texto, ancla, { alHacerClic, altura = 0, alturaMundo }) {
    const elemento = document.createElement('button');
    elemento.type = 'button';
    elemento.className = 'etiqueta';
    elemento.textContent = texto;
    elemento.addEventListener('click', alHacerClic);

    const etiqueta = new CSS2DObject(elemento);
    etiqueta.position.set(0, altura, 0);
    etiqueta.center.set(0.5, 1); 
    ancla.add(etiqueta);
    if (alturaMundo !== undefined) this.conAlturaMundo.push({ etiqueta, ancla, alturaMundo });
    this.porNombre.set(texto, elemento);
    return etiqueta;
  }

  marcarActiva(nombre) {
    for (const [texto, elemento] of this.porNombre) {
      elemento.classList.toggle('activa', texto === nombre);
    }
  }

  /** Muestra u oculta todas las etiquetas. */
  establecerVisibilidad(visible) {
    this.renderer.domElement.classList.toggle('oculta', !visible);
  }

  render(escena, camara) {
    // Punto "arriba" en el mundo convertido al espacio local del ancla (inversa de su matriz de mundo).
    for (const { etiqueta, ancla, alturaMundo } of this.conAlturaMundo) {
      ancla.getWorldPosition(_posicion);
      _posicion.y += alturaMundo;
      etiqueta.position.copy(ancla.worldToLocal(_posicion));
    }
    this.renderer.render(escena, camara);
  }

  redimensionar() {
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
}
