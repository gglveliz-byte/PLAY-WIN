/**
 * PLAY WIN — MOTOR DE RITMO DINÁMICO Y VIABILIDAD (pacing.js)
 * ==============================================================================
 * Calcula la viabilidad diaria, topes de puntos y descansos dinámicos para
 * garantizar equidad deportiva, erradicar el suicidio deliberado y aplicar
 * la Ley del Reloj a usuarios Free y PRO/VIP.
 * ==============================================================================
 */

import { SEASON_POINTS } from '../constants.js';

export const PACING_CONFIG = Object.freeze({
  DAILY_CAP: SEASON_POINTS.DAILY_CAP, // 1000
  MAX_DAILY_LOSSES: SEASON_POINTS.MAX_DAILY_LOSSES_BONUS, // 5
  MATCH_CYCLE_MINUTES: 2, // 90s partida activa + pantallas
  FREE_BURST_MATCHES: SEASON_POINTS.FREE_BURST_MATCHES || 10,
  FREE_PAUSE_WIN_MIN: SEASON_POINTS.BASE_COOLDOWN_WIN_MINUTES || 15,
  FREE_PAUSE_LOSS_MIN: SEASON_POINTS.BASE_COOLDOWN_LOSS_MINUTES || 5,
});

/**
 * Devuelve los minutos restantes hasta las 23:59:59 UTC de hoy.
 */
export function getMinutesUntilEndOfDayUTC() {
  const now = new Date();
  const endOfDay = new Date(Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate(),
    23, 59, 59, 999
  ));
  return Math.max(0, Math.floor((endOfDay.getTime() - now.getTime()) / 60000));
}

/**
 * Comprueba si una fecha corresponde a un día UTC anterior al actual.
 */
export function isDifferentUTCDay(date) {
  if (!date) return true;
  const d = new Date(date);
  const now = new Date();
  return (
    d.getUTCFullYear() !== now.getUTCFullYear() ||
    d.getUTCMonth() !== now.getUTCMonth() ||
    d.getUTCDate() !== now.getUTCDate()
  );
}

/**
 * Calcula los minutos de enfriamiento dinámicos para una partida.
 *
 * Reglas de Diversión y Juego Justo:
 * 1. RÁFAGA LIBRE: Las primeras 10 partidas del día tienen 0 cooldown (juego fluido continuo).
 * 2. DESCANSO BASE: A partir de la partida 11, aplica una pausa base (15 min victoria, 5 min derrota).
 * 3. COMPRESIÓN POR RELOJ: Si faltan menos de 60 minutos para las 23:59:59 UTC, el cooldown
 *    se comprime dinámicamente para que el jugador no quede bloqueado y complete su jornada diaria.
 *
 * @param {object} params
 * @param {boolean} params.isWin
 * @param {number} params.dailyMatchesCount Total de partidas jugadas hoy (incluyendo la actual)
 * @param {number|null} [params.minutesLeftOverride] Minutos hasta fin de día para pruebas
 * @returns {number} Minutos de descanso
 */
export function calculateDynamicCooldown({ isWin, dailyMatchesCount = 0, minutesLeftOverride = null }) {
  if (dailyMatchesCount <= PACING_CONFIG.FREE_BURST_MATCHES) {
    return 0; // Ráfaga libre continua de 10 partidas garantizada
  }

  const baseMinutes = isWin ? PACING_CONFIG.FREE_PAUSE_WIN_MIN : PACING_CONFIG.FREE_PAUSE_LOSS_MIN;
  const minutesLeft = typeof minutesLeftOverride === 'number' ? minutesLeftOverride : getMinutesUntilEndOfDayUTC();

  // Si queda menos de 1 hora para el cierre UTC, comprimir el enfriamiento proporcionalmente
  if (minutesLeft < 60) {
    if (isWin) {
      return Math.max(2, Math.floor(minutesLeft / 4));
    }
    return Math.max(1, Math.floor(minutesLeft / 12));
  }

  return baseMinutes;
}

/**
 * Evalúa el estado de viabilidad de la jornada del jugador.
 *
 * @param {object} params
 * @param {number} params.dailyPoints Puntos acumulados hoy (0..1000)
 * @param {boolean} params.isPremium Si es PRO/VIP
 * @param {Date|string|null} params.cooldownUntil Fin de la pausa (Free)
 * @param {number|null} [params.minutesLeftOverride] Override opcional de minutos para pruebas
 * @returns {{ canPlay: boolean, status: string, reason?: string, minutesLeft?: number, cooldownSeconds?: number }}
 */
export function evaluatePacingStatus({ dailyPoints = 0, isPremium = false, cooldownUntil = null, minutesLeftOverride = null }) {
  const pointsNeeded = Math.max(0, PACING_CONFIG.DAILY_CAP - dailyPoints);

  // 1. Ya alcanzó el tope de 1,000 puntos diarios
  if (pointsNeeded <= 0) {
    return {
      canPlay: false,
      status: 'DAILY_CAP_REACHED',
      reason: '¡Has completado el tope de 1,000 Season Points de hoy! Vuelve mañana a las 00:00 UTC.',
    };
  }

  // 2. Si es Free, comprobar si está en descanso obligatorio
  if (!isPremium && cooldownUntil) {
    const cdTime = new Date(cooldownUntil).getTime();
    const nowTime = Date.now();
    if (cdTime > nowTime) {
      const remainingSec = Math.ceil((cdTime - nowTime) / 1000);
      return {
        canPlay: false,
        status: 'PACING_COOLDOWN',
        reason: `Descanso de entrenamiento activo. Podrás jugar en ${Math.ceil(remainingSec / 60)} min.`,
        cooldownSeconds: remainingSec,
      };
    }
  }

  // 3. Ley del Reloj: Minutos mínimos requeridos para ganar los puntos faltantes
  const matchesNeeded = Math.ceil(pointsNeeded / SEASON_POINTS.WIN);
  const minMinutesNeeded = matchesNeeded * PACING_CONFIG.MATCH_CYCLE_MINUTES;
  const minutesLeftToday = typeof minutesLeftOverride === 'number' ? minutesLeftOverride : getMinutesUntilEndOfDayUTC();

  // Si queda menos tiempo que el mínimo físico necesario (aplica a PRO y Free)
  if (minutesLeftToday < minMinutesNeeded) {
    return {
      canPlay: false,
      status: 'EXPIRED_INVIABLE',
      reason: `Jornada diaria cerrada: Faltan ${pointsNeeded} pts (${minMinutesNeeded} min de juego mínimo), pero solo quedan ${minutesLeftToday} min antes de medianoche UTC.`,
      minutesLeft: minutesLeftToday,
    };
  }

  return { canPlay: true, status: 'ACTIVE' };
}
