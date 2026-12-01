// =====================================================================
// Geometría de roca irregular (asteroides, Fobos, Deimos)
// =====================================================================
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * @param {{ entre: (min: number, max: number) => number }} aleatorio
 * @param {object} [opciones]
 * @param {number} [opciones.detalle=1]             subdivisiones del icosaedro (0 = 12 vértices)
 * @param {number} [opciones.irregularidad=0.25]     desplazamiento radial máximo (fracción del radio)
 * @param {number[]} [opciones.proporciones]         escala [x, y, z] para cuerpos alargados
 */
export function crearGeometriaRoca(aleatorio, { detalle = 1, irregularidad = 0.25, proporciones = [1, 0.8, 1] } = {}) {
  let geometria = new THREE.IcosahedronGeometry(1, detalle);
  geometria.deleteAttribute('normal');
  geometria.deleteAttribute('uv');
  // IcosahedronGeometry no es indexada: cada triángulo tiene sus propios vértices.
  // Se fusionan los duplicados para que, al desplazarlos, las caras sigan unidas.
  geometria = mergeVertices(geometria);

  const posiciones = geometria.attributes.position;
  const vertice = new THREE.Vector3();
  const [sx, sy, sz] = proporciones;
  for (let i = 0; i < posiciones.count; i++) {
    vertice.fromBufferAttribute(posiciones, i)
      .multiplyScalar(1 + aleatorio.entre(-irregularidad, irregularidad));
    posiciones.setXYZ(i, vertice.x * sx, vertice.y * sy, vertice.z * sz);
  }
  geometria.computeVertexNormals();
  return geometria;
}
