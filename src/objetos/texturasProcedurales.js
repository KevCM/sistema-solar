// =====================================================================
// Texturas procedurales para los satélites (Unidad II: Texturizado)
// =====================================================================
import { crearRuido3D } from '../utilidades/ruido.js';
import { crearAleatorio } from '../utilidades/aleatorio.js';
import { texturaDesdeLienzo } from '../nucleo/texturas.js';

const ANCHO = 512;
const ALTO = ANCHO / 2;
const DOS_PI = Math.PI * 2;

// Estilos inspirados en el aspecto real de cada luna (fotografías de Voyager, Galileo y Cassini).
const ESTILOS = {
  io: {
    paleta: ['#6b4a12', '#c99a2e', '#e8d36a', '#f6efc4'], escala: 3, contraste: 1.3,
    manchas: { cantidad: 45, colores: ['#2a1c10', '#8a3a1c', '#d26a2a'], radio: [2, 7] }
  },
  europa: {
    paleta: ['#9c8a70', '#d8cdb8', '#efe8da', '#f8f5ee'], escala: 2, contraste: 0.9,
    lineas: { cantidad: 55, color: 'rgba(125, 75, 40, 0.55)', grosor: [0.6, 1.8] }
  },
  ganimedes: {
    paleta: ['#3e352d', '#6a5e52', '#9b8f80', '#cfc6b8'], escala: 2.5, contraste: 1.4,
    crateres: { cantidad: 70, radio: [1, 4], brillantes: true }
  },
  calisto: {
    paleta: ['#241e18', '#3d342a', '#5a4e40', '#776a58'], escala: 4, contraste: 1.0,
    crateres: { cantidad: 320, radio: [0.6, 3], brillantes: true }
  },
  titan: {
    paleta: ['#9a5a1a', '#c27c28', '#d9973c', '#e6ad55'], escala: 1.2, contraste: 0.6, bandas: 0.06,
    sinRelieve: true // atmósfera opaca: no se ve el relieve
  },
  titania: {
    paleta: ['#55504c', '#7c7670', '#9e978f', '#bdb6ad'], escala: 3, contraste: 1.1,
    crateres: { cantidad: 110, radio: [0.8, 3.5] }
  },
  oberon: {
    paleta: ['#46403a', '#6a6058', '#8c8076', '#a69a8e'], escala: 3, contraste: 1.1,
    crateres: { cantidad: 140, radio: [0.8, 3.5] }
  },
  triton: {
    paleta: ['#7f7268', '#b5a395', '#d8c8ba', '#ece0d4'], escala: 2.5, contraste: 1.0,
    casquete: { latitud: -15, color: [232, 196, 184] } // casquete polar sur rosado
  }
};

/** Interpola linealmente en una paleta de colores hexadecimales. t ∈ [0, 1]. */
function colorDePaleta(paletaRGB, t) {
  const tramo = Math.min(paletaRGB.length - 2, Math.floor(t * (paletaRGB.length - 1)));
  const local = t * (paletaRGB.length - 1) - tramo;
  const a = paletaRGB[tramo], b = paletaRGB[tramo + 1];
  return [a[0] + (b[0] - a[0]) * local, a[1] + (b[1] - a[1]) * local, a[2] + (b[2] - a[2]) * local];
}

const aRadianes = (grados) => (grados * Math.PI) / 180;
const hexARGB = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lonAX = (lon) => ((lon + Math.PI) / DOS_PI) * ANCHO;
const latAY = (lat) => ((Math.PI / 2 - lat) / Math.PI) * ALTO;

/** Punto uniforme sobre la esfera (no se amontona en los polos). */
function puntoAleatorioEnEsfera(aleatorio) {
  return { lat: Math.asin(aleatorio.entre(-1, 1)), lon: aleatorio.entre(-Math.PI, Math.PI) };
}

/** Dibuja una figura centrada en (lon, lat), corrigiendo el estiramiento horizontal y la costura en ±180°. */
function dibujarEnEsfera(ctx, lon, lat, dibujar) {
  const x = lonAX(lon), y = latAY(lat);
  const estiramiento = 1 / Math.max(Math.cos(lat), 0.15);
  for (const desfase of [-ANCHO, 0, ANCHO]) {
    ctx.save();
    ctx.translate(x + desfase, y);
    ctx.scale(estiramiento, 1);
    dibujar(ctx);
    ctx.restore();
  }
}

function pintarBase(ctx, estilo, ruido) {
  const imagen = ctx.createImageData(ANCHO, ALTO);
  const paletaRGB = estilo.paleta.map(hexARGB);
  const casquete = estilo.casquete;

  for (let y = 0; y < ALTO; y++) {
    const lat = Math.PI / 2 - ((y + 0.5) / ALTO) * Math.PI;
    const cosLat = Math.cos(lat), senLat = Math.sin(lat);
    for (let x = 0; x < ANCHO; x++) {
      const lon = ((x + 0.5) / ANCHO) * DOS_PI - Math.PI;
      // Punto en la esfera unitaria: el ruido 3D no tiene costuras.
      const px = cosLat * Math.cos(lon), py = senLat, pz = cosLat * Math.sin(lon);
      let valor = ruido.fbm(px * estilo.escala + 11, py * estilo.escala + 23, pz * estilo.escala + 37);
      valor = 0.5 + (valor - 0.5) * 2.2 * estilo.contraste; // el fBm se concentra cerca de 0.5
      if (estilo.bandas) valor += Math.sin(lat * 10) * estilo.bandas;
      valor = Math.min(1, Math.max(0, valor));

      let [r, g, b] = colorDePaleta(paletaRGB, valor);
      if (casquete) {
        // Mezcla parcial y modulada por el ruido: el casquete conserva relieve y manchas.
        const peso = 0.7 * Math.min(1, Math.max(0, (aRadianes(casquete.latitud) - lat) / 0.2));
        const tono = 0.8 + 0.4 * valor;
        r += (casquete.color[0] * tono - r) * peso;
        g += (casquete.color[1] * tono - g) * peso;
        b += (casquete.color[2] * tono - b) * peso;
      }
      const i = (y * ANCHO + x) * 4;
      imagen.data[i] = r; imagen.data[i + 1] = g; imagen.data[i + 2] = b; imagen.data[i + 3] = 255;
    }
  }
  ctx.putImageData(imagen, 0, 0);
}


function pintarCrateres(ctx, { cantidad, radio, brillantes }, aleatorio) {
  for (let i = 0; i < cantidad; i++) {
    const { lat, lon } = puntoAleatorioEnEsfera(aleatorio);
    // Distribución sesgada: muchos cráteres pequeños, pocos grandes (como en la realidad).
    const r = radio[0] + (radio[1] - radio[0]) * aleatorio.siguiente() ** 2;
    dibujarEnEsfera(ctx, lon, lat, (c) => {
      c.beginPath();
      c.arc(0, 0, r, 0, DOS_PI);
      c.fillStyle = brillantes ? 'rgba(255, 255, 255, 0.35)' : 'rgba(0, 0, 0, 0.22)';
      c.fill();
      c.lineWidth = Math.max(0.6, r * 0.25);
      c.strokeStyle = 'rgba(255, 255, 255, 0.3)'; // borde elevado que refleja más luz
      c.stroke();
    });
  }
}

function pintarManchas(ctx, { cantidad, colores, radio }, aleatorio) {
  for (let i = 0; i < cantidad; i++) {
    const { lat, lon } = puntoAleatorioEnEsfera(aleatorio);
    const r = aleatorio.entre(radio[0], radio[1]);
    const color = colores[Math.floor(aleatorio.siguiente() * colores.length)];
    dibujarEnEsfera(ctx, lon, lat, (c) => {
      // Halo difuso alrededor del centro volcánico.
      const gradiente = c.createRadialGradient(0, 0, 0, 0, 0, r);
      gradiente.addColorStop(0, color);
      gradiente.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = gradiente;
      c.beginPath();
      c.arc(0, 0, r, 0, DOS_PI);
      c.fill();
    });
  }
}

/** Arcos de círculo máximo (las "lineae" de Europa son fracturas en la corteza de hielo). */
function pintarLineas(ctx, { cantidad, color, grosor }, aleatorio) {
  ctx.strokeStyle = color;
  for (let i = 0; i < cantidad; i++) {
    // Base ortonormal (u, v) de un plano que pasa por el centro de la esfera.
    const n = normalizar([aleatorio.entre(-1, 1), aleatorio.entre(-1, 1), aleatorio.entre(-1, 1)]);
    const u = normalizar(producto(n, Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
    const v = producto(n, u);
    const inicio = aleatorio.entre(0, DOS_PI);
    const longitud = aleatorio.entre(0.6, 2.5);

    ctx.lineWidth = aleatorio.entre(grosor[0], grosor[1]);
    ctx.beginPath();
    let xAnterior = null;
    for (let t = inicio; t <= inicio + longitud; t += 0.01) {
      const p = [0, 1, 2].map((k) => Math.cos(t) * u[k] + Math.sin(t) * v[k]);
      const x = lonAX(Math.atan2(p[2], p[0]));
      const y = latAY(Math.asin(p[1]));
      // Al cruzar la costura de ±180° se levanta el "lápiz" para no cruzar toda la textura.
      if (xAnterior === null || Math.abs(x - xAnterior) > ANCHO / 2) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
      xAnterior = x;
    }
    ctx.stroke();
  }
}

function normalizar(a) {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
}

function producto(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

/**
 * @param {keyof ESTILOS} nombreEstilo
 * @param {number} semilla
 * @returns {{ mapa: THREE.CanvasTexture, conRelieve: boolean }}
 */
export function crearTexturaProcedural(nombreEstilo, semilla) {
  const estilo = ESTILOS[nombreEstilo];
  if (!estilo) throw new Error(`Estilo de textura desconocido: ${nombreEstilo}`);

  const lienzo = document.createElement('canvas');
  lienzo.width = ANCHO;
  lienzo.height = ALTO;
  const ctx = lienzo.getContext('2d');
  const aleatorio = crearAleatorio(semilla);

  pintarBase(ctx, estilo, crearRuido3D(semilla));
  if (estilo.manchas) pintarManchas(ctx, estilo.manchas, aleatorio);
  if (estilo.lineas) pintarLineas(ctx, estilo.lineas, aleatorio);
  if (estilo.crateres) pintarCrateres(ctx, estilo.crateres, aleatorio);

  return { mapa: texturaDesdeLienzo(lienzo), conRelieve: !estilo.sinRelieve };
}
