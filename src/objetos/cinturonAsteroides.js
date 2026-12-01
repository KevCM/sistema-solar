// =====================================================================
// Cinturón de asteroides con renderizado instanciado
// (Sistemas de partículas · Renderizado en tiempo real · Unidad III)
// =====================================================================
import * as THREE from 'three';
import { periodoPorTerceraLey } from '../fisica/kepler.js';
import { crearAleatorio } from '../utilidades/aleatorio.js';
import { crearGeometriaRoca } from './geometriaRoca.js';

const SEMILLA = 2026;
const DOS_PI = Math.PI * 2;

export function crearCinturon(config) {
  const aleatorio = crearAleatorio(SEMILLA);
  const n = config.cantidad;

  const malla = new THREE.InstancedMesh(
    crearGeometriaRoca(aleatorio, { detalle: 1, irregularidad: 0.25 }),
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true }),
    n
  );
  malla.name = 'CinturonAsteroides';
  malla.instanceMatrix.setUsage(THREE.DynamicDrawUsage); // se reescribe cada cuadro
  malla.frustumCulled = false; // el volumen envolvente cambia continuamente

  // Parámetros por instancia en arreglos tipados (memoria contigua, acceso rápido).
  const radioOrbita = new Float32Array(n);
  const faseInicial = new Float32Array(n);
  const velocidadAngular = new Float32Array(n); // rad/día
  const altura = new Float32Array(n);
  const escala = new Float32Array(n);
  const ejesGiro = new Array(n);
  const velocidadGiro = new Float32Array(n);

  const color = new THREE.Color();
  const rangoEscena = config.radioExterno - config.radioInterno;
  const rangoUA = config.uaExterno - config.uaInterno;

  for (let i = 0; i < n; i++) {
    // Promedio de dos uniformes → distribución triangular, más densa al centro.
    const t = (aleatorio.siguiente() + aleatorio.siguiente()) / 2;
    radioOrbita[i] = config.radioInterno + t * rangoEscena;
    velocidadAngular[i] = DOS_PI / periodoPorTerceraLey(config.uaInterno + t * rangoUA);
    faseInicial[i] = aleatorio.entre(0, DOS_PI);
    altura[i] = aleatorio.entre(-0.5, 0.5) * config.espesor;
    escala[i] = aleatorio.entre(config.tamanoMin, config.tamanoMax);
    ejesGiro[i] = new THREE.Vector3(
      aleatorio.entre(-1, 1), aleatorio.entre(-1, 1), aleatorio.entre(-1, 1)
    ).normalize();
    velocidadGiro[i] = aleatorio.entre(0.02, 0.2);

    // Grises y pardos con ligera variación de tono y brillo.
    color.setHSL(aleatorio.entre(0.06, 0.11), aleatorio.entre(0.05, 0.25), aleatorio.entre(0.32, 0.55));
    malla.setColorAt(i, color);
  }
  malla.instanceColor.needsUpdate = true;

  const matriz = new THREE.Matrix4();
  const posicion = new THREE.Vector3();
  const rotacion = new THREE.Quaternion();
  const tamano = new THREE.Vector3();

  return {
    malla,
    actualizar(dias) {
      for (let i = 0; i < n; i++) {
        const angulo = faseInicial[i] + velocidadAngular[i] * dias;
        posicion.set(radioOrbita[i] * Math.cos(angulo), altura[i], -radioOrbita[i] * Math.sin(angulo));
        rotacion.setFromAxisAngle(ejesGiro[i], velocidadGiro[i] * dias);
        tamano.setScalar(escala[i]);
        malla.setMatrixAt(i, matriz.compose(posicion, rotacion, tamano)); // M = T · R · S
      }
      malla.instanceMatrix.needsUpdate = true;
    }
  };
}
