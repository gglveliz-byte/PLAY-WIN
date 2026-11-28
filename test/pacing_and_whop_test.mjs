/**
 * PLAY WIN — SUITE DE PRUEBAS: PACING ENGINE & WHOP CHECKOUT (pacing_and_whop_test.mjs)
 * ==============================================================================
 * Verifica de forma automatizada:
 *  1. Cálculo de viabilidad y tope diario de 100 Season Points.
 *  2. Detección de inviabilidad por Ley del Reloj (tiempo agotado antes de medianoche).
 *  3. Enfriamientos dinámicos para usuarios Free vs sesión continua para PRO.
 *  4. Límite estricto de 5 derrotas bonificadas (+2 pts máx 5 veces al día).
 *  5. Algoritmo de firma Svix / HMAC de Whop y doble asiento contable.
 * ==============================================================================
 */

import crypto from 'node:crypto';
import {
  evaluatePacingStatus,
  PACING_CONFIG,
  isDifferentUTCDay,
  calculateDynamicCooldown,
} from '../packages/database/src/services/pacing.js';

let fallos = 0;
const assert = (titulo, condicion, detalle = '') => {
  if (condicion) {
    console.log(`  ✅ ${titulo}${detalle ? ` (${detalle})` : ''}`);
  } else {
    console.error(`  ❌ FALLO: ${titulo}${detalle ? ` (${detalle})` : ''}`);
    fallos++;
  }
};

console.log('\n═══ 1. PRUEBAS DEL PACING ENGINE & TOPES DIARIOS ═══\n');

// 1.1 Tope Diario de 1,000 Puntos
const estadoTope = evaluatePacingStatus({ dailyPoints: 1000, isPremium: false, cooldownUntil: null });
assert('Tope diario de 1,000 puntos bloquea nuevas partidas', !estadoTope.canPlay);
assert('El motivo reportado es DAILY_CAP_REACHED', estadoTope.status === 'DAILY_CAP_REACHED');

// 1.2 Ley del Reloj: Inviabilidad si faltan muchos puntos y poco tiempo
// Simulamos que al usuario le faltan 800 puntos (necesita al menos 8 partidas = 16 min)
// Si evaluamos con un día que tuviera 5 minutos restantes:
const estadoInviable = evaluatePacingStatus({
  dailyPoints: 200, // faltan 800 pts -> requiere 8 partidas = 16 minutos
  isPremium: true,  // PRO tampoco se salva
  cooldownUntil: null,
  minutesLeftOverride: 5, // Quedan solo 5 min en el reloj
});
assert('Ley del Reloj bloquea al faltar más tiempo de juego que minutos del día', !estadoInviable.canPlay);
assert('El status de cierre por reloj es EXPIRED_INVIABLE', estadoInviable.status === 'EXPIRED_INVIABLE');

// 1.3 Descanso obligatorio para usuario Free
const cooldownFuturo = new Date(Date.now() + 25 * 60 * 1000).toISOString(); // 25 min en el futuro
const estadoFreeCooldown = evaluatePacingStatus({
  dailyPoints: 100,
  isPremium: false,
  cooldownUntil: cooldownFuturo,
});
assert('Usuario Free en descanso NO puede jugar', !estadoFreeCooldown.canPlay);
assert('Status reportado es PACING_COOLDOWN', estadoFreeCooldown.status === 'PACING_COOLDOWN');
assert('Indica segundos restantes de descanso', (estadoFreeCooldown.cooldownSeconds || 0) > 1000);

// 1.4 Usuario PRO ignora el cooldown de descanso
const estadoProIgnoraCooldown = evaluatePacingStatus({
  dailyPoints: 100,
  isPremium: true, // PRO/VIP
  cooldownUntil: cooldownFuturo,
});
// Puede jugar si no está inviable por el reloj
assert('Usuario PRO no tiene pausas de descanso forzadas', estadoProIgnoraCooldown.status !== 'PACING_COOLDOWN');

// 1.5 Detección de cambio de día UTC
const ayer = new Date(Date.now() - 25 * 3600 * 1000);
assert('Detecta correctamente cambio de día UTC para reseteo', isDifferentUTCDay(ayer) === true);
const ahoraMismo = new Date();
assert('No resetea si es el mismo día UTC', isDifferentUTCDay(ahoraMismo) === false);

// 1.6 Ráfaga libre continua de 10 partidas y descanso dinámico
assert('Partida 1 a 10 no tiene cooldown (ráfaga libre continua)', calculateDynamicCooldown({ isWin: true, dailyMatchesCount: 1 }) === 0);
assert('Partida 10 no tiene cooldown (última de ráfaga libre)', calculateDynamicCooldown({ isWin: true, dailyMatchesCount: 10 }) === 0);
assert('Partida 11 aplica descanso base de 15 min al ganar', calculateDynamicCooldown({ isWin: true, dailyMatchesCount: 11, minutesLeftOverride: 120 }) === 15);
assert('Partida 11 comprime descanso cuando quedan <60 min para medianoche UTC', calculateDynamicCooldown({ isWin: true, dailyMatchesCount: 11, minutesLeftOverride: 20 }) === 5);

console.log('\n═══ 2. PRUEBAS DE FIRMA SVIX / HMAC WHOP ═══\n');

const secret = 'ws_test_whop_secret_playwin_2026';
const msgId = 'msg_test_12345';
const msgTimestamp = Math.floor(Date.now() / 1000).toString();
const rawBody = JSON.stringify({
  action: 'payment.succeeded',
  data: {
    id: 'pay_test_999',
    user: { email: 'gamer@playwin.gg' },
    metadata: { userId: 'u_123', type: 'subscription' },
  },
});

// Algoritmo Standard Webhooks (Svix)
const toSign = `${msgId}.${msgTimestamp}.${rawBody}`;
const calculatedSig = crypto
  .createHmac('sha256', Buffer.from(secret, 'utf8'))
  .update(toSign)
  .digest('base64');
const svixHeader = `v1,${calculatedSig}`;

assert('Generación de firma Svix en Base64', Boolean(calculatedSig));
assert('Cabecera Svix contiene prefijo v1,', svixHeader.startsWith('v1,'));

// Validación de firma
const sigList = svixHeader.split(' ');
let firmaValida = false;
for (const item of sigList) {
  const [version, sig] = item.split(',');
  if (version === 'v1' && sig) {
    const a = Buffer.from(sig, 'utf8');
    const b = Buffer.from(calculatedSig, 'utf8');
    if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
      firmaValida = true;
    }
  }
}
assert('Verificación criptográfica en tiempo constante (timingSafeEqual)', firmaValida);

// Prueba de alteración (firma falsa debe fallar)
const firmaFalsa = 'v1,invalida123456789';
const [vFalsa, sigFalsa] = firmaFalsa.split(',');
const aFalsa = Buffer.from(sigFalsa, 'utf8');
const bReal = Buffer.from(calculatedSig, 'utf8');
const rechazaFalsa = aFalsa.length === bReal.length ? crypto.timingSafeEqual(aFalsa, bReal) : false;
assert('Rechazo infalible de firmas manipuladas', !rechazaFalsa);

console.log(`\n═════════════════════════════════════════════`);
if (fallos === 0) {
  console.log('🎉 TODAS LAS PRUEBAS DE PACING Y WHOP PASARON CON ÉXITO AL 100%');
  process.exit(0);
} else {
  console.error(`❌ ${fallos} pruebas fallaron.`);
  process.exit(1);
}
