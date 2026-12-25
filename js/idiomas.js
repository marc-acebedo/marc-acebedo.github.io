/* Idiomas: carga i18n/<idioma>.json y coloca cada texto en su sitio.

   En el HTML, cada elemento traducible lleva la clave de su texto:
     data-i18n="hero.frase"       -> texto normal
     data-i18n-rico="..."         -> texto con **negritas**
     data-i18n-aria="..."         -> etiqueta para lectores de pantalla
     data-i18n-alt="..."          -> descripción de una imagen
     data-i18n-src / -href="..."  -> archivo que cambia con el idioma (capturas)

   El HTML ya trae los textos en español, así que la página se lee
   aunque falle la carga del JSON o se abra con doble clic. */

// La lista de idiomas y el idioma inicial (IDIOMA_INICIAL) se deciden en el <head> de index.html,
// antes de pintar la página.

let textos = {
  // Mínimo necesario si no se puede leer el JSON
  barra: { menu: 'Menú', cerrar: 'Cerrar' },
  contacto: { copiado: 'Correo copiado', copiarAMano: 'No se ha podido copiar: selecciona el correo de arriba.' },
};

// texto('hero.frase') busca dentro del JSON: textos.hero.frase
function texto(clave) {
  return clave.split('.').reduce((nivel, parte) => nivel?.[parte], textos);
}

// Escribe un texto convirtiendo **así** en <strong>así</strong>
function escribirRico(elemento, valor) {
  const trozos = valor.split('**').map((trozo, i) => {
    if (i % 2 === 0) return trozo;
    const negrita = document.createElement('strong');
    negrita.textContent = trozo;
    return negrita;
  });
  elemento.replaceChildren(...trozos);
}

function ponerTextos() {
  document.title = texto('pagina.titulo');
  document.querySelector('meta[name="description"]').content = texto('pagina.descripcion');

  // Solo se toca lo que cambia: así no se interrumpe ninguna animación
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const valor = texto(el.dataset.i18n);
    if (valor && el.textContent !== valor) el.textContent = valor;
  });
  document.querySelectorAll('[data-i18n-rico]').forEach((el) => {
    const valor = texto(el.dataset.i18nRico);
    if (valor && el.textContent !== valor.replaceAll('**', '')) escribirRico(el, valor);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
    const valor = texto(el.dataset.i18nAria);
    if (valor) el.setAttribute('aria-label', valor);
  });
  document.querySelectorAll('[data-i18n-alt]').forEach((el) => {
    const valor = texto(el.dataset.i18nAlt);
    if (valor) el.alt = valor;
  });
  document.querySelectorAll('[data-i18n-src]').forEach((el) => {
    const valor = texto(el.dataset.i18nSrc);
    if (valor && el.getAttribute('src') !== valor) el.src = valor;
  });
  document.querySelectorAll('[data-i18n-href]').forEach((el) => {
    const valor = texto(el.dataset.i18nHref);
    if (valor) el.href = valor;
  });
  document.querySelectorAll('[data-cv]').forEach((enlace) => {
    enlace.href = texto('comun.cv.archivo');
    enlace.download = texto('comun.cv.nombre');
  });
}

async function cambiarIdioma(idioma) {
  const respuesta = await fetch(`i18n/${idioma}.json`);
  if (!respuesta.ok) throw new Error(`No se pudo cargar i18n/${idioma}.json`);
  textos = await respuesta.json();

  document.documentElement.lang = idioma;
  ponerTextos();
  document.querySelectorAll('[data-idioma]').forEach((boton) => {
    boton.setAttribute('aria-pressed', String(boton.dataset.idioma === idioma));
  });
  document.dispatchEvent(new Event('idioma')); // lo escucha js/interfaz.js
}

document.querySelectorAll('[data-idioma]').forEach((boton) => {
  boton.addEventListener('click', async () => {
    try {
      await cambiarIdioma(boton.dataset.idioma);
    } catch (error) { console.warn(error); return; }
    // A partir de aquí manda lo que ha elegido, no el ?lang= del enlace
    const direccion = new URL(location);
    direccion.searchParams.delete('lang');
    history.replaceState(null, '', direccion);
    try { localStorage.setItem('idioma', boton.dataset.idioma); } catch {}
  });
});

// Con doble clic (file://) el navegador no deja leer el JSON: se queda el español del HTML
const textosListos = location.protocol === 'file:'
  ? Promise.resolve()
  : cambiarIdioma(IDIOMA_INICIAL).catch((error) => console.warn(error));
textosListos.then(() => document.documentElement.classList.remove('cargando-idioma'));
