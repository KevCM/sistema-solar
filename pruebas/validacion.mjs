// Validación numérica del modelo del simulador contra efemérides reales (USNO, NASA).
// Ejecutar con: npm run validar   (usa los mismos módulos que la aplicación)
import { resolverEcuacionKepler, estadoOrbital, periodoPorTerceraLey } from '../src/fisica/kepler.js';
import { DATOS_PLANETAS, EPOCA_J2000_MS, MS_POR_DIA, UA_KM, GM_SOL } from '../src/datos/sistemaSolar.js';
import { DATOS_LUNA } from '../src/datos/satelites.js';

const diasDe = (iso) => (Date.parse(iso) - EPOCA_J2000_MS) / MS_POR_DIA;
const fecha = (d) => new Date(EPOCA_J2000_MS + d * MS_POR_DIA).toISOString().slice(0, 16).replace('T', ' ');
const horas = (d) => (d * 24).toFixed(1);
const tierra = DATOS_PLANETAS.find((p) => p.nombre === 'Tierra');
const resultados = {};

// 1. Convergencia de Newton-Raphson
const conv = [];
for (const e of [0.0068, 0.0167, 0.0934, 0.2056, 0.5, 0.9, 0.967]) {
  let maxResiduo = 0, maxIter = 0;
  for (let k = 0; k < 2000; k++) {
    const M = -Math.PI + (2 * Math.PI * k) / 2000;
    let E = e < 0.8 ? M : Math.sign(M || 1) * Math.PI, it = 0;
    for (; it < 20; it++) { const paso = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E)); E -= paso; if (Math.abs(paso) < 1e-10) break; }
    const Ef = resolverEcuacionKepler(M, e);
    maxResiduo = Math.max(maxResiduo, Math.abs(Ef - e * Math.sin(Ef) - M));
    maxIter = Math.max(maxIter, it + 1);
  }
  conv.push({ e, maxIter, maxResiduo: maxResiduo.toExponential(2) });
}
resultados.convergencia = conv;

// 2. Perihelio / afelio de la Tierra 2027 (mínimo / máximo de r)
let min = { r: 9 }, max = { r: 0 };
for (let d = diasDe('2026-12-01T00:00Z'); d < diasDe('2027-08-01T00:00Z'); d += 1 / 1440) {
  const { radioRelativo } = estadoOrbital(tierra, d);
  if (radioRelativo < min.r) min = { r: radioRelativo, d };
  if (radioRelativo > max.r) max = { r: radioRelativo, d };
}
resultados.perihelio = { simulado: fecha(min.d), real: '2027-01-03 02:33', difHoras: horas(min.d - diasDe('2027-01-03T02:33Z')), distanciaKm: Math.round(min.r * UA_KM) };
resultados.afelio = { simulado: fecha(max.d), real: '2027-07-05 05:05', difHoras: horas(max.d - diasDe('2027-07-05T05:05Z')), distanciaKm: Math.round(max.r * UA_KM) };

// 3. Equinoccios y solsticios: longitud solar = ϖ + ν + 180 cruza 270, 0, 90, 180
const longSolar = (d) => {
  const { anomaliaVerdadera } = estadoOrbital(tierra, d);
  return ((tierra.longPerihelio + anomaliaVerdadera * 180 / Math.PI + 180) % 360 + 360) % 360;
};
const eventos = [['Solsticio dic 2026', 270, '2026-12-21T20:50Z'], ['Equinoccio mar 2027', 0, '2027-03-20T20:25Z'],
                 ['Solsticio jun 2027', 90, '2027-06-21T14:11Z'], ['Equinoccio sep 2027', 180, '2027-09-23T06:02Z']];
resultados.estaciones = eventos.map(([nombre, objetivo, real]) => {
  const r = diasDe(real);
  let mejor = null;
  for (let d = r - 5; d < r + 5; d += 1 / 1440) {
    const dif = Math.abs(((longSolar(d) - objetivo + 540) % 360) - 180);
    if (!mejor || dif < mejor.dif) mejor = { dif, d };
  }
  return { nombre, simulado: fecha(mejor.d), real: real.slice(0, 16).replace('T', ' '), difHoras: horas(mejor.d - r) };
});

// 4. Velocidad orbital (vis-viva) en perihelio y afelio vs NASA Fact Sheet
const visViva = (p, rr) => Math.sqrt((GM_SOL / (p.ua * UA_KM * 1000)) * (2 / rr - 1)) / 1000;
const nasa = { Mercurio: [58.98, 38.86], Tierra: [30.29, 29.29], Marte: [26.50, 21.97], 'Júpiter': [13.72, 12.44] };
resultados.velocidades = Object.entries(nasa).map(([n, [vmax, vmin]]) => {
  const p = DATOS_PLANETAS.find((x) => x.nombre === n);
  const a = visViva(p, 1 - p.excentricidad), b = visViva(p, 1 + p.excentricidad);
  return { planeta: n, perihelio: a.toFixed(2), nasaMax: vmax, afelio: b.toFixed(2), nasaMin: vmin, errMaxPct: (100 * Math.abs(a - vmax) / vmax).toFixed(2) };
});

// 5. Tercera ley: periodo calculado vs tabulado
resultados.terceraLey = DATOS_PLANETAS.map((p) => {
  const T = periodoPorTerceraLey(p.ua);
  return { planeta: p.nombre, calculado: T.toFixed(1), tabulado: p.periodoOrbital, errPct: (100 * Math.abs(T - p.periodoOrbital) / p.periodoOrbital).toFixed(2) };
});

// 6. Fases lunares: elongación = longitud de la Luna − longitud del Sol (misma geometría que la escena)
const elongacion = (d) => {
  const lunaLong = DATOS_LUNA.nodoAscendente + DATOS_LUNA.faseInicial + 360 * d / DATOS_LUNA.periodoOrbital;
  return ((lunaLong - longSolar(d)) % 360 + 360) % 360;
};
const fases = [['Luna nueva', 0, '2026-12-09T00:51Z'], ['Luna llena', 180, '2026-12-24T01:28Z'], ['Luna nueva', 0, '2027-01-07T20:24Z'],
               ['Luna llena', 180, '2027-01-22T12:17Z'], ['Luna nueva', 0, '2027-02-06T15:56Z'], ['Luna llena', 180, '2027-02-20T23:23Z']];
resultados.fases = fases.map(([nombre, objetivo, real]) => {
  const r = diasDe(real);
  let mejor = null;
  for (let d = r - 4; d < r + 4; d += 1 / 1440) {
    const dif = Math.abs(((elongacion(d) - objetivo + 540) % 360) - 180);
    if (!mejor || dif < mejor.dif) mejor = { dif, d };
  }
  return { nombre, simulado: fecha(mejor.d), real: real.slice(0, 16).replace('T', ' '), difHoras: horas(mejor.d - r) };
});

// 7. Rendimiento del cálculo de Kepler (los 8 planetas, 10^5 cuadros simulados)
const t0 = performance.now();
for (let k = 0; k < 100000; k++) for (const p of DATOS_PLANETAS) estadoOrbital(p, k * 0.1);
resultados.costoKeplerMicrosegundosPorCuadro = ((performance.now() - t0) * 1000 / 100000).toFixed(2);

console.log(JSON.stringify(resultados, null, 1));
