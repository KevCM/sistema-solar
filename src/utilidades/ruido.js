// =====================================================================
// Ruido de valor 3D con fBm (fractional Brownian motion)
// =====================================================================

/** Curva 6t⁵ − 15t⁴ + 10t³: derivadas primera y segunda nulas en 0 y 1. */
const suavizar = (t) => t * t * t * (t * (t * 6 - 15) + 10);
const mezclar = (a, b, t) => a + (b - a) * t;

export function crearRuido3D(semilla) {
  const semillaEntera = Math.floor(semilla * 9973) | 0;

  /** Hash entero → [0, 1). Determinista: mismo punto, mismo valor. */
  function valorEnRejilla(x, y, z) {
    let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177) ^ semillaEntera;
    h = Math.imul(h ^ (h >>> 13), 1103515245);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }

  function ruido(x, y, z) {
    const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
    const u = suavizar(x - xi), v = suavizar(y - yi), w = suavizar(z - zi);
    const c = (dx, dy, dz) => valorEnRejilla(xi + dx, yi + dy, zi + dz);
    return mezclar(
      mezclar(mezclar(c(0, 0, 0), c(1, 0, 0), u), mezclar(c(0, 1, 0), c(1, 1, 0), u), v),
      mezclar(mezclar(c(0, 0, 1), c(1, 0, 1), u), mezclar(c(0, 1, 1), c(1, 1, 1), u), v),
      w
    );
  }

  /** fBm normalizado a [0, 1]. */
  function fbm(x, y, z, octavas = 5) {
    let suma = 0, amplitud = 0.5, frecuencia = 1, total = 0;
    for (let i = 0; i < octavas; i++) {
      suma += amplitud * ruido(x * frecuencia, y * frecuencia, z * frecuencia);
      total += amplitud;
      amplitud *= 0.5;
      frecuencia *= 2;
    }
    return suma / total;
  }

  return { ruido, fbm };
}
