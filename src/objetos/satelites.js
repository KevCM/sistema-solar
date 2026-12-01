// =====================================================================
// Satélites naturales (Unidad I: jerarquía · Unidad III: animación)
// =====================================================================
import * as THREE from 'three';
import { cargarTextura } from '../nucleo/texturas.js';
import { crearAleatorio } from '../utilidades/aleatorio.js';
import { orientacionPlanoOrbital, crearLineaOrbita, ESCALA_ROTACION } from './planeta.js';
import { crearGeometriaRoca } from './geometriaRoca.js';
import { crearTexturaProcedural } from './texturasProcedurales.js';

/**
 * Los satélites (salvo la Luna) usan el mismo "reloj visual" que la rotación axial
 * de los planetas. Fobos tarda 7.6 h en dar una vuelta: a 10 días/s giraría ~30 veces
 * por segundo. Con la misma escala se conserva la proporción entre el día del planeta
 * y el periodo de sus lunas (Fobos sigue siendo más rápido que el día marciano) y
 * también la resonancia 1:2:4 de Ío, Europa y Ganímedes.
 */
export const ESCALA_TIEMPO_SATELITES = ESCALA_ROTACION;

const RELIEVE = 0.6;          // intensidad del bumpMap en texturas procedurales
const OPACIDAD_ORBITA = 0.4;  // las órbitas de satélites son secundarias

/** Hash de texto → entero: semilla estable a partir del nombre. */
function semillaDeNombre(nombre) {
  let h = 2166136261;
  for (const caracter of nombre) h = Math.imul(h ^ caracter.codePointAt(0), 16777619);
  return h >>> 0;
}

function crearMalla(datos) {
  // Cuerpos pequeños e irregulares (Fobos, Deimos): geometría procedural sin textura.
  if (datos.forma?.irregular) {
    const geometria = crearGeometriaRoca(crearAleatorio(semillaDeNombre(datos.nombre)), {
      detalle: 3, irregularidad: 0.12, proporciones: datos.forma.proporciones
    });
    geometria.scale(datos.radio, datos.radio, datos.radio);
    return new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({ color: datos.forma.color, roughness: 1 }));
  }

  const geometria = new THREE.SphereGeometry(datos.radio, 48, 48);
  if (datos.textura) {
    return new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({ map: cargarTextura(datos.textura) }));
  }

  // Textura procedural; también se usa como mapa de relieve (bumpMap): las zonas
  // claras se interpretan como más altas y perturban la normal en el sombreado.
  const { mapa, conRelieve } = crearTexturaProcedural(datos.estiloTextura, semillaDeNombre(datos.nombre));
  return new THREE.Mesh(geometria, new THREE.MeshStandardMaterial({
    map: mapa,
    ...(conRelieve && { bumpMap: mapa, bumpScale: RELIEVE })
  }));
}

/**
 * @param {object} datos  entrada de DATOS_SATELITES o DATOS_LUNA
 * @param {THREE.Object3D} padre  grupo de la Tierra (Luna) o eje del planeta (resto)
 * @param {{ escalaTiempo?: number }} [opciones]
 */
export function crearSatelite(datos, padre, { escalaTiempo = 1 } = {}) {
  const plano = new THREE.Group();
  plano.name = `PlanoOrbital_${datos.nombre}`;
  plano.quaternion.copy(orientacionPlanoOrbital(datos.nodoAscendente ?? 0, datos.inclinacion, 0));
  padre.add(plano);

  const pivote = new THREE.Group();
  pivote.name = `Pivote_${datos.nombre}`;
  plano.add(pivote);

  const malla = crearMalla(datos);
  malla.name = datos.nombre;
  malla.position.x = datos.distancia;
  // En SphereGeometry el centro de la textura (u = 0.5) mira hacia +X local; se gira
  // 180° para que esa cara (la "cara visible" de la Luna) apunte hacia el planeta.
  malla.rotation.y = Math.PI;
  malla.castShadow = true;    // tránsitos: la sombra de la luna cae sobre el planeta
  malla.receiveShadow = true; // eclipses: la luna entra en la sombra del planeta
  pivote.add(malla);

  const orbita = crearLineaOrbita(datos.distancia, 0);
  orbita.material.opacity = OPACIDAD_ORBITA;
  plano.add(orbita);

  const faseInicial = THREE.MathUtils.degToRad(datos.faseInicial);

  return {
    datos, plano, pivote, malla, orbita,
    actualizar(dias) {
      pivote.rotation.y = faseInicial + 2 * Math.PI * (dias * escalaTiempo) / datos.periodoOrbital;
    }
  };
}
