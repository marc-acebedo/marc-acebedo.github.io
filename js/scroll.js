/* Scroll: todo lo que ocurre al bajar por la página.
     1. Barra de progreso y sección actual en el menú
     2. Línea de tiempo de dos vías que se rellena
     3. Entrada de los proyectos, barras del gráfico y cifras que cuentan

   La página nunca se frena ni se mueve sola: solo leemos por dónde va
   el visitante y cambiamos transform y opacity. */

const conMovimiento = document.documentElement.classList.contains('con-movimiento');

// ---------- 1. Progreso de lectura y sección actual ----------
const barraProgreso = document.getElementById('progreso');

function pintarProgreso() {
  const recorrido = document.documentElement.scrollHeight - innerHeight;
  const avance = recorrido > 0 ? Math.min(1, Math.max(0, scrollY / recorrido)) : 0;
  barraProgreso.style.transform = `scaleX(${avance})`;
}

const enlaces = [...document.querySelectorAll('.barra__enlaces a')];
const vigilaSecciones = new IntersectionObserver((entradas) => {
  entradas.forEach(({ target, isIntersecting }) => {
    const enlace = enlaces.find((a) => a.hash === `#${target.id}`);
    if (isIntersecting) enlace?.setAttribute('aria-current', 'true');
    else enlace?.removeAttribute('aria-current');
  });
}, { rootMargin: '-40% 0px -60% 0px' }); // una raya imaginaria al 40 % de la pantalla
document.querySelectorAll('main > section').forEach((s) => vigilaSecciones.observe(s));

// ---------- 2. Línea de tiempo ----------
const ruta = document.getElementById('ruta');
const hitos = [...ruta.querySelectorAll('.hito')];
const ALTURA_DE_RELLENO = 0.72; // el color llega hasta el 72 % de la altura de la pantalla

// Dos copias iguales de las vías: la gris siempre visible y la de color dentro de
// una "ventana" que baja. Mover la ventana es mucho más barato que redibujar.
const lineas = document.createElement('div');
lineas.className = 'ruta__lineas';
lineas.setAttribute('aria-hidden', 'true');
lineas.innerHTML = '<svg></svg><div class="ruta__relleno"><div><svg></svg></div></div>';
ruta.prepend(lineas);
const ventana = lineas.querySelector('.ruta__relleno');
const contenidoVentana = ventana.firstElementChild;

let puntos = [];       // altura de cada hito dentro de la línea
let altoRuta = 0;
let relleno = 0;       // hasta dónde ha llegado el color (nunca retrocede)

function dibujarVias() {
  const marco = ruta.getBoundingClientRect();
  altoRuta = marco.height;
  const pos = {};
  puntos = hitos.map((hito) => {
    const punto = hito.querySelector('.hito__punto');
    const x = punto.offsetLeft - lineas.offsetLeft; // left y top ya son el centro del punto
    const y = hito.offsetTop + punto.offsetTop;
    pos[hito.dataset.hito] = { x, y };
    return y;
  });

  const trabajo = pos.mediamarkt.x;
  const estudios = pos.cfgm.x;
  const final = pos.siguiente.x;
  const y = (nombre) => pos[nombre].y;
  const llegada = y('siguiente') - 14; // se para justo encima del último punto
  const giro = llegada - Math.min(110, (llegada - y('master')) * 0.6); // aquí empiezan a juntarse
  const medio = (giro + llegada) / 2;
  const union = (x) => `V ${giro} C ${x} ${medio}, ${final} ${medio}, ${final} ${llegada}`;

  // Las prácticas acabaron en julio de 2022, poco antes de empezar el CFGS (septiembre)
  const finPracticas = y('mediamarkt') + (y('cfgs') - y('mediamarkt')) * 0.6;

  // Estudios baja seguida. Trabajo lleva puntos en los periodos sin trabajar.
  const dibujo = `
    <path data-via="estudios" d="M ${estudios} ${y('cfgm')} ${union(estudios)}"/>
    <path data-via="trabajo" d="M ${trabajo} ${y('mediamarkt')} V ${finPracticas}"/>
    <path data-via="trabajo" class="pausa" d="M ${trabajo} ${finPracticas + 11} V ${y('dsv-ventas') - 14}"/>
    <path data-via="trabajo" d="M ${trabajo} ${y('dsv-ventas')} V ${y('erasmus')}"/>
    <path data-via="trabajo" class="pausa" d="M ${trabajo} ${y('erasmus') + 11} V ${y('dsv-licitaciones') - 14}"/>
    <path data-via="trabajo" d="M ${trabajo} ${y('dsv-licitaciones')} ${union(trabajo)}"/>`;
  lineas.querySelectorAll('svg').forEach((svg) => { svg.innerHTML = dibujo; });
  pintarRuta();
}

function pintarRuta() {
  if (conMovimiento) {
    const hasta = innerHeight * ALTURA_DE_RELLENO - ruta.getBoundingClientRect().top;
    relleno = Math.min(altoRuta, Math.max(relleno, hasta));
  } else {
    relleno = altoRuta; // sin animación: línea completa
  }
  // La ventana sube lo que falta y su contenido baja lo mismo: el dibujo no se mueve
  const falta = altoRuta - relleno;
  ventana.style.transform = `translateY(${-falta}px)`;
  contenidoVentana.style.transform = `translateY(${falta}px)`;
  hitos.forEach((hito, i) => { if (relleno >= puntos[i]) hito.classList.add('visto'); });
}

// Se redibuja si cambia el tamaño (girar el móvil, otro idioma, fuente cargada)
new ResizeObserver(dibujarVias).observe(ruta);

// ---------- Un único aviso de scroll, como mucho una vez por fotograma ----------
let pendiente = false;
function alMoverse() {
  if (pendiente) return;
  pendiente = true;
  requestAnimationFrame(() => {
    pendiente = false;
    pintarProgreso();
    if (relleno < altoRuta) pintarRuta();
  });
}
addEventListener('scroll', alMoverse, { passive: true });
addEventListener('resize', alMoverse);
pintarProgreso();

// ---------- 3. Proyectos, gráfico y cifras ----------
// Avisa una sola vez, cuando el elemento entra en pantalla
function alVer(elementos, margen, accion) {
  const vigila = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      vigila.unobserve(entrada.target);
      accion(entrada.target);
    });
  }, { rootMargin: `0px 0px -${margen}% 0px` });
  elementos.forEach((el) => vigila.observe(el));
}

// Cuenta de 0 al valor final en 0,9 s, sin que el texto de alrededor se mueva
function contar(elemento) {
  const final = elemento.textContent;
  const valor = Number(final.replace(/\D/g, ''));
  const miles = final.match(/\d(\D)\d{3}$/)?.[1] ?? ''; // "5.100" -> "."
  const escribir = (n) => { elemento.textContent = String(n).replace(/\B(?=(\d{3})+$)/g, miles); };

  elemento.style.cssText = `display:inline-block;text-align:right;width:${elemento.getBoundingClientRect().width}px`;
  const inicio = performance.now();
  (function paso(ahora) {
    const t = Math.min(1, Math.max(0, (ahora - inicio) / 900));
    if (t < 1) {
      escribir(Math.round(valor * (1 - (1 - t) ** 3)));
      requestAnimationFrame(paso);
    } else {
      elemento.textContent = final;
      elemento.style.cssText = '';
    }
  })(inicio);
}

// Separa las cifras de las negritas ("50 temas y 584 ejercicios") para poder contarlas
function contarCifras(parrafo) {
  parrafo.querySelectorAll('strong').forEach((negrita) => {
    const trozos = negrita.textContent.split(/(\d[\d.,]*)/).filter(Boolean).map((trozo) => {
      if (!/^\d/.test(trozo)) return trozo;
      const cifra = document.createElement('span');
      cifra.className = 'num';
      cifra.textContent = trozo;
      return cifra;
    });
    negrita.replaceChildren(...trozos);
  });
  parrafo.querySelectorAll('.num').forEach(contar);
}

if (conMovimiento) {
  alVer(document.querySelectorAll('.proyecto, .pasos'), 12, (el) => el.classList.add('visto'));
  alVer(document.querySelectorAll('.proyecto__clave'), 15, contarCifras);
  alVer(document.querySelectorAll('.grafico'), 25, (grafico) => {
    grafico.classList.add('visto');
    grafico.querySelectorAll('.num').forEach(contar);
  });
}
