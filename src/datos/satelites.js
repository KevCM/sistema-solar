// =====================================================================
// Satélites naturales
// =====================================================================


export const DATOS_LUNA = {
  nombre: 'Luna', planeta: 'Tierra', referencia: 'ecliptica',
  textura: 'luna.jpg',
  radio: 0.55, distancia: 5,
  periodoOrbital: 27.3217,
  inclinacion: 5.145,
  nodoAscendente: 125.08,        
  faseInicial: 218.316 - 125.08,   
  semiejeKm: 384_400, diamKm: 3_474,
  masa: 0.073, gravedad: 1.62,
  curiosidad: 'Se aleja de la Tierra unos 3.8 cm por año. Siempre nos muestra la misma cara porque su rotación está sincronizada con su órbita (acoplamiento de marea).'
};

export const DATOS_SATELITES = [
  {
    nombre: 'Fobos', planeta: 'Marte', referencia: 'ecuador',
    forma: { irregular: true, proporciones: [1.0, 0.82, 0.68], color: 0x6b5d52 },
    radio: 0.13, distancia: 2.0,
    periodoOrbital: 0.31891, inclinacion: 1.08, faseInicial: 0,
    semiejeKm: 9_376, diamKm: 22.5,
    curiosidad: 'Orbita más rápido de lo que Marte gira: visto desde la superficie sale por el oeste. Se acerca a Marte unos 2 m por siglo y en decenas de millones de años se fragmentará o chocará con él.'
  },
  {
    nombre: 'Deimos', planeta: 'Marte', referencia: 'ecuador',
    forma: { irregular: true, proporciones: [1.0, 0.85, 0.75], color: 0x7a6c60 },
    radio: 0.09, distancia: 3.0,
    periodoOrbital: 1.26244, inclinacion: 1.79, faseInicial: 140,
    semiejeKm: 23_463, diamKm: 12.4,
    curiosidad: 'Es una de las lunas más pequeñas conocidas. Una capa gruesa de polvo (regolito) suaviza sus cráteres y le da un aspecto liso.'
  },
  {
    nombre: 'Ío', planeta: 'Júpiter', referencia: 'ecuador', estiloTextura: 'io',
    radio: 0.30, distancia: 8.0,
    periodoOrbital: 1.769138, inclinacion: 0.04, faseInicial: 30,
    semiejeKm: 421_700, diamKm: 3_643,
    curiosidad: 'Es el cuerpo con más actividad volcánica del Sistema Solar, con cientos de volcanes activos alimentados por las mareas de Júpiter. Ío, Europa y Ganímedes están en resonancia 1:2:4: por cada vuelta de Ganímedes, Europa da 2 e Ío da 4.'
  },
  {
    nombre: 'Europa', planeta: 'Júpiter', referencia: 'ecuador', estiloTextura: 'europa',
    radio: 0.27, distancia: 10.0,
    periodoOrbital: 3.551181, inclinacion: 0.47, faseInicial: 160,
    semiejeKm: 671_034, diamKm: 3_122,
    curiosidad: 'Bajo su corteza de hielo hay un océano global de agua salada con más agua que todos los océanos de la Tierra; es uno de los lugares más prometedores para buscar vida.'
  },
  {
    nombre: 'Ganímedes', planeta: 'Júpiter', referencia: 'ecuador', estiloTextura: 'ganimedes',
    radio: 0.42, distancia: 12.5,
    periodoOrbital: 7.154553, inclinacion: 0.18, faseInicial: 260,
    semiejeKm: 1_070_412, diamKm: 5_268,
    curiosidad: 'Es la luna más grande del Sistema Solar, mayor incluso que Mercurio, y la única que genera su propio campo magnético.'
  },
  {
    nombre: 'Calisto', planeta: 'Júpiter', referencia: 'ecuador', estiloTextura: 'calisto',
    radio: 0.38, distancia: 15.5,
    periodoOrbital: 16.689018, inclinacion: 0.19, faseInicial: 80,
    semiejeKm: 1_882_709, diamKm: 4_821,
    curiosidad: 'Tiene una de las superficies más antiguas y craterizadas del Sistema Solar: casi no ha tenido actividad geológica en 4,000 millones de años.'
  },
  {
    nombre: 'Titán', planeta: 'Saturno', referencia: 'ecuador', estiloTextura: 'titan',
    radio: 0.40, distancia: 14.0,
    periodoOrbital: 15.945421, inclinacion: 0.35, faseInicial: 200,
    semiejeKm: 1_221_870, diamKm: 5_150,
    curiosidad: 'Es la única luna con una atmósfera densa (principalmente nitrógeno) y el único cuerpo, además de la Tierra, con lagos y mares líquidos en su superficie, aunque de metano y etano.'
  },
  {
    nombre: 'Titania', planeta: 'Urano', referencia: 'ecuador', estiloTextura: 'titania',
    radio: 0.18, distancia: 6.0,
    periodoOrbital: 8.705872, inclinacion: 0.08, faseInicial: 0,
    semiejeKm: 435_910, diamKm: 1_578,
    curiosidad: 'Es la luna más grande de Urano. Como orbita en el plano ecuatorial del planeta, inclinado 98°, su órbita se ve casi vertical respecto a la de los planetas.'
  },
  {
    nombre: 'Oberón', planeta: 'Urano', referencia: 'ecuador', estiloTextura: 'oberon',
    radio: 0.17, distancia: 7.5,
    periodoOrbital: 13.463239, inclinacion: 0.07, faseInicial: 120,
    semiejeKm: 583_520, diamKm: 1_523,
    curiosidad: 'Es la más externa de las grandes lunas de Urano. Las lunas de Urano llevan nombres de personajes de Shakespeare: Oberón y Titania son los reyes de las hadas en "Sueño de una noche de verano".'
  },
  {
    nombre: 'Tritón', planeta: 'Neptuno', referencia: 'ecuador', estiloTextura: 'triton',
    radio: 0.28, distancia: 5.5,
    periodoOrbital: 5.876854, inclinacion: 156.8, faseInicial: 0,
    semiejeKm: 354_759, diamKm: 2_707,
    curiosidad: 'Es la única luna grande con órbita retrógrada (gira en sentido contrario a la rotación de Neptuno): probablemente es un objeto del cinturón de Kuiper que Neptuno capturó. Tiene géiseres de nitrógeno.'
  }
];
