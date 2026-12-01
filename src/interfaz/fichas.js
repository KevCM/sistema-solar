// =====================================================================
// Fichas informativas
// =====================================================================
import * as THREE from 'three';
import { DIAMETRO_TIERRA_KM, MASA_TIERRA, UA_KM, GM_SOL, DATOS_SOL } from '../datos/sistemaSolar.js';
import { DATOS_LUNA } from '../datos/satelites.js';
import { formatearNumero as num, formatearRotacion } from '../utilidades/formato.js';

const DIAS_POR_ANIO = 365.256;
const GRAVEDAD_TIERRA = 9.8;
const FUENTE_CURIOSIDADES = 'Fuente: NASA Science (science.nasa.gov).';
const aGrados = THREE.MathUtils.radToDeg;

/** Decimales según la magnitud: 0.055, 1.00, 14.5, 318. */
function proporcion(valor) {
  const decimales = valor < 1 ? 3 : valor < 10 ? 2 : valor < 100 ? 1 : 0;
  return num(valor, decimales);
}

const tamanoRelativo = (diamKm) => `${proporcion(diamKm / DIAMETRO_TIERRA_KM)} × Tierra`;
const temperatura = (c) => `${c > 0 ? '' : c < 0 ? '−' : ''}${num(Math.abs(c))} °C`;
const millonesKm = (km) => `${num(km / 1e6, 1)} M km`;

function seccionCuriosidad(texto) {
  return { titulo: 'Curiosidad', texto, fuente: FUENTE_CURIOSIDADES };
}

// ---------- Sol ----------
export function fichaSol() {
  const d = DATOS_SOL;
  return {
    subtitulo: d.tipo,
    secciones: [
      {
        titulo: 'Físico',
        filas: [
          ['Diámetro', `${num(d.diamKm)} km`],
          ['Tamaño relativo', tamanoRelativo(d.diamKm)],
          ['Masa', `${num(d.masa / MASA_TIERRA, 0)} × Tierra`],
          ['Gravedad superficial', `${num(d.gravedad)} m/s² (${num(d.gravedad / GRAVEDAD_TIERRA, 0)} × Tierra)`],
          ['Densidad media', `${num(d.densidad)} kg/m³`],
          ['Velocidad de escape', `${num(d.velocidadEscape, 1)} km/s`],
          ['Temperatura de la superficie', `≈ ${temperatura(d.temperaturaSuperficie)}`],
          ['Composición', d.composicion],
          ['Rotación (ecuador)', formatearRotacion(d.periodoRotacion)]
        ]
      },
      seccionCuriosidad(d.curiosidad)
    ]
  };
}

// ---------- Planetas ----------

/**
 * Ecuación vis-viva: v = √( GM · (2/r − 1/a) ).
 * Sale de la conservación de la energía en una órbita kepleriana.
 */
function velocidadOrbitalKmS(semiejeUA, radioRelativo) {
  const a = semiejeUA * UA_KM * 1000; // m
  return Math.sqrt((GM_SOL / a) * (2 / radioRelativo - 1)) / 1000;
}

/**
 * Estación del año. La longitud heliocéntrica de la Tierra es ϖ + ν; el Sol,
 * visto desde la Tierra, está en la dirección opuesta (+180°). Esa longitud
 * solar marca los equinoccios (0°, 180°) y los solsticios (90°, 270°).
 */
function estacionesTierra(planeta) {
  const longitudSolar = (planeta.datos.longPerihelio + aGrados(planeta.anomaliaVerdadera) + 180 + 720) % 360;
  const cuadrante = Math.floor(longitudSolar / 90);
  return {
    norte: ['Primavera', 'Verano', 'Otoño', 'Invierno'][cuadrante],
    sur: ['Otoño', 'Invierno', 'Primavera', 'Verano'][cuadrante]
  };
}

/** @param {ReturnType<import('../objetos/planeta.js').crearPlaneta>} planeta */
export function fichaPlaneta(planeta) {
  const d = planeta.datos;
  const semiejeKm = d.ua * UA_KM;
  const distanciaActualUA = d.ua * planeta.radioRelativo;

  const orbita = [
    ['Distancia actual al Sol', `${num(distanciaActualUA, 3)} UA (${millonesKm(distanciaActualUA * UA_KM)})`],
    ['Velocidad orbital actual', `${num(velocidadOrbitalKmS(d.ua, planeta.radioRelativo), 2)} km/s`],
    ['Perihelio · Afelio', `${millonesKm(semiejeKm * (1 - d.excentricidad))} · ${millonesKm(semiejeKm * (1 + d.excentricidad))}`],
    ['Distancia media', `${num(d.distMkm)} M km (${num(d.ua, 2)} UA)`],
    ['Periodo orbital', `${num(d.periodoOrbital, 0)} días (${num(d.periodoOrbital / DIAS_POR_ANIO, 2)} años)`],
    ['Excentricidad', num(d.excentricidad, 4)],
    ['Inclinación orbital', `${num(d.inclinacionOrbital, 2)}°`]
  ];
  if (d.nombre === 'Tierra') {
    const { norte, sur } = estacionesTierra(planeta);
    orbita.push(['Estación', `${norte} (hemisferio norte) · ${sur} (sur)`]);
  }

  return {
    subtitulo: `Planeta ${d.tipo.toLowerCase()}`,
    secciones: [
      {
        titulo: 'Físico',
        filas: [
          ['Diámetro', `${num(d.diamKm)} km`],
          ['Tamaño relativo', tamanoRelativo(d.diamKm)],
          ['Masa', `${proporcion(d.masa / MASA_TIERRA)} × Tierra (${num(d.masa)} × 10²⁴ kg)`],
          ['Gravedad superficial', `${num(d.gravedad, 1)} m/s² (${num(d.gravedad / GRAVEDAD_TIERRA, 2)} × Tierra)`],
          ['Densidad media', `${num(d.densidad)} kg/m³`],
          ['Velocidad de escape', `${num(d.velocidadEscape, 1)} km/s`],
          ['Temperatura media', temperatura(d.temperaturaMedia)],
          ['Rotación sideral', `${formatearRotacion(d.periodoRotacion)}${d.retrograda ? ' · retrógrada' : ''}`],
          ['Inclinación del eje', `${num(d.oblicuidad, 2)}°`],
          ['Atmósfera', d.composicionAtmosfera],
          ['Lunas conocidas', num(d.lunasConocidas)]
        ]
      },
      { titulo: 'Órbita', filas: orbita },
      seccionCuriosidad(d.curiosidad)
    ]
  };
}

// ---------- Luna ----------
const FASES = [
  'Luna nueva', 'Creciente', 'Cuarto creciente', 'Gibosa creciente',
  'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Menguante'
];
const _posTierra = new THREE.Vector3();
const _posLuna = new THREE.Vector3();
const _haciaSol = new THREE.Vector3();
const _haciaLuna = new THREE.Vector3();

/**
 * Fase lunar calculada con la geometría de la escena. La elongación es el
 * ángulo Sol–Tierra–Luna medido en sentido directo (antihorario visto desde
 * el norte): 0° luna nueva, 90° cuarto creciente, 180° llena, 270° cuarto menguante.
 * Fracción iluminada del disco: k = (1 − cos elongación) / 2.
 */
function faseLunar(luna, tierra) {
  tierra.grupo.getWorldPosition(_posTierra);
  luna.malla.getWorldPosition(_posLuna);
  _haciaSol.copy(_posTierra).negate(); // el Sol está en el origen
  _haciaLuna.subVectors(_posLuna, _posTierra);

  const senoOrientado = _haciaSol.clone().cross(_haciaLuna).y; // signo: antes o después del Sol
  let elongacion = aGrados(Math.atan2(senoOrientado, _haciaSol.dot(_haciaLuna)));
  if (elongacion < 0) elongacion += 360;

  return {
    nombre: FASES[Math.floor(((elongacion + 22.5) % 360) / 45)],
    iluminada: (1 - Math.cos(THREE.MathUtils.degToRad(elongacion))) / 2
  };
}

export function fichaLuna(luna, tierra) {
  const d = DATOS_LUNA;
  const fase = faseLunar(luna, tierra);
  return {
    subtitulo: 'Satélite natural de la Tierra',
    secciones: [
      {
        titulo: 'Órbita',
        filas: [
          ['Fase actual', fase.nombre],
          ['Disco iluminado', `${num(fase.iluminada * 100, 0)} %`],
          ['Distancia a la Tierra', `${num(d.semiejeKm)} km`],
          ['Periodo orbital (sideral)', `${num(d.periodoOrbital, 1)} días`],
          ['Inclinación orbital', `${num(d.inclinacion, 2)}° respecto a la eclíptica`]
        ]
      },
      {
        titulo: 'Físico',
        filas: [
          ['Diámetro', `${num(d.diamKm)} km`],
          ['Tamaño relativo', tamanoRelativo(d.diamKm)],
          ['Masa', `${proporcion(d.masa / MASA_TIERRA)} × Tierra`],
          ['Gravedad superficial', `${num(d.gravedad, 2)} m/s² (${num(d.gravedad / GRAVEDAD_TIERRA, 2)} × Tierra)`],
          ['Rotación', 'Síncrona: siempre la misma cara hacia la Tierra']
        ]
      },
      seccionCuriosidad(d.curiosidad)
    ]
  };
}

// ---------- Otros satélites ----------
export function fichaSatelite(satelite) {
  const d = satelite.datos;
  const retrograda = d.inclinacion > 90;
  return {
    subtitulo: `Satélite de ${d.planeta}`,
    secciones: [
      {
        titulo: 'Órbita',
        filas: [
          ['Distancia a ' + d.planeta, `${num(d.semiejeKm)} km`],
          ['Periodo orbital', formatearRotacion(d.periodoOrbital)],
          ['Sentido', retrograda ? 'Retrógrado (contrario a la rotación del planeta)' : 'Directo (prógrado)'],
          ['Inclinación', `${num(d.inclinacion, 2)}° respecto al ecuador de ${d.planeta}`]
        ]
      },
      {
        titulo: 'Físico',
        filas: [
          ['Diámetro', `${num(d.diamKm, d.diamKm < 100 ? 1 : 0)} km`],
          ['Tamaño relativo', `${proporcion(d.diamKm / DATOS_LUNA.diamKm)} × Luna`],
          ['Forma', d.forma?.irregular ? 'Irregular (no alcanzó equilibrio hidrostático)' : 'Esférica'],
          ['Rotación', 'Síncrona: siempre la misma cara hacia su planeta']
        ]
      },
      seccionCuriosidad(d.curiosidad)
    ]
  };
}
