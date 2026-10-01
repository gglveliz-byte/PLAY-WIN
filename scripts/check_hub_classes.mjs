/**
 * COMPROBACIÓN CRUZADA DE CLASES — Hub
 * ==============================================================================
 * Extrae todas las clases que usan los componentes del armazón y comprueba que
 * estén definidas en alguna hoja de estilos. Sin esto, un nombre mal escrito pasa
 * desapercibido: el elemento queda sin estilo y la pieza se ve rota, pero no hay
 * ningún error que lo delate.
 *
 * Uso: node scratch/check_hub_classes.mjs
 */
import fs from 'node:fs';
import path from 'node:path';

const COMPONENTES = [
  'apps/hub/src/app/page.tsx',
  'apps/hub/src/components/Navigation.tsx',
  'apps/hub/src/components/GameRail.tsx',
  'apps/hub/src/components/GameFocus.tsx',
];

const HOJAS = [
  'apps/hub/src/app/globals.css',
  'apps/hub/src/app/ui-kit.css',
  'apps/hub/src/app/os-rail.css',
  'apps/hub/src/app/os-focus.css',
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
const usadas = new Map();
for (const comp of COMPONENTES) {
  const src = fs.readFileSync(comp, 'utf8');
  const nombre = path.basename(comp);

  // className="a b c"  ·  className={`a ${x ? 'b' : 'c'}`}
  const literales = [...src.matchAll(/className=(?:"([^"]+)"|\{`([^`]+)`\})/g)];
  for (const [, simple, plantilla] of literales) {
    const texto = simple ?? plantilla ?? '';
    // Se quitan las interpolaciones ${...} y se miran los literales de dentro.
    const limpio = texto.replace(/\$\{[^}]*\}/g, ' ');
    const dentro = [...texto.matchAll(/'([^']+)'/g)].map((m) => m[1]).join(' ');
    for (const clase of `${limpio} ${dentro}`.split(/\s+/)) {
      if (!clase || clase.includes('$')) continue;
      if (!usadas.has(clase)) usadas.set(clase, []);
      usadas.get(clase).push(nombre);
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
