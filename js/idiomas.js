/* Idiomas: carga i18n/<idioma>.json y coloca cada texto en su sitio.

   En el HTML, cada elemento traducible lleva la clave de su texto:
     data-i18n="hero.frase"       -> texto normal
     data-i18n-rico="..."         -> texto con **negritas**
     data-i18n-aria="..."         -> etiqueta para lectores de pantalla
     data-i18n-alt="..."          -> descripción de una imagen

   El HTML ya trae los textos en español, así que la página se lee
   aunque falle la carga del JSON o se abra con doble clic. */

// Para activar un idioma: crear su archivo en i18n/ y añadirlo a esta lista.
const IDIOMAS_LISTOS = ['es'];
const CLAVE_GUARDADA = 'idioma';

let textos = {
  // Mínimo necesario si no se puede leer el JSON
  barra: { menu: 'Menú', cerrar: 'Cerrar', proximamente: 'Disponible próximamente' },
  contacto: { copiado: 'Correo copiado', copiarAMano: 'No se ha podido copiar: selecciona el correo de arriba.' },
};

// texto('hero.frase') busca dentro del JSON: textos.hero.frase
function texto(clave) {
  return clave.split('.').reduce((nivel, parte) => nivel?.[parte], textos);
}

function leerGuardado() {
  try { return localStorage.getItem(CLAVE_GUARDADA); } catch { return null; }
}

// Orden: lo que eligió el visitante, luego su navegador, luego inglés.
// Mientras el inglés no esté listo, se queda en español.
function idiomaInicial() {
  const delNavegador = (navigator.language || '').slice(0, 2).toLowerCase();
  const candidatos = [leerGuardado(), delNavegador, 'en', 'es'];
  return candidatos.find((idioma) => IDIOMAS_LISTOS.includes(idioma));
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
}

document.querySelectorAll('[data-idioma]').forEach((boton) => {
  const idioma = boton.dataset.idioma;
  if (!IDIOMAS_LISTOS.includes(idioma)) {
    boton.disabled = true;
    boton.title = texto('barra.proximamente');
    return;
  }
  boton.addEventListener('click', async () => {
    try {
      await cambiarIdioma(idioma);
      localStorage.setItem(CLAVE_GUARDADA, idioma);
    } catch (error) { console.warn(error); }
  });
});

// Con doble clic (file://) el navegador no deja leer el JSON: se queda el español del HTML
if (location.protocol !== 'file:') {
  cambiarIdioma(idiomaInicial()).catch((error) => console.warn(error));
}
