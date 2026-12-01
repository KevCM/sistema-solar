// =====================================================================
// Reloj de la simulación (Unidad III: Animación basada en tiempo)
// =====================================================================
import { EPOCA_J2000_MS, MS_POR_DIA } from '../datos/sistemaSolar.js';

const DIAS_POR_SEGUNDO_BASE = 10; // velocidad 1×

export class RelojSimulacion {
  constructor() {
    this.multiplicador = 1;
    this.pausado = false;
    this.dias = 0;
    this.irAHoy();
  }

  get diasPorSegundo() {
    return DIAS_POR_SEGUNDO_BASE * this.multiplicador;
  }

  avanzar(dtSegundos) {
    if (!this.pausado) this.dias += dtSegundos * this.diasPorSegundo;
  }

  alternarPausa() {
    this.pausado = !this.pausado;
    return this.pausado;
  }

  /** Coloca la simulación en la fecha y hora actuales del sistema. */
  irAHoy() {
    this.dias = (Date.now() - EPOCA_J2000_MS) / MS_POR_DIA;
  }
}
