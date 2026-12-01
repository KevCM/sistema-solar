// Generador pseudoaleatorio con semilla (mulberry32).
// Con la misma semilla el cinturón de asteroides sale idéntico en cada ejecución,
// lo que hace reproducibles las pruebas y las capturas.
export function crearAleatorio(semilla) {
  let estado = semilla >>> 0;
  const siguiente = () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    siguiente,
    /** Número uniforme en [min, max). */
    entre: (min, max) => min + (max - min) * siguiente()
  };
}
