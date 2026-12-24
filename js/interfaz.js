/* Interfaz: menú del móvil y botón "Copiar correo". */

// ---------- Menú del móvil ----------
const botonMenu = document.getElementById('boton-menu');
const menu = document.getElementById('menu');

function abrirMenu(abierto) {
  menu.classList.toggle('abierto', abierto);
  botonMenu.setAttribute('aria-expanded', String(abierto));
  botonMenu.textContent = texto(abierto ? 'barra.cerrar' : 'barra.menu');
}
const menuAbierto = () => menu.classList.contains('abierto');

botonMenu.addEventListener('click', () => abrirMenu(!menuAbierto()));
menu.addEventListener('click', (evento) => {
  if (evento.target.closest('a')) abrirMenu(false);
});
document.addEventListener('keydown', (evento) => {
  if (evento.key === 'Escape' && menuAbierto()) {
    abrirMenu(false);
    botonMenu.focus();
  }
});
document.addEventListener('click', (evento) => {
  if (menuAbierto() && !evento.target.closest('#barra')) abrirMenu(false);
});

// ---------- Copiar correo ----------
// La dirección se lee del enlace de la página, para tenerla escrita en un solo sitio
const correo = document.getElementById('correo').textContent;
const aviso = document.getElementById('aviso-correo');

document.getElementById('copiar-correo').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(correo);
    aviso.textContent = texto('contacto.copiado');
  } catch {
    aviso.textContent = texto('contacto.copiarAMano');
  }
});
