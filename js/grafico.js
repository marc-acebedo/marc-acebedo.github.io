/* Gráfico de ofertas: filtro por nivel (todas, prácticas, junior, mid/senior).

   Los datos salen del dashboard publicado (docs/data_en.json del pipeline):
   porcentaje de ofertas que piden cada herramienta. Si se actualiza el pipeline,
   hay que cambiarlos aquí, en el HTML y en los textos de i18n/ (la base de cada nivel). */

const PORCENTAJES = {
  todas:     { 'SQL': 46, 'Power BI': 44, 'Python': 40, 'Excel': 20 },
  practicas: { 'SQL': 29, 'Power BI': 47, 'Python': 29, 'Excel': 35 },
  junior:    { 'SQL': 49, 'Power BI': 40, 'Python': 40, 'Excel': 9 },
  senior:    { 'SQL': 75, 'Power BI': 50, 'Python': 62, 'Excel': 19 },
};

const filtroNivel = document.getElementById('filtro-nivel');
const baseGrafico = document.getElementById('base-grafico');

function pintarNivel(nivel) {
  document.querySelectorAll('#grafico [data-dato]').forEach((fila) => {
    const valor = PORCENTAJES[nivel][fila.dataset.dato];
    fila.style.setProperty('--v', valor);
    // Se cambia el elemento entero: si la cifra aún estaba contando, esa cuenta ya no se ve
    const cifra = document.createElement('span');
    cifra.className = 'num';
    cifra.textContent = valor;
    fila.querySelector('.num').replaceWith(cifra);
  });
  // Al cambiar la clave, la base también se traduce si después se cambia de idioma
  baseGrafico.dataset.i18n = `proyectos.ofertas.base.${nivel}`;
  baseGrafico.textContent = texto(baseGrafico.dataset.i18n);
}

filtroNivel.addEventListener('change', (evento) => pintarNivel(evento.target.value));

// El filtro aparece cuando ya están cargados los textos de cada nivel
textosListos.then(() => {
  if (!texto('proyectos.ofertas.base.todas')) return;
  filtroNivel.hidden = false;
  // Al recargar, algunos navegadores recuerdan la opción marcada
  const marcado = filtroNivel.querySelector('input:checked').value;
  if (marcado !== 'todas') pintarNivel(marcado);
});
