// =====================================================================
// Selección por clic con THREE.Raycaster
// =====================================================================
import * as THREE from 'three';

const TOLERANCIA_ARRASTRE_PX = 5; // más que esto es un giro de cámara, no un clic

/**
 * @param {object} opciones
 * @param {HTMLCanvasElement} opciones.lienzo
 * @param {() => THREE.Camera} opciones.obtenerCamara  la cámara activa puede cambiar
 * @param {THREE.Object3D[]} opciones.mallas
 * @param {(malla: THREE.Object3D) => void} opciones.alSeleccionar
 * @param {() => void} opciones.alClicVacio
 */
export function habilitarSeleccion({ lienzo, obtenerCamara, mallas, alSeleccionar, alClicVacio }) {
  const raycaster = new THREE.Raycaster();
  const puntero = new THREE.Vector2();
  let inicio = null;

  lienzo.addEventListener('pointerdown', (e) => {
    inicio = { x: e.clientX, y: e.clientY };
  });

  lienzo.addEventListener('pointerup', (e) => {
    if (!inicio) return;
    const desplazamiento = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y);
    inicio = null;
    if (desplazamiento > TOLERANCIA_ARRASTRE_PX) return;

    const rect = lienzo.getBoundingClientRect();
    puntero.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    puntero.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(puntero, obtenerCamara());

    const impacto = raycaster.intersectObjects(mallas, false)[0];
    if (impacto) alSeleccionar(impacto.object);
    else alClicVacio();
  });
}
