// =====================================================================
// Anillos de Saturno (Unidad II: Mapeo UV · Sombras)
// =====================================================================
import * as THREE from 'three';
import { cargarTextura } from '../nucleo/texturas.js';

const SEGMENTOS = 128;
const UMBRAL_ALFA_SOMBRA = 0.35; // por debajo de este alfa el anillo no bloquea la luz

/**
 * RingGeometry trae UV planares (proyección del disco sobre un cuadrado), pero la
 * textura de los anillos es una franja radial. Se recalcula u = distancia radial
 * normalizada para que cada anillo concéntrico lea una columna de la textura.
 */
function remapearUVRadial(geometria, radioInterno, radioExterno) {
  const posiciones = geometria.attributes.position;
  const uv = geometria.attributes.uv;
  const vertice = new THREE.Vector3();
  for (let i = 0; i < posiciones.count; i++) {
    vertice.fromBufferAttribute(posiciones, i);
    uv.setXY(i, (vertice.length() - radioInterno) / (radioExterno - radioInterno), 0.5);
  }
}

/**
 * @param {number} radioPlaneta
 * @param {{ textura: string, radioInterno: number, radioExterno: number }} config
 *        radios expresados como múltiplos del radio del planeta.
 */
export function crearAnillos(radioPlaneta, { textura, radioInterno, radioExterno }) {
  const rInterno = radioPlaneta * radioInterno;
  const rExterno = radioPlaneta * radioExterno;

  const geometria = new THREE.RingGeometry(rInterno, rExterno, SEGMENTOS, 1);
  remapearUVRadial(geometria, rInterno, rExterno);

  const mapa = cargarTextura(textura);
  const anillos = new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({
    map: mapa, side: THREE.DoubleSide, transparent: true, depthWrite: false,
    // Con Lambert puro (N·L) los anillos casi desaparecen cuando el Sol los ilumina
    // de canto. Una emisión tenue con la misma textura aproxima la luz que dispersan
    // sus partículas de hielo; la sombra de Saturno sigue notándose encima.
    emissive: 0xffffff, emissiveMap: mapa, emissiveIntensity: 0.18
  }));
  anillos.rotation.x = -Math.PI / 2; // del plano XY al plano ecuatorial XZ
  anillos.name = 'Anillos';

  // Sombras: los anillos proyectan sombra sobre Saturno y reciben la del planeta.
  // Con una PointLight, three.js genera la sombra con MeshDistanceMaterial; se usa uno
  // propio con la misma textura y alphaTest para que la División de Cassini deje pasar luz.
  anillos.castShadow = true;
  anillos.receiveShadow = true;
  anillos.customDistanceMaterial = new THREE.MeshDistanceMaterial({
    map: mapa, alphaTest: UMBRAL_ALFA_SOMBRA, side: THREE.DoubleSide
  });

  return anillos;
}
