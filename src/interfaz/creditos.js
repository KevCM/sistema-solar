// Diálogo modal de créditos (elemento nativo <dialog>).
import { CREDITOS, AUTORIA } from '../datos/creditos.js';

function crearEnlace(texto, url) {
  const a = document.createElement('a');
  a.href = url;
  a.textContent = texto;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  return a;
}

function crearEntrada({ recurso, autor, licencia, enlaceLicencia, enlace, cambios }) {
  const li = document.createElement('li');

  const titulo = document.createElement('strong');
  titulo.textContent = recurso;
  li.append(titulo, document.createElement('br'), `${autor} · `);
  li.append(enlaceLicencia ? crearEnlace(licencia, enlaceLicencia) : licencia);
  if (enlace) li.append(' · ', crearEnlace('sitio', enlace));
  if (cambios) {
    const nota = document.createElement('small');
    nota.textContent = `Cambios: ${cambios}`;
    li.append(document.createElement('br'), nota);
  }
  return li;
}

/**
 * @param {HTMLDialogElement} dialogo
 * @param {HTMLButtonElement} boton  botón que abre el diálogo
 */
export function habilitarCreditos(dialogo, boton) {
  dialogo.querySelector('#creditos-lista').replaceChildren(...CREDITOS.map(crearEntrada));
  dialogo.querySelector('#creditos-autoria').textContent =
    `${AUTORIA.proyecto} — ${AUTORIA.autor}. ${AUTORIA.institucion}.`;
  dialogo.querySelector('#creditos-ia').textContent = AUTORIA.usoIA;

  boton.addEventListener('click', () => { dialogo.showModal(); boton.blur(); });
  dialogo.querySelector('#cerrar-creditos').addEventListener('click', () => dialogo.close());
  // Clic fuera del contenido (sobre el fondo del diálogo) también cierra.
  dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });
}
