// =====================================================================
// Carga de texturas (Unidad II: Mapeo UV)
// Un único LoadingManager permite mostrar el progreso de carga en pantalla.
// =====================================================================
import * as THREE from 'three';

const gestorCarga = new THREE.LoadingManager();
const cargador = new THREE.TextureLoader(gestorCarga);
const cargadorImagenes = new THREE.ImageLoader(gestorCarga);
let anisotropiaMaxima = 1;

/** Debe llamarse una vez creado el renderer para conocer la anisotropía del GPU. */
export function configurarTexturas(renderer) {
  anisotropiaMaxima = renderer.capabilities.getMaxAnisotropy();
}

/**
 * Carga una textura de /public/textures.
 * @param {string} archivo
 * @param {{ esColor?: boolean }} opciones  esColor=false para mapas de datos
 *        (alphaMap, máscaras): se leen en espacio lineal, sin decodificar sRGB.
 */
export function cargarTextura(archivo, { esColor = true } = {}) {
  const textura = cargador.load(`/textures/${archivo}`);
  textura.colorSpace = esColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  textura.anisotropy = anisotropiaMaxima; // nitidez en ángulos oblicuos
  return textura;
}

/**
 * Configura una textura creada en un <canvas> (texturas procedurales o derivadas).
 * @param {HTMLCanvasElement} lienzo
 * @param {{ esColor?: boolean }} opciones
 */
export function texturaDesdeLienzo(lienzo, { esColor = true } = {}) {
  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = esColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  textura.anisotropy = anisotropiaMaxima;
  return textura;
}

/** Carga una imagen de /public/textures para leer sus píxeles en un canvas. */
export function cargarImagen(archivo, alCargar) {
  cargadorImagenes.load(`/textures/${archivo}`, alCargar);
}

/**
 * Conecta el gestor de carga con la pantalla de carga del HTML.
 * @param {HTMLElement} pantalla  contenedor que se oculta al terminar
 * @param {HTMLElement} barra     elemento cuyo ancho refleja el progreso
 * @param {() => void} [alTerminar]
 */
export function enlazarPantallaCarga(pantalla, barra, alTerminar = () => {}) {
  gestorCarga.onProgress = (_url, cargados, total) => {
    barra.style.width = `${Math.round((cargados / total) * 100)}%`;
  };
  gestorCarga.onLoad = () => {
    pantalla.classList.add('oculta');
    alTerminar();
  };
  gestorCarga.onError = (url) => console.error(`No se pudo cargar la textura: ${url}`);
}
