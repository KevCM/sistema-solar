// =====================================================================
// Simulador Interactivo del Sistema Solar — Three.js (WebGL)
// Graficación por Computadora · ESCOM-IPN · 6CV3
// =====================================================================
import * as THREE from 'three';

import { DATOS_PLANETAS, DATOS_CINTURON } from './datos/sistemaSolar.js';
import { DATOS_LUNA, DATOS_SATELITES } from './datos/satelites.js';
import { crearRenderer, crearEscena } from './nucleo/escena.js';
import { configurarTexturas, enlazarPantallaCarga } from './nucleo/texturas.js';
import { SistemaCamaras } from './nucleo/camaras.js';
import { RelojSimulacion } from './nucleo/relojSimulacion.js';
import { crearSol } from './objetos/sol.js';
import { crearPlaneta } from './objetos/planeta.js';
import { agregarDetallesTierra } from './objetos/tierra.js';
import { crearSatelite, ESCALA_TIEMPO_SATELITES } from './objetos/satelites.js';
import { crearCinturon } from './objetos/cinturonAsteroides.js';
import { CapaEtiquetas } from './interfaz/etiquetas.js';
import { PanelInfo } from './interfaz/panelInfo.js';
import { PanelControl } from './interfaz/panelControl.js';
import { habilitarSeleccion } from './interfaz/seleccion.js';
import { habilitarCreditos } from './interfaz/creditos.js';
import { fichaSol, fichaPlaneta, fichaLuna, fichaSatelite } from './interfaz/fichas.js';

const INTERVALO_INTERFAZ = 0.2; // s entre actualizaciones de texto (no hace falta a 60 Hz)
const DELTA_MAXIMO = 0.1;       // s; evita saltos enormes al volver de otra pestaña
const COLOR_RESALTADO = 0x262626;
const ELEVACION_VISTA_SATELITE = 0.4; // al enfocar una luna, la cámara sube un poco sobre su plano

// ---------- Renderer, escena y cámaras ----------
const renderer = crearRenderer(document.getElementById('app'));
configurarTexturas(renderer);
const reloj = new RelojSimulacion();
// Al terminar de cargar se resincroniza con la fecha real (la carga puede tardar unos segundos).
enlazarPantallaCarga(
  document.getElementById('pantalla-carga'), document.getElementById('barra-carga'), () => reloj.irAHoy()
);

const { escena, fondoEstrellas } = crearEscena();
const camaras = new SistemaCamaras(renderer.domElement);
const etiquetas = new CapaEtiquetas();

// ---------- Cuerpos celestes ----------
const sol = crearSol(escena);

const planetas = DATOS_PLANETAS.map((datos) => {
  const planeta = crearPlaneta(datos);
  escena.add(planeta.planoOrbital);
  return planeta;
});
const planetaPorNombre = new Map(planetas.map((p) => [p.datos.nombre, p]));

const tierra = planetaPorNombre.get('Tierra');
const detallesTierra = agregarDetallesTierra(tierra);

// La Luna orbita en el marco eclíptico (grupo de la Tierra) y en tiempo real;
// el resto en el plano ecuatorial de su planeta y con la escala de tiempo visual.
const luna = crearSatelite(DATOS_LUNA, tierra.grupo);
const satelites = DATOS_SATELITES.map((datos) =>
  crearSatelite(datos, planetaPorNombre.get(datos.planeta).eje, { escalaTiempo: ESCALA_TIEMPO_SATELITES })
);

const cinturon = crearCinturon(DATOS_CINTURON);
escena.add(cinturon.malla);

const lineasOrbita = [...planetas, luna, ...satelites].map((cuerpo) => cuerpo.orbita);

// ---------- Cuerpos seleccionables (los 10 primeros = teclas 0…9) ----------
const cuerpos = [
  { nombre: 'Sol', malla: sol.malla, radio: sol.datos.radio, describir: fichaSol, ancla: sol.malla },
  ...planetas.map((p) => ({
    nombre: p.datos.nombre, malla: p.malla, radio: p.datos.radio,
    describir: () => fichaPlaneta(p),
    ancla: p.grupo // el grupo no gira con el día: la etiqueta no "baila"
  })),
  {
    nombre: 'Luna', malla: luna.malla, radio: luna.datos.radio,
    describir: () => fichaLuna(luna, tierra), ancla: luna.malla
  },
  ...satelites.map((s) => ({
    nombre: s.datos.nombre, malla: s.malla, radio: s.datos.radio,
    describir: () => fichaSatelite(s), ancla: s.malla,
    sistema: s.datos.planeta, // su etiqueta sólo se muestra al explorar ese planeta
    mallaPlaneta: planetaPorNombre.get(s.datos.planeta).malla
  }))
];

// ---------- Selección, panel informativo y etiquetas ----------
const panelInfo = new PanelInfo(document.getElementById('panel-info'), deseleccionar);
let cuerpoSeleccionado = null;

/** Brillo tenue para marcar la selección (no aplica a materiales que ya usan emissiveMap). */
function resaltar(cuerpo, activo) {
  const material = cuerpo.malla.material;
  if (material.emissiveMap) return;
  material.emissive.setHex(activo ? COLOR_RESALTADO : 0x000000);
}

/** Muestra las etiquetas de las lunas del planeta seleccionado (o de la luna seleccionada). */
function actualizarEtiquetasSatelites() {
  const sistemaActivo = cuerpoSeleccionado?.sistema ?? cuerpoSeleccionado?.nombre;
  for (const cuerpo of cuerpos) {
    if (cuerpo.sistema) cuerpo.etiqueta.visible = cuerpo.sistema === sistemaActivo;
  }
}

function seleccionar(cuerpo) {
  if (cuerpoSeleccionado) resaltar(cuerpoSeleccionado, false);
  cuerpoSeleccionado = cuerpo;
  resaltar(cuerpo, true);
  panelInfo.mostrar(cuerpo);
  etiquetas.marcarActiva(cuerpo.nombre);
  actualizarEtiquetasSatelites();
  camaras.enfocar(cuerpo.malla, cuerpo.radio * 5 + 4, direccionDeVista(cuerpo));
}

/**
 * Para una luna, la cámara se coloca "por fuera" de su órbita (en la dirección
 * planeta → luna, un poco elevada): se ve la luna con su planeta de fondo y no
 * queda tapada por el planeta o sus anillos. Para el resto se usa la vista actual.
 */
function direccionDeVista(cuerpo) {
  if (!cuerpo.mallaPlaneta) return undefined;
  const posPlaneta = cuerpo.mallaPlaneta.getWorldPosition(new THREE.Vector3());
  return cuerpo.malla.getWorldPosition(new THREE.Vector3())
    .sub(posPlaneta).normalize()
    .add(new THREE.Vector3(0, ELEVACION_VISTA_SATELITE, 0)).normalize();
}

function deseleccionar() {
  if (!cuerpoSeleccionado) return;
  resaltar(cuerpoSeleccionado, false);
  cuerpoSeleccionado = null;
  panelInfo.ocultar();
  etiquetas.marcarActiva(null);
  actualizarEtiquetasSatelites();
  camaras.liberar();
}

for (const cuerpo of cuerpos) {
  const alHacerClic = () => seleccionar(cuerpo);
  cuerpo.etiqueta = etiquetas.crear(cuerpo.nombre, cuerpo.ancla, cuerpo.sistema
    ? { alHacerClic, alturaMundo: cuerpo.radio + 0.25 }
    : { alHacerClic, altura: cuerpo.radio + 0.8 });
}
actualizarEtiquetasSatelites();

habilitarSeleccion({
  lienzo: renderer.domElement,
  obtenerCamara: () => camaras.activa,
  mallas: cuerpos.map((c) => c.malla),
  alSeleccionar: (malla) => seleccionar(cuerpos.find((c) => c.malla === malla)),
  alClicVacio: deseleccionar
});

habilitarCreditos(document.getElementById('dialogo-creditos'), document.getElementById('btn-creditos'));

// ---------- Panel de control ----------
const panelControl = new PanelControl({
  reloj,
  acciones: {
    mostrarOrbitas: (visible) => lineasOrbita.forEach((linea) => { linea.visible = visible; }),
    mostrarEtiquetas: (visible) => etiquetas.establecerVisibilidad(visible),
    alternarProyeccion: () => {
      const ortografica = camaras.alternarProyeccion();
      // Un fondo "en el infinito" visto con rayos paralelos se reduce a una sola dirección
      // (un único texel): en ortográfica no tiene sentido y se usa negro.
      escena.background = ortografica ? null : fondoEstrellas;
      return ortografica;
    },
    seleccionarPorIndice: (indice) => { if (cuerpos[indice]) seleccionar(cuerpos[indice]); },
    deseleccionar
  }
});

// ---------- Bucle de animación ----------
const temporizador = new THREE.Timer();
temporizador.connect(document); // pausa el delta cuando la pestaña está oculta
let tiempoDesdeInterfaz = INTERVALO_INTERFAZ;

renderer.setAnimationLoop((marcaTiempo) => {
  temporizador.update(marcaTiempo);
  const dt = Math.min(temporizador.getDelta(), DELTA_MAXIMO);

  reloj.avanzar(dt);
  const dias = reloj.dias;

  sol.actualizar(dias);
  for (const planeta of planetas) planeta.actualizar(dias);
  detallesTierra.actualizar(dias);
  luna.actualizar(dias);
  for (const satelite of satelites) satelite.actualizar(dias);
  cinturon.actualizar(dias);

  camaras.actualizar(dt);

  tiempoDesdeInterfaz += dt;
  if (tiempoDesdeInterfaz >= INTERVALO_INTERFAZ) {
    tiempoDesdeInterfaz = 0;
    panelControl.mostrarFecha(dias);
    panelInfo.refrescar();
  }

  renderer.render(escena, camaras.activa);
  etiquetas.render(escena, camaras.activa);
});

window.addEventListener('resize', () => {
  renderer.setSize(window.innerWidth, window.innerHeight);
  camaras.redimensionar();
  etiquetas.redimensionar();
});
