/* Interfaz: menú del móvil, fotos ampliadas y botón "Copiar correo". */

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

// ---------- Fotos ampliadas ----------
// <dialog> ya trae lo difícil: Esc cierra, el tabulador no se sale y el foco vuelve a la miniatura
const visor = document.getElementById('visor');
const fotoVisor = visor.querySelector('img');

document.querySelectorAll('[data-ampliar]').forEach((miniatura) => {
  miniatura.addEventListener('click', (evento) => {
    evento.preventDefault(); // sin JavaScript, el enlace abre la foto tal cual
    fotoVisor.src = miniatura.href;
    fotoVisor.alt = miniatura.querySelector('img').alt;
    visor.showModal();
  });
});
visor.addEventListener('click', (evento) => {
  if (evento.target !== fotoVisor) visor.close(); // fuera de la foto o en "Cerrar"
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
