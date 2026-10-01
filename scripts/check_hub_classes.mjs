/**
 * COMPROBACIÓN CRUZADA DE CLASES — Hub
 * ==============================================================================
 * Extrae todas las clases que usan los componentes del armazón y comprueba que
 * estén definidas en alguna hoja de estilos. Sin esto, un nombre mal escrito pasa
 * desapercibido: el elemento queda sin estilo y la pieza se ve rota, pero no hay
 * ningún error que lo delate.
 *
 * Uso: node scripts/check_hub_classes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const COMPONENTES = [
  'apps/hub/src/app/page.tsx',
  'apps/hub/src/components/Navigation.tsx',
  'apps/hub/src/components/GameRail.tsx',
  'apps/hub/src/components/GameFocus.tsx',
  'apps/hub/src/components/GameDetailPanel.tsx',
  'apps/hub/src/components/WalletView.tsx',
  'apps/hub/src/components/PassportView.tsx',
  'apps/hub/src/components/LeagueStandings.tsx',
];

const HOJAS = [
  'apps/hub/src/app/globals.css',
  'apps/hub/src/app/ui-kit.css',
  'apps/hub/src/app/os-rail.css',
  'apps/hub/src/app/os-focus.css',
  'apps/hub/src/app/os-detail.css',
  'apps/hub/src/app/os-icons.css',
  'apps/hub/src/app/os-views.css',
  'apps/hub/src/app/os-compat.css',
];

// Clases que vienen de otros componentes (vistas de pestaña) o son dinámicas.
const EXTERNAS = new Set(['btn-pill-3d', 'btn-pill-primary', 'btn-pill-dark', 'btn-pill-light']);

let fallos = 0;

// ── 1. Clases definidas en el CSS ───────────────────────────────────────────
const definidas = new Set();
for (const hoja of HOJAS) {
  const css = fs.readFileSync(hoja, 'utf8');
  for (const m of css.matchAll(/\.([a-zA-Z][\w-]*)/g)) definidas.add(m[1]);
}
console.log(`\n  Clases definidas en el CSS: ${definidas.size}`);

// ── 2. Clases usadas en los componentes ─────────────────────────────────────
//
// Sólo se miran las cadenas que van DENTRO de un `className`. La versión anterior
// barría todo el archivo buscando comillas simples, así que confundía con clases
// cualquier valor de código (`tab === 'pc'`, `mode === 'WINS'`) y daba falsos
// positivos que había que revisar a mano cada vez.
const usadas = new Map();

/** ¿La cadena va detrás de una comparación? Entonces es un valor, no una clase. */
const esComparacion = (src, indice) => {
  const antes = src.slice(Math.max(0, indice - 14), indice).trimEnd();
  return /(===|!==|==|!=)$/.test(antes);
};

/** Añade las palabras de un texto como posibles clases. */
function anotar(texto, nombre) {
  for (const clase of texto.split(/\s+/)) {
    // Se descartan las interpolaciones y los operadores de plantilla.
    if (!clase || clase.includes('$') || clase.includes('}')) continue;
    if (!usadas.has(clase)) usadas.set(clase, []);
    usadas.get(clase).push(nombre);
  }
}

for (const comp of COMPONENTES) {
  const src = fs.readFileSync(comp, 'utf8');
  const nombre = path.basename(comp);

  // className="a b c"
  for (const m of src.matchAll(/className="([^"]*)"/g)) anotar(m[1], nombre);

  // Plantillas: className={`a ${cond ? 'b' : 'c'}`}
  for (const m of src.matchAll(/className=\{`([^`]*)`\}/g)) {
    const cuerpo = m[1];
    anotar(cuerpo.replace(/\$\{[^}]*\}/g, ' '), nombre);
    for (const lit of cuerpo.matchAll(/'([^']*)'/g)) {
      if (esComparacion(cuerpo, lit.index)) continue;
      anotar(lit[1], nombre);
    }
  }

  // Ternarios sueltos: className={cond ? 'a' : 'b'}
  for (const m of src.matchAll(/className=\{[^`][^}]*\?([^:}]*):([^}]*)\}/g)) {
    for (const rama of [m[1], m[2]]) {
      for (const lit of rama.matchAll(/'([^']*)'/g)) {
        if (esComparacion(rama, lit.index)) continue;
        anotar(lit[1], nombre);
      }
    }
  }
}

console.log(`  Clases usadas en los componentes: ${usadas.size}\n`);
console.log('  Comprobación:');
for (const [clase, donde] of [...usadas].sort()) {
  if (EXTERNAS.has(clase)) {
    console.log(`    externa  ${clase}  (la define el kit)`);
    continue;
  }
  const ok = definidas.has(clase);
  if (!ok) fallos++;
  console.log(`    ${ok ? 'OK     ' : 'FALTA  '} ${clase}  (${[...new Set(donde)].join(', ')})`);
}

// ── 3. Clases definidas que nadie usa (posible resto muerto) ────────────────
const sinUsar = [...definidas].filter((c) => !usadas.has(c) && (c.startsWith('os-') || c.startsWith('rail-')));
if (sinUsar.length) {
  console.log(`\n  Definidas y sin usar (revisar si sobran): ${sinUsar.join(', ')}`);
}

console.log(`\n  ${fallos === 0 ? 'TODAS LAS CLASES EXISTEN' : fallos + ' clase(s) sin definir'}\n`);
process.exitCode = fallos === 0 ? 0 : 1;
