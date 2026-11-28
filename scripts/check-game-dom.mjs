/**
 * Comprueba que el HTML de un juego define todos los elementos que su motor
 * busca por id. Un id ausente no siempre rompe el juego, pero deja pantallas que
 * nunca aparecen o botones muertos — el fallo más difícil de diagnosticar.
 *
 * Uso: node scripts/check-game-dom.mjs [juego]
 */
import fs from 'node:fs';

const JUEGO = process.argv[2] || 'space';
const HUB = 'http://localhost:3000';

/**
 * Elementos que el motor busca pero que NO deben existir en partidas 1v1.
 * Se listan aquí para que la comprobación siga siendo estricta con el resto.
 */
const AUSENCIAS_INTENCIONADAS = {
  space: {
    pause_toggle: 'El SDK prohíbe la pausa local en partida (regla Zero Pause Trust)',
    btn_restart_pause: 'Con árbitro del servidor no reinicia nada: sería un botón muerto',
    btn_start: 'Gestionado por el SDK Play Win (pantalla de emparejamiento 1v1 y onMatchLive)',
    btn_restart: 'Gestionado por el SDK Play Win (pantalla final de revancha 1v1)',
    btn_menu: 'Gestionado por el SDK Play Win',
    btn_menu_pause: 'Gestionado por el SDK Play Win',
    btn_resume: 'El SDK prohíbe pausas locales en partida oficial 1v1',
    sound_toggle: 'El audio se gestiona a nivel de plataforma y SDK',
    screen_title: 'Sustituido por el lobby y cuenta atrás 3-2-1 del SDK Play Win',
    game_hud: 'Sustituido por el HUD unificado superior de Play Win (#pw-live-hud)',
    menu_best_val: 'Sustituido por la pantalla de lobby del SDK Play Win',
    screen_pause: 'El SDK prohíbe pausas locales en partida oficial 1v1',
    score: 'Puntuación emitida por telemetría WebSocket y renderizada en #pw-live-hud',
    best_score: 'Estadística manejada por el pasaporte eSports de la plataforma',
    speed_display: 'Métrica secundaria no requerida en el HUD principal de combate',
    speed_card: 'Métrica secundaria no requerida en el HUD principal de combate',
    combo_badge: 'Métrica secundaria no requerida en el HUD principal de combate',
    screen_gameover: 'Sustituido por la pantalla oficial de resultado 1v1 del SDK Play Win',
    final_score: 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    final_best: 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    final_wave: 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    final_speed: 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    final_combo: 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    new_record_badge: 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
  },
  carreras: {
    'go-distance': 'Sustituido por la pantalla de resultado 1v1 del SDK Play Win',
    'go-checkpoints': 'Sustituido por la pantalla de resultado 1v1 del SDK Play Win',
    'go-best': 'Sustituido por la pantalla de resultado 1v1 del SDK Play Win',
    'hud-time': 'El reloj de partida es arbitrado por el servidor de duelos 1v1',
    'hud-dist': 'La distancia es emitida por telemetría WebSocket y mostrada en #pw-live-hud',
    'hud-best': 'Estadística manejada por el pasaporte eSports de la plataforma',
    'btn-start': 'Gestionado por el SDK Play Win (pantalla de emparejamiento 1v1)',
    'btn-restart': 'Gestionado por el SDK Play Win (pantalla final de revancha 1v1)',
    'btn-menu': 'Gestionado por el SDK Play Win',
    'btn_sound': 'El audio se gestiona a nivel de plataforma y SDK',
  },
  'flapy-flapy': {
    'hud-score': 'Puntuación emitida por telemetría WebSocket y renderizada en #pw-live-hud',
    'hud-level': 'Nivel gestionado internamente con aviso banner de aceleración',
    'hud-best': 'Estadística manejada por el pasaporte eSports de la plataforma',
    'btn-sound': 'El audio se gestiona a nivel de plataforma y SDK',
    'screen-title': 'Sustituido por el lobby y cuenta atrás 3-2-1 del SDK Play Win',
    'screen-gameover': 'Sustituido por la pantalla oficial de resultado 1v1 del SDK Play Win',
    'btn-start': 'Gestionado por el SDK Play Win (pantalla de emparejamiento 1v1)',
    'btn-restart': 'Gestionado por el SDK Play Win (pantalla final de revancha 1v1)',
    'final-score': 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    'final-level': 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    'best-score': 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    'medal-icon': 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    'medal-name': 'Renderizado en la pantalla oficial de resultado 1v1 del SDK Play Win',
    'preview-bat': 'Sustituido por la pantalla de lobby del SDK Play Win',
  },
};

const RUTA_HTML = `apps/hub/public/games/${JUEGO}/index.html`;
const RUTA_MOTOR = `apps/hub/public/games/${JUEGO}/script.js`;
const intencionados = AUSENCIAS_INTENCIONADAS[JUEGO] || {};

console.log(`\n═══ ${JUEGO.toUpperCase()} ═══\n`);

const bytesDisco = fs.existsSync(RUTA_HTML) ? fs.statSync(RUTA_HTML).size : -1;
const htmlDisco = bytesDisco > 0 ? fs.readFileSync(RUTA_HTML, 'utf8') : '';
console.log(`  Archivo en disco   : ${bytesDisco} bytes`);

let htmlServido = '';
try {
  const r = await fetch(`${HUB}/games/${JUEGO}/index.html`, { signal: AbortSignal.timeout(8000) });
  htmlServido = await r.text();
  console.log(`  Servido por el Hub : HTTP ${r.status} · ${htmlServido.length} bytes`);
} catch (err) {
  console.log(`  Servido por el Hub : ❌ ${err.message}`);
}

const html = htmlServido.length > htmlDisco.length ? htmlServido : htmlDisco;
console.log(`  Analizando el de mayor tamaño (${htmlServido.length > htmlDisco.length ? 'SERVIDO' : 'DISCO'})`);

if (!fs.existsSync(RUTA_MOTOR)) {
  console.log(`\n  ❌ No existe el motor ${RUTA_MOTOR}`);
  process.exit(1);
}

const motor = fs.readFileSync(RUTA_MOTOR, 'utf8');
const idsMotor = [...new Set([...motor.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]))];
const idsHtml = [...new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]))];

const faltan = idsMotor.filter((id) => !idsHtml.includes(id));
const faltanReales = faltan.filter((id) => !intencionados[id]);
const omitidosAdrede = faltan.filter((id) => intencionados[id]);

console.log(`\n  El motor busca ${idsMotor.length} elementos · el HTML define ${idsHtml.length}`);
console.log(`  ${faltanReales.length === 0 ? '✅' : '❌'} Ausentes sin justificar: ${faltanReales.length}`);
for (const id of faltanReales) console.log(`      · ${id}`);

if (omitidosAdrede.length > 0) {
  console.log(`\n  Omitidos a propósito (${omitidosAdrede.length}):`);
  for (const id of omitidosAdrede) console.log(`      · ${id} — ${intencionados[id]}`);
}

const canvas = /<canvas/i.test(html);
console.log(`\n  <canvas>: ${canvas ? '✅ presente' : '❌ AUSENTE'}`);

console.log('  Pantallas de fin de partida:');
for (const id of ['screen_gameover', 'pw-screen-result']) {
  console.log(`    ${idsHtml.includes(id) ? '✅' : '— '} ${id}`);
}

const todoOk = faltanReales.length === 0 && canvas;
console.log(`\n  ${todoOk ? '✅ El HTML cubre el contrato del motor' : '❌ Faltan elementos'}\n`);
// Marcar el código sin forzar process.exit(): cerrar a lo bruto con descriptores
// abiertos provoca un fallo de libuv en Windows.
process.exitCode = todoOk ? 0 : 1;
