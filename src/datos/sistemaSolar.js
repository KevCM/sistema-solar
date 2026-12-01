// =====================================================================
// Datos del Sistema Solar
// =====================================================================

export const EPOCA_J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
export const MS_POR_DIA = 86_400_000;
export const DIAMETRO_TIERRA_KM = 12_742;
export const MASA_TIERRA = 5.97; // 10²⁴ kg
export const UA_KM = 149_597_870.7;
export const GM_SOL = 1.32712440018e20; // m³/s², parámetro gravitacional del Sol

export const DATOS_SOL = {
  nombre: 'Sol',
  textura: 'sol.jpg',
  radio: 10,
  periodoRotacion: 25.4, // rotación ecuatorial
  diamKm: 1_392_700,
  tipo: 'Estrella enana amarilla (G2V)',
  masa: 1_988_500, gravedad: 274, densidad: 1_408, velocidadEscape: 617.7,
  temperaturaSuperficie: 5_500,
  composicion: 'H 73 %, He 25 % (en masa)',
  curiosidad: 'Concentra el 99.8 % de la masa del Sistema Solar. Su luz tarda unos 8 minutos y 20 segundos en llegar a la Tierra.'
};

export const DATOS_PLANETAS = [
  {
    nombre: 'Mercurio', textura: 'mercurio.jpg', radio: 0.8, distancia: 18,
    periodoOrbital: 87.969, periodoRotacion: 58.646, retrograda: false,
    oblicuidad: 0.03, azimutPolo: 90,
    excentricidad: 0.2056, inclinacionOrbital: 7.005, nodoAscendente: 48.331,
    longPerihelio: 77.458, longMedia: 252.250,
    ua: 0.387, distMkm: 57.9, diamKm: 4_879,
    tipo: 'Rocoso', masa: 0.330, gravedad: 3.7, densidad: 5_429, velocidadEscape: 4.3,
    temperaturaMedia: 167, lunasConocidas: 0,
    composicionAtmosfera: 'Exosfera casi nula (O₂, Na, H₂, He, K)',
    curiosidad: 'Un día solar en Mercurio (de amanecer a amanecer) dura 176 días terrestres: el doble de su año. Su superficie pasa de unos 430 °C de día a −180 °C de noche.'
  },
  {
    nombre: 'Venus', textura: 'venus.jpg', radio: 1.9, distancia: 26,
    periodoOrbital: 224.701, periodoRotacion: 243.025, retrograda: true,
    oblicuidad: 177.4, azimutPolo: 90,
    excentricidad: 0.0068, inclinacionOrbital: 3.395, nodoAscendente: 76.680,
    longPerihelio: 131.602, longMedia: 181.979,
    ua: 0.723, distMkm: 108.2, diamKm: 12_104,
    tipo: 'Rocoso', masa: 4.87, gravedad: 8.9, densidad: 5_243, velocidadEscape: 10.4,
    temperaturaMedia: 464, lunasConocidas: 0,
    composicionAtmosfera: 'CO₂ 96.5 %, N₂ 3.5 %',
    curiosidad: 'Gira al revés que casi todos los planetas y su día sideral (243 días) es más largo que su año (225 días). Por su efecto invernadero es el planeta más caliente, aunque Mercurio esté más cerca del Sol.',
    brilloAtmosferico: { color: 0xffd9a0, intensidad: 1.1, potencia: 2.5 }
  },
  {
    nombre: 'Tierra', textura: 'tierra.jpg', radio: 2.0, distancia: 36,
    periodoOrbital: 365.256, periodoRotacion: 0.99727, retrograda: false,
    oblicuidad: 23.44, azimutPolo: 90,
    excentricidad: 0.0167, inclinacionOrbital: 0, nodoAscendente: 0,
    longPerihelio: 102.938, longMedia: 100.465,
    ua: 1.0, distMkm: 149.6, diamKm: 12_742,
    tipo: 'Rocoso', masa: 5.97, gravedad: 9.8, densidad: 5_514, velocidadEscape: 11.2,
    temperaturaMedia: 15, lunasConocidas: 1,
    composicionAtmosfera: 'N₂ 78 %, O₂ 21 %, Ar 0.9 %',
    curiosidad: 'Es el único lugar conocido con agua líquida estable en la superficie y con vida. Las estaciones no se deben a la distancia al Sol (el perihelio ocurre en enero) sino a la inclinación de su eje.',
    brilloAtmosferico: { color: 0x5aa8ff, intensidad: 1.4, potencia: 3.0 }
  },
  {
    nombre: 'Marte', textura: 'marte.jpg', radio: 1.1, distancia: 48,
    periodoOrbital: 686.980, periodoRotacion: 1.02596, retrograda: false,
    oblicuidad: 25.19, azimutPolo: 90,
    excentricidad: 0.0934, inclinacionOrbital: 1.850, nodoAscendente: 49.560,
    longPerihelio: 336.056, longMedia: 355.447,
    ua: 1.524, distMkm: 227.9, diamKm: 6_779,
    tipo: 'Rocoso', masa: 0.642, gravedad: 3.7, densidad: 3_934, velocidadEscape: 5.0,
    temperaturaMedia: -65, lunasConocidas: 2,
    composicionAtmosfera: 'CO₂ 95 %, N₂ 2.8 %, Ar 2 % (muy tenue)',
    curiosidad: 'Tiene el volcán más grande conocido del Sistema Solar, el Monte Olimpo, unas dos veces y media más alto que el Everest. Su color rojo se debe al óxido de hierro del suelo.',
    brilloAtmosferico: { color: 0xff9a6b, intensidad: 0.5, potencia: 4.0 }
  },
  {
    nombre: 'Júpiter', textura: 'jupiter.jpg', radio: 5.0, distancia: 75,
    periodoOrbital: 4332.59, periodoRotacion: 0.41354, retrograda: false,
    oblicuidad: 3.13, azimutPolo: 90,
    excentricidad: 0.0484, inclinacionOrbital: 1.304, nodoAscendente: 100.474,
    longPerihelio: 14.728, longMedia: 34.396,
    ua: 5.203, distMkm: 778.5, diamKm: 139_820,
    tipo: 'Gigante gaseoso', masa: 1_898, gravedad: 23.1, densidad: 1_326, velocidadEscape: 59.5,
    temperaturaMedia: -110, lunasConocidas: 101,
    composicionAtmosfera: 'H₂ 90 %, He 10 %',
    curiosidad: 'Su Gran Mancha Roja es una tormenta más grande que la Tierra que se observa desde hace más de 150 años. Es el planeta que gira más rápido: su día dura menos de 10 horas.'
  },
  {
    nombre: 'Saturno', textura: 'saturno.jpg', radio: 4.2, distancia: 105,
    periodoOrbital: 10759.22, periodoRotacion: 0.44401, retrograda: false,
    oblicuidad: 26.73, azimutPolo: 90,
    excentricidad: 0.0539, inclinacionOrbital: 2.486, nodoAscendente: 113.662,
    longPerihelio: 92.599, longMedia: 49.954,
    ua: 9.537, distMkm: 1_433, diamKm: 116_460,
    tipo: 'Gigante gaseoso', masa: 568, gravedad: 9.0, densidad: 687, velocidadEscape: 35.5,
    temperaturaMedia: -140, lunasConocidas: 285,
    composicionAtmosfera: 'H₂ 96 %, He 3 %',
    curiosidad: 'Su densidad media es menor que la del agua. Sus anillos están hechos sobre todo de hielo de agua y, aunque miden cientos de miles de kilómetros de ancho, en la mayoría de las zonas tienen menos de 1 km de espesor.',
    anillos: { textura: 'saturno_anillos.png', radioInterno: 1.24, radioExterno: 2.27 }
  },
  {
    nombre: 'Urano', textura: 'urano.jpg', radio: 3.0, distancia: 135,
    periodoOrbital: 30688.5, periodoRotacion: 0.71833, retrograda: true,
    oblicuidad: 97.77, azimutPolo: 90,
    excentricidad: 0.0473, inclinacionOrbital: 0.773, nodoAscendente: 74.017,
    longPerihelio: 170.954, longMedia: 313.238,
    ua: 19.19, distMkm: 2_872, diamKm: 50_724,
    tipo: 'Gigante de hielo', masa: 86.8, gravedad: 8.7, densidad: 1_270, velocidadEscape: 21.3,
    temperaturaMedia: -195, lunasConocidas: 29,
    composicionAtmosfera: 'H₂ 83 %, He 15 %, CH₄ 2 %',
    curiosidad: 'Su eje está inclinado unos 98°: gira "rodando" de lado. Cada polo pasa unos 42 años con luz continua y otros 42 en oscuridad.',
    brilloAtmosferico: { color: 0x9fe8ff, intensidad: 0.9, potencia: 3.0 }
  },
  {
    nombre: 'Neptuno', textura: 'neptuno.jpg', radio: 2.9, distancia: 160,
    periodoOrbital: 60182, periodoRotacion: 0.67125, retrograda: false,
    oblicuidad: 28.32, azimutPolo: 90,
    excentricidad: 0.0086, inclinacionOrbital: 1.770, nodoAscendente: 131.784,
    longPerihelio: 44.965, longMedia: 304.880,
    ua: 30.07, distMkm: 4_495, diamKm: 49_244,
    tipo: 'Gigante de hielo', masa: 102, gravedad: 11.0, densidad: 1_638, velocidadEscape: 23.5,
    temperaturaMedia: -200, lunasConocidas: 16,
    composicionAtmosfera: 'H₂ 80 %, He 19 %, CH₄ 1.5 %',
    curiosidad: 'Fue el primer planeta descubierto por cálculo matemático (1846), a partir de las perturbaciones en la órbita de Urano. Tiene los vientos más rápidos del Sistema Solar, de más de 2,000 km/h.',
    brilloAtmosferico: { color: 0x5b8cff, intensidad: 0.9, potencia: 3.0 }
  }
];

// Cinturón principal de asteroides: la escena 56–67 se asocia con 2.2–3.3 UA reales
// para calcular el periodo de cada roca con la 3.ª ley de Kepler (T² ∝ a³).
export const DATOS_CINTURON = {
  cantidad: 2500,
  radioInterno: 56,
  radioExterno: 67,
  uaInterno: 2.2,
  uaExterno: 3.3,
  espesor: 1.6,
  tamanoMin: 0.06,
  tamanoMax: 0.26
};
