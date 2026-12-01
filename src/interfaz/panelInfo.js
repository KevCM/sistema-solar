// =====================================================================
// Panel informativo con pestañas (Físico / Órbita / Curiosidad).
// La pestaña elegida se recuerda al cambiar de cuerpo, si el nuevo la tiene.
// =====================================================================
export class PanelInfo {
  /**
   * @param {HTMLElement} raiz  contenedor #panel-info
   * @param {() => void} alCerrar
   */
  constructor(raiz, alCerrar) {
    this.raiz = raiz;
    this.titulo = raiz.querySelector('#info-nombre');
    this.subtitulo = raiz.querySelector('#info-subtitulo');
    this.barraPestanas = raiz.querySelector('#info-pestanas');
    this.contenido = raiz.querySelector('#info-contenido');
    this.cuerpo = null;
    this.pestanaPreferida = null;
    this.celdasValor = [];
    raiz.querySelector('#cerrar-info').addEventListener('click', alCerrar);
  }

  /** @param {{ nombre: string, describir: () => { subtitulo: string, secciones: object[] } }} cuerpo */
  mostrar(cuerpo) {
    this.cuerpo = cuerpo;
    const ficha = cuerpo.describir();
    this.titulo.textContent = cuerpo.nombre;
    this.subtitulo.textContent = ficha.subtitulo;

    const titulos = ficha.secciones.map((s) => s.titulo);
    const activa = titulos.includes(this.pestanaPreferida) ? this.pestanaPreferida : titulos[0];
    this._construirPestanas(titulos, activa);
    this._construirContenido(ficha.secciones.find((s) => s.titulo === activa));
    this.raiz.hidden = false;
  }

  _construirPestanas(titulos, activa) {
    this.barraPestanas.replaceChildren(...titulos.map((titulo) => {
      const boton = document.createElement('button');
      boton.type = 'button';
      boton.setAttribute('role', 'tab');
      boton.textContent = titulo;
      boton.setAttribute('aria-selected', String(titulo === activa));
      boton.addEventListener('click', () => {
        this.pestanaPreferida = titulo;
        this.mostrar(this.cuerpo);
      });
      return boton;
    }));
    this.pestanaActiva = activa;
  }

  _construirContenido(seccion) {
    this.celdasValor = [];
    if (seccion.texto) {
      const parrafo = document.createElement('p');
      parrafo.textContent = seccion.texto;
      const fuente = document.createElement('small');
      fuente.textContent = seccion.fuente;
      this.contenido.replaceChildren(parrafo, fuente);
      return;
    }
    const lista = document.createElement('dl');
    for (const [etiqueta, valor] of seccion.filas) {
      const dt = document.createElement('dt');
      const dd = document.createElement('dd');
      dt.textContent = etiqueta;
      dd.textContent = valor;
      lista.append(dt, dd);
      this.celdasValor.push(dd);
    }
    this.contenido.replaceChildren(lista);
  }

  /** Actualiza sólo los valores que cambiaron en la pestaña visible. */
  refrescar() {
    if (!this.cuerpo || this.celdasValor.length === 0) return;
    const seccion = this.cuerpo.describir().secciones.find((s) => s.titulo === this.pestanaActiva);
    seccion?.filas?.forEach(([, valor], i) => {
      if (this.celdasValor[i] && this.celdasValor[i].textContent !== valor) this.celdasValor[i].textContent = valor;
    });
  }

  ocultar() {
    this.cuerpo = null;
    this.raiz.hidden = true;
  }
}
