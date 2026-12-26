/* Interfaz: menú del móvil, resumen, captura ampliada y botón "Copiar correo". */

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

// Al cambiar de idioma con el menú abierto, el botón debe seguir diciendo "Cerrar",
// y el aviso de "Correo copiado" se borra porque estaba en el idioma anterior
document.addEventListener('idioma', () => {
  if (menuAbierto()) botonMenu.textContent = texto('barra.cerrar');
  aviso.textContent = '';
});

// ---------- Resumen en 30 segundos ----------
// <dialog> se encarga de Esc, del tabulador y de devolver el foco
const resumen = document.getElementById('resumen');

document.querySelectorAll('[data-resumen]').forEach((boton) => {
  boton.addEventListener('click', () => {
    if (menuAbierto()) {
      abrirMenu(false);
      botonMenu.focus(); // el botón del menú deja de verse: al cerrar, el foco vuelve a "Menú"
    }
    resumen.showModal();
    resumen.scrollTop = 0;
  });
});

// Cierra al pulsar fuera, pero no al seleccionar texto y soltar el ratón fuera del panel
let pulsadoFuera = false;
resumen.addEventListener('pointerdown', (evento) => { pulsadoFuera = evento.target === resumen; });
resumen.addEventListener('click', (evento) => {
  const fuera = evento.target === resumen && pulsadoFuera;
  if (fuera || evento.target.closest('[data-cerrar]')) resumen.close();
});

// ---------- Captura ampliada ----------
// <dialog> ya trae lo difícil: Esc cierra, el tabulador no se sale y el foco vuelve a la miniatura
const visor = document.getElementById('visor');
const imagenVisor = visor.querySelector('img');

document.querySelectorAll('[data-ampliar]').forEach((miniatura) => {
  miniatura.addEventListener('click', (evento) => {
    evento.preventDefault(); // sin JavaScript, el enlace abre la imagen tal cual
    imagenVisor.src = miniatura.href;
    imagenVisor.alt = miniatura.querySelector('img').alt;
    visor.showModal();
  });
});
// La captura no compite con la portada (loading="lazy"), pero en cuanto acaba de cargar la página
// se descarga ya: así nunca se ve el hueco al bajar deprisa ni en una captura de página completa
addEventListener('load', () => textosListos.then(() => {
  document.querySelectorAll('.captura img').forEach((imagen) => { imagen.loading = 'eager'; });
}));
visor.addEventListener('click', (evento) => {
  if (evento.target !== imagenVisor) visor.close(); // fuera de la imagen o en "Cerrar"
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
