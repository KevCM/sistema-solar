// =====================================================================
// Detalles de la Tierra: océanos especulares, luces nocturnas y nubes
// =====================================================================
import * as THREE from 'three';
import { cargarTextura, cargarImagen, texturaDesdeLienzo } from '../nucleo/texturas.js';

const DERIVA_NUBES = 0.002;          
const RUGOSIDAD_OCEANO = 0.35;       
const RUGOSIDAD_TIERRA_FIRME = 1.0;  
const UMBRAL_AZUL = 30;             
const ANCHO_MAPA_RUGOSIDAD = 1024;

function aplicarBrilloOceanos(material, archivoColor) {
  cargarImagen(archivoColor, (imagen) => {
    const lienzo = document.createElement('canvas');
    lienzo.width = ANCHO_MAPA_RUGOSIDAD;
    lienzo.height = ANCHO_MAPA_RUGOSIDAD / 2;
    const ctx = lienzo.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);

    const pixeles = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
    const datos = pixeles.data;
    for (let i = 0; i < datos.length; i += 4) {
      const r = datos[i], g = datos[i + 1], b = datos[i + 2];
      const oceano = Math.min(1, Math.max(0, (b - Math.max(r, g)) / UMBRAL_AZUL));
      const rugosidad = RUGOSIDAD_TIERRA_FIRME + (RUGOSIDAD_OCEANO - RUGOSIDAD_TIERRA_FIRME) * oceano;
      datos[i] = datos[i + 1] = datos[i + 2] = Math.round(rugosidad * 255);
      datos[i + 3] = 255;
    }
    ctx.putImageData(pixeles, 0, 0);

    material.roughnessMap = texturaDesdeLienzo(lienzo, { esColor: false });
    material.roughness = 1; // multiplica al mapa
    material.needsUpdate = true; // recompila el shader con el nuevo mapa
  });
}

function aplicarLucesNocturnas(material) {
  material.emissiveMap = cargarTextura('tierra_noche.jpg');
  material.emissive.setHex(0xffffff);
  material.emissiveIntensity = 1.0;

  material.onBeforeCompile = (sombreador) => {
    sombreador.fragmentShader = sombreador.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      /* glsl */ `
      #include <emissivemap_fragment>
      #if NUM_POINT_LIGHTS > 0
        vec3 direccionSol = normalize(pointLights[0].position + vViewPosition);
        float cosenoSol = dot(normal, direccionSol);
        // 1 en la noche, 0 en el día, transición suave en el terminador.
        totalEmissiveRadiance *= 1.0 - smoothstep(-0.2, 0.15, cosenoSol);
      #endif
      `
    );
  };
  material.customProgramCacheKey = () => 'tierra-luces-nocturnas';
}

function crearNubes(radioTierra) {
  const nubes = new THREE.Mesh(
    new THREE.SphereGeometry(radioTierra * 1.01, 64, 64),
    new THREE.MeshStandardMaterial({
      alphaMap: cargarTextura('tierra_nubes.jpg', { esColor: false }),
      color: 0xffffff, transparent: true, depthWrite: false
    })
  );
  nubes.name = 'Nubes';
  nubes.receiveShadow = true; // la sombra de la Luna (eclipse solar) también cae en las nubes
  return nubes;
}

/** Agrega a la Tierra sus capas extra. */
export function agregarDetallesTierra(tierra) {
  aplicarBrilloOceanos(tierra.malla.material, tierra.datos.textura);
  aplicarLucesNocturnas(tierra.malla.material);

  const nubes = crearNubes(tierra.datos.radio);
  tierra.malla.add(nubes); // hereda inclinación y rotación de la Tierra

  return {
    nubes,
    actualizar(dias) {
      nubes.rotation.y = dias * DERIVA_NUBES;
    }
  };
}
