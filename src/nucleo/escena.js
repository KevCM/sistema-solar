// =====================================================================
// Escena, renderer WebGL y fondo estelar
// =====================================================================
import * as THREE from 'three';
import { cargarTextura } from './texturas.js';

/** Crea el renderer con sombras habilitadas y lo inserta en el contenedor. */
export function crearRenderer(contenedor) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Shadow mapping: la PointLight del Sol genera un mapa de sombras cúbico
  // (6 caras). PCF suaviza los bordes promediando varias muestras.
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;

  contenedor.appendChild(renderer.domElement);
  return renderer;
}

/**
 * Crea la escena con el fondo estelar equirectangular.
 * Se devuelve la textura del fondo para poder quitarla en proyección ortográfica.
 */
export function crearEscena() {
  const escena = new THREE.Scene();
  const fondoEstrellas = cargarTextura('estrellas.jpg');
  fondoEstrellas.mapping = THREE.EquirectangularReflectionMapping;
  escena.background = fondoEstrellas;
  return { escena, fondoEstrellas };
}
