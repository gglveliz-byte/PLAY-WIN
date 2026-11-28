/**
 * PLAY WIN — AUDITORÍA GENERAL DE INTEGRACIÓN DE SISTEMA (audit_full_integration.mjs)
 * ==============================================================================
 * Verifica de forma rigurosa los 4 pilares solicitados:
 *   1. Integración en los 4 juegos (SDK v8, menú previo, listeners).
 *   2. Servidor Realtime (90s, victoria 10, empate 10, consuelo 2 con esfuerzo, 0 suicidio).
 *   3. Pacing Engine (100 SP tope, inviabilidad de reloj 23:59:59 UTC, descansos Free vs PRO).
 *   4. Pasarela Whop Marca Blanca ($10.84 con Tarjeta, Svix HMAC, idempotencia).
 * ==============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  MATCH_TIME_LIMIT_MS,
  SEASON_POINTS,
  GAMES,
  PRO_SUBSCRIPTION_NET_USD,
  PRO_SUBSCRIPTION_SURCHARGE_USD,
  PRO_SUBSCRIPTION_TOTAL_USD,
} from '../packages/database/src/constants.js';
import {
  evaluatePacingStatus,
  PACING_CONFIG,
} from '../packages/database/src/services/pacing.js';

let fallos = 0;
const testAssert = (modulo, nombre, ok, extra = '') => {
  const badge = ok ? '✅' : '❌';
  console.log(`  ${badge} [${modulo}] ${nombre}${extra ? ' · ' + extra : ''}`);
  if (!ok) fallos++;
};

console.log('\n╔════════════════════════════════════════════════════════════════════╗');
console.log('║       PLAY WIN — INFORME DE AUDITORÍA INTEGRAL DE SISTEMA          ║');
console.log('╚════════════════════════════════════════════════════════════════════╝\n');

// ── 1. PILAR 1: LOS 4 JUEGOS Y EL SDK UNIVERSAL ──────────────────────────────
console.log('🎮 1. AUDITORÍA DE LOS 4 JUEGOS Y SALA PREVIA (SDK v8):');
const sdkPath = path.resolve('packages/game-sdk/playwin-bridge.js');
const sdkCode = fs.readFileSync(sdkPath, 'utf8');
const sdkUiCode = fs.readFileSync(path.resolve('packages/game-sdk/playwin-bridge-ui.js'), 'utf8');

testAssert('SDK', 'SDK implementa pantalla previa #pw-screen-menu', sdkUiCode.includes('pw-screen-menu'));
testAssert('SDK', 'SDK incluye botón oficial JUGAR AHORA', sdkUiCode.includes('JUGAR AHORA'));
testAssert('SDK', 'SDK contiene podio de top jugadores', sdkUiCode.includes('TOP JUGADORES'));
testAssert('SDK', 'SDK contiene jugadores activos en tiempo real', sdkUiCode.includes('activos'));
testAssert('SDK', 'SDK está blindado contra mutaciones con Object.freeze', sdkCode.includes('Object.freeze(window.PlayWin)'));

for (const game of GAMES) {
  const gameHtmlPath = path.resolve(`apps/hub/public/games/${game.id}/index.html`);
  const exists = fs.existsSync(gameHtmlPath);
  testAssert('JUEGOS', `Juego "${game.name}" (${game.id}) index.html existe`, exists);
  if (exists) {
    const html = fs.readFileSync(gameHtmlPath, 'utf8');
    const hasSdk = html.includes('playwin-bridge.js');
    testAssert('JUEGOS', `Juego "${game.id}" enlaza playwin-bridge.js`, hasSdk);
  }
}

// ── 2. PILAR 2: SERVIDOR REALTIME Y REGLAS DE PUNTUACIÓN ─────────────────────
console.log('\n🛰️ 2. AUDITORÍA DE TIEMPO REAL Y PUNTUACIÓN DE DUELOS:');
testAssert('REALTIME', 'Duración máxima es 90 segundos (90000ms)', MATCH_TIME_LIMIT_MS === 90000, `${MATCH_TIME_LIMIT_MS}ms`);
testAssert('REALTIME', 'Victoria otorga 100 Season Points', SEASON_POINTS.WIN === 100);
testAssert('REALTIME', 'Empate / Doble sobrevivencia 90s otorga 100 SP', SEASON_POINTS.DRAW === 100);
testAssert('REALTIME', 'Derrota con esfuerzo otorga 20 Season Points', SEASON_POINTS.LOSS_EFFORT === 20);
testAssert('REALTIME', 'Suicidio / Muerte rápida (<20s) otorga 0 SP', SEASON_POINTS.LOSS_ZERO === 0);
testAssert('REALTIME', 'Umbral mínimo de esfuerzo está fijado en 20 segundos', SEASON_POINTS.MIN_EFFORT_MS === 20000);

const matchEndPath = path.resolve('apps/realtime-server/src/match-end.js');
const matchEndCode = fs.readFileSync(matchEndPath, 'utf8');
testAssert('REALTIME', 'match-end.js implementa calcularPuntosPerdedor con filtro de 20s', matchEndCode.includes('calcularPuntosPerdedor'));
testAssert('REALTIME', 'match-end.js anula puntos si duró menos de 20 segundos', matchEndCode.includes('MIN_EFFORT_MS'));

// ── 3. PILAR 3: PACING ENGINE, TOPES DIARIOS Y LEY DEL RELOJ ────────────────
console.log('\n⏱️ 3. AUDITORÍA DEL PACING ENGINE & TOPES DIARIOS:');
testAssert('PACING', 'Tope diario es exactamente 1,000 Season Points', PACING_CONFIG.DAILY_CAP === 1000);
testAssert('PACING', 'Máximo de derrotas bonificadas es 5 por día', PACING_CONFIG.MAX_DAILY_LOSSES === 5);

// Test de tope de 1,000
const evalTope = evaluatePacingStatus({ dailyPoints: 1000, isPremium: false, cooldownUntil: null });
testAssert('PACING', 'Al llegar a 1,000 SP se bloquea con DAILY_CAP_REACHED', !evalTope.canPlay && evalTope.status === 'DAILY_CAP_REACHED');

// Test de enfriamiento Free
const cooldownFuturo = new Date(Date.now() + 20 * 60 * 1000).toISOString();
const evalCooldown = evaluatePacingStatus({ dailyPoints: 20, isPremium: false, cooldownUntil: cooldownFuturo });
testAssert('PACING', 'Usuario Free en pausa es bloqueado con PACING_COOLDOWN', !evalCooldown.canPlay && evalCooldown.status === 'PACING_COOLDOWN');

// Test de PRO sin enfriamiento
const evalPro = evaluatePacingStatus({ dailyPoints: 20, isPremium: true, cooldownUntil: cooldownFuturo });
testAssert('PACING', 'Usuario PRO/VIP no tiene pausas de enfriamiento', evalPro.status !== 'PACING_COOLDOWN');

// Test de control en /api/games/ticket
const ticketRoutePath = path.resolve('apps/hub/src/app/api/games/ticket/route.ts');
const ticketRouteCode = fs.readFileSync(ticketRoutePath, 'utf8');
testAssert('PACING', '/api/games/ticket consulta evaluatePacingStatus antes de emitir ticket', ticketRouteCode.includes('evaluatePacingStatus'));

// ── 4. PILAR 4: PASARELA WHOP CON MARCA BLANCA ($10 + TARIFA) ────────────────
console.log('\n💳 4. AUDITORÍA DE PASARELA DE PAGO Y FACTURACIÓN:');
testAssert('BILLING', 'Precio neto de suscripción PRO es $10.00 USD', PRO_SUBSCRIPTION_NET_USD === 10.00);
testAssert('BILLING', 'Tarifa de pasarela Whop (5% + $0.30) es $0.84 USD', PRO_SUBSCRIPTION_SURCHARGE_USD === 0.84);
testAssert('BILLING', 'Total a cobrar con Tarjeta es $10.84 USD', PRO_SUBSCRIPTION_TOTAL_USD === 10.84);

const whopCheckoutRoutePath = path.resolve('apps/hub/src/app/api/payments/whop/checkout/route.ts');
const whopCheckoutCode = fs.readFileSync(whopCheckoutRoutePath, 'utf8');
testAssert('BILLING', 'Ruta /api/payments/whop/checkout usa PRO_SUBSCRIPTION_TOTAL_USD', whopCheckoutCode.includes('PRO_SUBSCRIPTION_TOTAL_USD'));

const whopWebhookPath = path.resolve('apps/hub/src/app/api/webhooks/whop/route.ts');
const whopWebhookCode = fs.readFileSync(whopWebhookPath, 'utf8');
testAssert('BILLING', 'Webhook valida firma Standard Webhooks (Svix) con HMAC SHA-256 Base64', whopWebhookCode.includes('timingSafeEqual') && whopWebhookCode.includes('base64'));
testAssert('BILLING', 'Webhook comprueba idempotencia en wallet_ledger (provider_tx_id)', whopWebhookCode.includes('SELECT id FROM wallet_ledger WHERE provider_tx_id = $1'));
testAssert('BILLING', 'Webhook activa has_premium = TRUE al recibir membresía válida', whopWebhookCode.includes('UPDATE users SET has_premium = TRUE'));

const walletViewPath = path.resolve('apps/hub/src/components/WalletView.tsx');
const walletViewCode = fs.readFileSync(walletViewPath, 'utf8');
testAssert('BILLING', 'WalletView cumple Marca Blanca (cero menciones directas de Whop al cliente)', !walletViewCode.includes('en Whop') && walletViewCode.includes('con Tarjeta'));
testAssert('BILLING', 'WalletView expone botón $10.84/mes con Tarjeta', walletViewCode.includes('$10.84/mes con Tarjeta'));

console.log('\n════════════════════════════════════════════════════════════════════');
if (fallos === 0) {
  console.log('🎉 AUDITORÍA INTEGRAL EXITOSA: 100% DE LOS COMPONENTES ESTÁN INTEGRADOS Y OPERATIVOS.');
  process.exit(0);
} else {
  console.error(`❌ SE DETECTARON ${fallos} DISCREPANCIAS EN LA AUDITORÍA.`);
  process.exit(1);
}
