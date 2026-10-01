/**
 * COMPROBACIÓN DE ENCAJE — ¿cabe el panel en la ventana?
 *
 * Calcula, para varias alturas de pantalla reales, cuánto espacio le queda al
 * contenido después de la barra superior, el carril y los márgenes. Si el
 * resultado es menor que lo que la composición necesita, el contenido se recorta
 * (el armazón no desplaza), así que hay que avisar.
 *
 * Uso: node scratch/check_hub_fit.mjs
 */

/** Lee los valores del CSS para no duplicar aquí los números del diseño. */
import fs from 'node:fs';

const css = fs.readFileSync('apps/hub/src/app/globals.css', 'utf8');

/** Extrae un clamp(min, Xvh, max) y lo evalúa a una altura dada. */
function clampDe(nombre, alturaDisponible) {
  const m = css.match(new RegExp(`--${nombre}:\\s*clamp\\(([^)]+)\\)`));
  if (!m) return null;
  const [min, medio, max] = m[1].split(',').map((s) => s.trim());
  const vh = parseFloat(medio);
  const aPx = (v) => (v.endsWith('vh') ? (parseFloat(v) / 100) * alturaDisponible : parseFloat(v));
  return Math.min(Math.max(aPx(min), (vh / 100) * alturaDisponible), aPx(max));
}

/** Alto mínimo que necesita la composición del foco, ya recortada. */
const NECESARIO_CON_ARTE = 250;
const NECESARIO_SIN_ARTE = 175;

/** Alturas de ventana típicas de portátil y escritorio. */
const PANTALLAS = [
  { nombre: 'Portátil pequeño 1366x768', h: 768 },
  { nombre: 'Portátil 1440x900', h: 900 },
  { nombre: 'Escritorio 1920x1080', h: 1080 },
  { nombre: 'Portátil alto 1600x1200', h: 1200 },
];

console.log('\n═══ ¿CABE EL PANEL? ═══\n');
console.log('  (el armazón NO desplaza: si no cabe, se recorta)\n');

let problemas = 0;
for (const p of PANTALLAS) {
  const topbar = clampDe('topbar-h', p.h);
  const rail = clampDe('rail-h', p.h);
  const pad = clampDe('shell-pad', p.h);
  const gap = clampDe('shell-gap', p.h);

  const disponible = p.h - topbar - rail - pad * 2 - gap * 2;
  // Regla de las media queries del CSS: por debajo de 860px se retira el arte.
  const sinArte = p.h <= 860;
  const necesario = sinArte ? NECESARIO_SIN_ARTE : NECESARIO_CON_ARTE;
  const cabe = disponible >= necesario;

  console.log(`  ${p.nombre}`);
  console.log(`    barra ${topbar.toFixed(0)}px · carril ${rail.toFixed(0)}px · márgenes ${(pad * 2 + gap * 2).toFixed(0)}px`);
  console.log(`    queda para el contenido: ${disponible.toFixed(0)}px · necesita ~${necesario}px${sinArte ? ' (sin arte)' : ' (con arte)'}`);
  console.log(`    ${cabe ? '✅ cabe' : '❌ NO CABE'}\n`);
  if (!cabe) problemas++;
}

console.log(`  ${problemas === 0 ? '🎉 EL PANEL ENCAJA EN TODAS LAS PANTALLAS' : `❌ no encaja en ${problemas} pantalla(s)`}\n`);
process.exitCode = problemas === 0 ? 0 : 1;
