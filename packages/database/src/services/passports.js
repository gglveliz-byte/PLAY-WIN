import { query } from '../index.js';
import { isDifferentUTCDay, calculateDynamicCooldown } from './pacing.js';
import { SEASON_POINTS } from '../constants.js';

/**
 * Servicio de producción para el Pasaporte Competitivo eSports
 */
export const passportService = {
  /**
   * Obtiene o inicializa el pasaporte de un jugador para un juego específico
   */
  async getOrCreatePassport(userId, gameId) {
    const findText = `
      SELECT id, user_id, game_id, rank_tier, skill_rating, season_points,
             daily_points, daily_losses_count, daily_matches_count, daily_reset_at, cooldown_until,
             total_matches, wins, losses, best_score, updated_at
      FROM game_passports
      WHERE user_id = $1 AND game_id = $2;
    `;
    const existing = await query(findText, [userId, gameId]);
    if (existing.rows.length > 0) {
      const row = existing.rows[0];
      // Si ya pasó al siguiente día UTC, normalizar contadores diarios a 0
      if (isDifferentUTCDay(row.daily_reset_at)) {
        row.daily_points = 0;
        row.daily_losses_count = 0;
        row.daily_matches_count = 0;
      }
      return row;
    }

    const insertText = `
      INSERT INTO game_passports (
        user_id, game_id, rank_tier, skill_rating, season_points,
        daily_points, daily_losses_count, daily_matches_count, daily_reset_at, cooldown_until,
        total_matches, wins, losses, best_score
      )
      VALUES ($1, $2, 'BRONZE', 1200, 0, 0, 0, 0, NOW(), NULL, 0, 0, 0, 0)
      ON CONFLICT (user_id, game_id) DO UPDATE
      SET updated_at = NOW()
      RETURNING id, user_id, game_id, rank_tier, skill_rating, season_points,
                daily_points, daily_losses_count, daily_matches_count, daily_reset_at, cooldown_until,
                total_matches, wins, losses, best_score;
    `;
    const inserted = await query(insertText, [userId, gameId]);
    return inserted.rows[0];
  },

  /**
   * Obtiene todos los pasaportes de un jugador (multijuego)
   */
  async getUserPassports(userId) {
    const text = `
      SELECT id, game_id, rank_tier, skill_rating, season_points,
             daily_points, daily_losses_count, daily_matches_count, daily_reset_at, cooldown_until,
             total_matches, wins, losses, best_score, updated_at
      FROM game_passports
      WHERE user_id = $1
      ORDER BY season_points DESC;
    `;
    const res = await query(text, [userId]);
    return res.rows.map((row) => {
      if (isDifferentUTCDay(row.daily_reset_at)) {
        row.daily_points = 0;
        row.daily_losses_count = 0;
        row.daily_matches_count = 0;
      }
      return row;
    });
  },

  /**
   * Obtiene el ranking global de un juego
   */
  async getGameLeaderboard(gameId, limit = 50) {
    const text = `
      SELECT p.id, p.user_id, u.username, u.avatar_url, p.rank_tier, p.skill_rating, p.season_points, p.wins, p.losses, p.best_score
      FROM game_passports p
      JOIN users u ON u.id = p.user_id
      WHERE p.game_id = $1
      ORDER BY p.season_points DESC, p.wins DESC
      LIMIT $2;
    `;
    const res = await query(text, [gameId, limit]);
    return res.rows;
  },

  /**
   * Actualiza estadísticas competitivas aplicando el Dynamic Pacing Engine.
   * Rige el tope de 1,000 pts diarios, ráfaga continua de 10 duelos sin pausa y descansos dinámicos.
   */
  async updatePassportStats(client, userId, gameId, { isWin, pointsDelta, score = 0 }) {
    const winIncrement = isWin ? 1 : 0;
    const lossIncrement = isWin ? 0 : 1;
    const ratingDelta = isWin ? 25 : -15;

    // 1. Obtener estado actual del pasaporte y membresía del usuario
    const userRow = await client.query('SELECT has_premium FROM users WHERE id = $1;', [userId]);
    const isPremium = userRow.rows[0]?.has_premium === true;

    const passRow = await client.query(
      `SELECT id, daily_points, daily_losses_count, daily_matches_count, daily_reset_at, season_points 
       FROM game_passports 
       WHERE user_id = $1 AND game_id = $2 
       FOR UPDATE;`,
      [userId, gameId]
    );

    let dailyPoints = passRow.rows[0]?.daily_points || 0;
    let dailyLosses = passRow.rows[0]?.daily_losses_count || 0;
    let dailyMatches = passRow.rows[0]?.daily_matches_count || 0;
    const lastReset = passRow.rows[0]?.daily_reset_at;

    // 2. Reseteo diario a las 00:00:00 UTC si cambió el día
    const isNewDay = isDifferentUTCDay(lastReset);

    if (isNewDay) {
      dailyPoints = 0;
      dailyLosses = 0;
      dailyMatches = 0;
    }

    // Registrar partida de la jornada de hoy
    dailyMatches += 1;

    // 3. Regla de esfuerzo en derrotas: máx 5 derrotas bonificadas por día (hasta 100 SP de consuelo)
    let rawDelta = pointsDelta;
    if (!isWin) {
      if (dailyLosses >= SEASON_POINTS.MAX_DAILY_LOSSES_BONUS) {
        rawDelta = 0; // Agotado el cupo de consuelo diario
      } else {
        dailyLosses += 1;
      }
    }

    // 4. Tope Diario Estricto: Máximo 1,000 Season Points / día
    const espacioDisponible = Math.max(0, SEASON_POINTS.DAILY_CAP - dailyPoints);
    const efectivoDelta = Math.min(rawDelta, espacioDisponible);
    const nuevoDailyPoints = dailyPoints + efectivoDelta;

    // 5. Descansos Dinámicos (Solo Free; PRO = 0 cooldown)
    let cooldownMinutes = 0;
    if (!isPremium) {
      cooldownMinutes = calculateDynamicCooldown({
        isWin,
        dailyMatchesCount: dailyMatches,
      });
    }

    const text = `
      INSERT INTO game_passports (
        user_id, game_id, rank_tier, skill_rating, season_points,
        daily_points, daily_losses_count, daily_matches_count, daily_reset_at, cooldown_until,
        total_matches, wins, losses, best_score
      )
      VALUES (
        $1, $2, 'BRONZE', GREATEST(800, 1200 + $3), GREATEST(0, $4),
        $4, $5, $12, NOW(), NOW() + ($6 || ' minutes')::interval,
        1, $7, $8, $9
      )
      ON CONFLICT (user_id, game_id) DO UPDATE
      SET 
        skill_rating = GREATEST(800, game_passports.skill_rating + $3),
        season_points = GREATEST(0, game_passports.season_points + $4),
        daily_points = $10,
        daily_losses_count = $5,
        daily_matches_count = $12,
        daily_reset_at = CASE WHEN $11 THEN NOW() ELSE game_passports.daily_reset_at END,
        cooldown_until = NOW() + ($6 || ' minutes')::interval,
        total_matches = game_passports.total_matches + 1,
        wins = game_passports.wins + $7,
        losses = game_passports.losses + $8,
        best_score = GREATEST(game_passports.best_score, $9),
        updated_at = NOW()
      RETURNING id, user_id, game_id, rank_tier, skill_rating, season_points, 
                daily_points, daily_losses_count, daily_matches_count, cooldown_until, total_matches, wins, losses, best_score;
    `;

    const res = await client.query(text, [
      userId,
      gameId,
      ratingDelta,
      efectivoDelta,
      dailyLosses,
      cooldownMinutes,
      winIncrement,
      lossIncrement,
      score,
      nuevoDailyPoints,
      isNewDay,
      dailyMatches,
    ]);

    const result = res.rows[0];
    result.pointsAwarded = efectivoDelta;
    return result;
  }
};
