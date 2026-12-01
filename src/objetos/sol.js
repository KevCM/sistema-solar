// =====================================================================
// Sol: malla emisiva + resplandor + luz puntual con sombras
// (Unidad II: Iluminación)
// =====================================================================
import * as THREE from 'three';
import { cargarTextura } from '../nucleo/texturas.js';
import { DATOS_SOL } from '../datos/sistemaSolar.js';

const ESCALA_ROTACION = 0.05; // misma escala visual que los planetas
const TAMANO_MAPA_SOMBRAS = 2048; // resolución de cada cara del mapa cúbico

/** Textura de resplandor generada en un canvas: gradiente radial + dos rayos a 45°. */
function crearTexturaResplandor() {
  const lienzo = document.createElement('canvas');
  lienzo.width = lienzo.height = 256;
  const ctx = lienzo.getContext('2d');

  const gradiente = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gradiente.addColorStop(0.00, 'rgba(255, 245, 210, 1)');
  gradiente.addColorStop(0.12, 'rgba(255, 205, 110, 0.65)');
  gradiente.addColorStop(0.35, 'rgba(255, 140, 40, 0.20)');
  gradiente.addColorStop(1.00, 'rgba(255, 100, 0, 0)');
  ctx.fillStyle = gradiente;
  ctx.fillRect(0, 0, 256, 256);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.translate(128, 128);
  ctx.rotate(Math.PI / 4);
  const rayo = ctx.createLinearGradient(-128, 0, 128, 0);
  rayo.addColorStop(0.0, 'rgba(255, 190, 120, 0)');
  rayo.addColorStop(0.5, 'rgba(255, 225, 180, 0.6)');
  rayo.addColorStop(1.0, 'rgba(255, 190, 120, 0)');
  ctx.fillStyle = rayo;
  ctx.fillRect(-128, -1.5, 256, 3);
  ctx.rotate(Math.PI / 2);
  ctx.fillRect(-128, -1.5, 256, 3);
  ctx.restore();

  const textura = new THREE.CanvasTexture(lienzo);
  textura.colorSpace = THREE.SRGBColorSpace;
  return textura;
}

function crearSpriteResplandor(textura, escala, opacidad) {
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: textura, blending: THREE.AdditiveBlending,
    transparent: true, depthWrite: false, opacity: opacidad
  }));
  sprite.scale.set(escala, escala, 1);
  return sprite;
}

/**
 * Crea el Sol y su luz. La luz está en el origen (0,0,0), dentro de la malla;
 * por eso el Sol NO proyecta sombra (taparía toda la escena).
 */
export function crearSol(escena) {
  const malla = new THREE.Mesh(
    new THREE.SphereGeometry(DATOS_SOL.radio, 64, 64),
    new THREE.MeshStandardMaterial({
      color: 0x000000,                         // sin componente difusa: no depende de la luz
      emissive: 0xffffff,                      // el brillo es luz propia del material
      emissiveMap: cargarTextura(DATOS_SOL.textura),
      emissiveIntensity: 1.4
    })
  );
  malla.name = DATOS_SOL.nombre;
  escena.add(malla);

  const texturaResplandor = crearTexturaResplandor();
  malla.add(crearSpriteResplandor(texturaResplandor, 60, 1.0));   // halo cercano con rayos
  malla.add(crearSpriteResplandor(texturaResplandor, 140, 0.35)); // corona amplia y tenue

  // Luz puntual sin atenuación (decay = 0) para que los planetas lejanos sigan iluminados.
  const luz = new THREE.PointLight(0xffffff, 3, 0, 0);
  luz.position.set(0, 0, 0);
  luz.castShadow = true;
  luz.shadow.mapSize.set(TAMANO_MAPA_SOMBRAS, TAMANO_MAPA_SOMBRAS);
  luz.shadow.camera.near = DATOS_SOL.radio;  // nada proyecta sombra dentro del Sol
  luz.shadow.camera.far = 260;               // cubre hasta Neptuno y sus satélites (~170)
  luz.shadow.bias = -0.0005;                 // evita el "acné" de sombra en las superficies
  luz.shadow.radius = 4;                     // radio del filtro PCF: bordes de sombra más suaves
  escena.add(luz);

  // Luz ambiental mínima: el lado nocturno no queda 100 % negro.
  escena.add(new THREE.AmbientLight(0xffffff, 0.03));

  return {
    datos: DATOS_SOL,
    malla,
    luz,
    actualizar(dias) {
      malla.rotation.y = 2 * Math.PI * dias / DATOS_SOL.periodoRotacion * ESCALA_ROTACION;
    }
  };
}
