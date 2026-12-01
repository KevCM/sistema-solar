// Formato de números y fechas para la interfaz (configuración regional es-MX).
import { EPOCA_J2000_MS, MS_POR_DIA } from '../datos/sistemaSolar.js';

const LOCALE = 'es-MX';
const formatoFecha = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC'
});

/** Número con separador de miles y, opcionalmente, decimales fijos. */
export function formatearNumero(valor, decimales) {
  if (decimales === undefined) return valor.toLocaleString(LOCALE);
  return valor.toLocaleString(LOCALE, { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
}

/** Convierte días desde J2000 a una fecha legible ("29 nov 2026"). */
export function formatearFecha(diasDesdeJ2000) {
  const fecha = new Date(EPOCA_J2000_MS + diasDesdeJ2000 * MS_POR_DIA);
  return Number.isNaN(fecha.getTime()) ? 'fuera de rango' : formatoFecha.format(fecha);
}

/** Periodos cortos en horas, largos en días. */
export function formatearRotacion(dias) {
  return dias < 2 ? `${formatearNumero(dias * 24, 1)} h` : `${formatearNumero(dias, 1)} días`;
}

/** Multiplicador de velocidad: 0.25×, 1×, 12× … */
export function formatearMultiplicador(multiplicador) {
  const decimales = multiplicador < 1 ? 2 : multiplicador < 10 ? 1 : 0;
  return `${formatearNumero(multiplicador, decimales)}×`;
}
