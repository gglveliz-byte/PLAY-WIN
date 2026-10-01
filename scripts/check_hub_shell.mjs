/**
 * Comprueba que el Hub sirve el armazón nuevo y no la versión anterior.
 *
 * Uso: node scratch/check_hub_shell.mjs [puerto]
 */

const PUERTO = process.argv[2] || '3000';
const URL_HUB = 'http://localhost:' + PUERTO;

const MARCADORES = ['os-shell', 'os-topbar', 'os-rail', 'os-watermark', 'os-focus', 'PLAY WIN'];
const VIEJOS = ['hero-card', 'nav-pill-bar', 'brand-badge'];

try {
  const r = await fetch(URL_HUB, { signal: AbortSignal.timeout(20000) });
  const html = await r.text();
  console.log('  ' + URL_HUB + ' -> HTTP ' + r.status + ' · ' + html.length + ' bytes\n');

  console.log('  Marcadores del armazón nuevo:');
  let faltan = 0;
  for (const m of MARCADORES) {
    const ok = html.includes(m);
    if (!ok) faltan++;
    console.log('    ' + (ok ? 'OK  ' : 'FALTA') + ' ' + m);
  }

  console.log('\n  Marcadores de la versión anterior:');
  for (const v of VIEJOS) {
    console.log('    ' + (html.includes(v) ? 'sigue   ' : 'retirado') + ' ' + v);
  }

  const title = html.match(/<title>([^<]*)<\/title>/);
  console.log('\n  title: ' + (title ? title[1] : '(sin title)'));
  console.log('\n  ' + (faltan === 0
    ? 'EL HUB SIRVE EL ARMAZON NUEVO'
    : 'faltan ' + faltan + ' marcadores (¿es otro proyecto en ese puerto?)') + '\n');
} catch (e) {
  console.log('  ' + URL_HUB + ' no responde: ' + e.message + '\n');
}
