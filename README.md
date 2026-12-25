# marc-acebedo.github.io

My personal website: who I am, my experience and my data projects, in Spanish, Catalan and English.

**Live:** https://marc-acebedo.github.io/ · [English](https://marc-acebedo.github.io/en/) · [Catalan](https://marc-acebedo.github.io/ca/)

## How it works

Plain HTML, CSS and JavaScript, with no framework, no build step, no cookies and no third-party requests.

| File | Purpose |
| --- | --- |
| `index.html` | The whole page, with the Spanish text already in place |
| `css/estilos.css` | Styles; colours and sizes are variables at the top |
| `i18n/*.json` | All the text, one file per language |
| `en/`, `ca/` | Short links with their own social preview; they redirect to the page in that language |
| `js/idiomas.js` | Loads the text of the chosen language |
| `js/scroll.js` | Timeline drawn on scroll, reading progress and entrance animations |
| `js/grafico.js` | Seniority filter of the job postings chart |
| `js/interfaz.js` | Mobile menu, 30-second summary, enlarged screenshot and copy-email button |

Animations are switched off for visitors who prefer reduced motion.

## Running it locally

The text files are loaded with `fetch`, so it needs a small local server:

```
python -m http.server 8000
```

Then open http://localhost:8000.

## Credits

Built with Claude Code: I decide the content and the design and review the work. Typeface: Overpass, under the SIL Open Font License (`fonts/OFL.txt`).
