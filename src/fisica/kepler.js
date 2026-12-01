// =====================================================================
// Cinemática orbital kepleriana (Unidad III: Animación y cinemática)
// ---------------------------------------------------------------------
// Para un tiempo t, la posición sobre una órbita elíptica se obtiene así:
//   1. Anomalía media      M = M0 + n·t,   con n = 2π / T
//   2. Ecuación de Kepler  M = E − e·sen(E)   → se resuelve E (Newton-Raphson)
//   3. Anomalía verdadera  ν = 2·atan2( √(1+e)·sen(E/2), √(1−e)·cos(E/2) )
//   4. Radio               r = a·(1 − e·cos E)
// El planeta se mueve más rápido en el perihelio y más lento en el afelio
// (2.ª ley de Kepler) sin programarlo explícitamente: sale de la ecuación.
// =====================================================================

const DOS_PI = Math.PI * 2;
const GRADOS_A_RAD = Math.PI / 180;

/** Normaliza un ángulo al intervalo [−π, π). */
function normalizarAngulo(angulo) {
  return angulo - DOS_PI * Math.floor((angulo + Math.PI) / DOS_PI);
}

/**
 * Resuelve la ecuación de Kepler M = E − e·sen(E) con Newton-Raphson.
 * Converge en 3–5 iteraciones para las excentricidades planetarias (e < 0.25).
 */
export function resolverEcuacionKepler(anomaliaMedia, excentricidad, tolerancia = 1e-10, iteracionesMax = 20) {
  const M = normalizarAngulo(anomaliaMedia);
  // Semilla: E₀ = M para órbitas poco excéntricas; ±π para muy excéntricas, del MISMO
  // lado que M (con M en [−π, π), la semilla +π para M ≈ −π hace divergir a Newton).
  let E = excentricidad < 0.8 ? M : Math.sign(M || 1) * Math.PI;
  for (let i = 0; i < iteracionesMax; i++) {
    const f = E - excentricidad * Math.sin(E) - M;
    const derivada = 1 - excentricidad * Math.cos(E);
    const paso = f / derivada;
    E -= paso;
    if (Math.abs(paso) < tolerancia) break;
  }
  return E;
}

/**
 * Anomalía media en la época J2000: M0 = L − ϖ (longitud media − longitud del perihelio).
 * @returns {number} radianes
 */
function anomaliaMediaInicial({ longMedia, longPerihelio }) {
  return (longMedia - longPerihelio) * GRADOS_A_RAD;
}

/**
 * Estado orbital de un cuerpo a `dias` días desde J2000.
 * @returns {{ anomaliaVerdadera: number, radioRelativo: number }}
 *   radioRelativo = r / a (1 en el semieje mayor; < 1 cerca del perihelio).
 */
export function estadoOrbital(datos, dias) {
  const e = datos.excentricidad;
  const M = anomaliaMediaInicial(datos) + DOS_PI * dias / datos.periodoOrbital;
  const E = resolverEcuacionKepler(M, e);
  const anomaliaVerdadera = 2 * Math.atan2(
    Math.sqrt(1 + e) * Math.sin(E / 2),
    Math.sqrt(1 - e) * Math.cos(E / 2)
  );
  return { anomaliaVerdadera, radioRelativo: 1 - e * Math.cos(E) };
}

/**
 * Radio de una elipse en coordenadas polares con foco en el origen:
 * r(ν) = a(1 − e²) / (1 + e·cos ν). Se usa para dibujar la línea de órbita.
 */
export function radioEnAnomalia(semiejeMayor, excentricidad, anomaliaVerdadera) {
  return semiejeMayor * (1 - excentricidad ** 2) / (1 + excentricidad * Math.cos(anomaliaVerdadera));
}

/**
 * Periodo orbital (días) a partir del semieje mayor en UA, por la 3.ª ley de Kepler.
 */
export function periodoPorTerceraLey(semiejeUA) {
  return 365.256 * Math.pow(semiejeUA, 1.5);
}
