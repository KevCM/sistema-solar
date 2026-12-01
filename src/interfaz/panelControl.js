// =====================================================================
// Panel de control y atajos de teclado
// =====================================================================
import { formatearFecha, formatearMultiplicador, formatearNumero } from '../utilidades/formato.js';

const PASO_VELOCIDAD_TECLADO = 0.1; // en el exponente: 10^0.1 ≈ 1.26× por pulsación

/**
 * @param {object} opciones
 * @param {import('../nucleo/relojSimulacion.js').RelojSimulacion} opciones.reloj
 * @param {object} opciones.acciones
 * @param {(visible: boolean) => void} opciones.acciones.mostrarOrbitas
 * @param {(visible: boolean) => void} opciones.acciones.mostrarEtiquetas
 * @param {() => boolean} opciones.acciones.alternarProyeccion  devuelve true si quedó ortográfica
 * @param {(indice: number) => void} opciones.acciones.seleccionarPorIndice  0 = Sol … 9 = Luna
 * @param {() => void} opciones.acciones.deseleccionar
 */
export class PanelControl {
  constructor({ reloj, acciones }) {
    this.reloj = reloj;
    this.acciones = acciones;

    this.btnPausa = document.getElementById('btn-pausa');
    this.btnHoy = document.getElementById('btn-hoy');
    this.btnProyeccion = document.getElementById('btn-proyeccion');
    this.rangoVelocidad = document.getElementById('rango-vel');
    this.textoVelocidad = document.getElementById('val-vel');
    this.textoDiasPorSegundo = document.getElementById('val-dias');
    this.textoFecha = document.getElementById('fecha');
    this.chkOrbitas = document.getElementById('chk-orbitas');
    this.chkEtiquetas = document.getElementById('chk-etiquetas');

    this._enlazarEventos();
    this._aplicarVelocidad();
  }

  _enlazarEventos() {
    // blur() devuelve el foco al documento para que la barra espaciadora no "vuelva a pulsar" el botón.
    this.btnPausa.addEventListener('click', () => { this.alternarPausa(); this.btnPausa.blur(); });
    this.btnHoy.addEventListener('click', () => { this.reloj.irAHoy(); this.btnHoy.blur(); });
    this.btnProyeccion.addEventListener('click', () => { this.alternarProyeccion(); this.btnProyeccion.blur(); });
    this.rangoVelocidad.addEventListener('input', () => this._aplicarVelocidad());
    this.chkOrbitas.addEventListener('change', () => this.acciones.mostrarOrbitas(this.chkOrbitas.checked));
    this.chkEtiquetas.addEventListener('change', () => this.acciones.mostrarEtiquetas(this.chkEtiquetas.checked));
    window.addEventListener('keydown', (e) => this._manejarTecla(e));
  }

  _manejarTecla(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    if (/^Digit[0-9]$/.test(e.code)) {
      this.acciones.seleccionarPorIndice(Number(e.code.at(-1)));
      return;
    }
    switch (e.code) {
      case 'Space': e.preventDefault(); this.alternarPausa(); break;
      case 'Escape': this.acciones.deseleccionar(); break;
      case 'KeyO': this._alternarCasilla(this.chkOrbitas); break;
      case 'KeyL': this._alternarCasilla(this.chkEtiquetas); break;
      case 'KeyP': this.alternarProyeccion(); break;
      case 'KeyH': this.reloj.irAHoy(); break;
      case 'Equal': case 'NumpadAdd': this._cambiarVelocidad(+PASO_VELOCIDAD_TECLADO); break;
      case 'Minus': case 'NumpadSubtract': this._cambiarVelocidad(-PASO_VELOCIDAD_TECLADO); break;
    }
  }

  _alternarCasilla(casilla) {
    casilla.checked = !casilla.checked;
    casilla.dispatchEvent(new Event('change'));
  }

  _cambiarVelocidad(paso) {
    this.rangoVelocidad.value = String(Number(this.rangoVelocidad.value) + paso);
    this._aplicarVelocidad();
  }

  /** El deslizador controla el exponente: multiplicador = 10^valor (0.1× … 100×, escala logarítmica). */
  _aplicarVelocidad() {
    this.reloj.multiplicador = Math.pow(10, Number(this.rangoVelocidad.value));
    this.textoVelocidad.textContent = formatearMultiplicador(this.reloj.multiplicador);
    const dps = this.reloj.diasPorSegundo;
    this.textoDiasPorSegundo.textContent = `${formatearNumero(dps, dps < 10 ? 1 : 0)} días/s`;
  }

  alternarPausa() {
    const pausado = this.reloj.alternarPausa();
    this.btnPausa.textContent = pausado ? '▶ Reanudar' : '⏸ Pausar';
  }

  alternarProyeccion() {
    const ortografica = this.acciones.alternarProyeccion();
    this.btnProyeccion.textContent = `Proyección: ${ortografica ? 'Ortográfica' : 'Perspectiva'}`;
  }

  mostrarFecha(dias) {
    this.textoFecha.textContent = formatearFecha(dias);
  }
}
