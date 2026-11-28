/**
 * PLAY WIN — MIGRACIÓN: PACING ENGINE & TOPES DIARIOS (migrate-pacing-engine.mjs)
 * ==============================================================================
 * Agrega las columnas necesarias en `game_passports` para soportar:
 *  - `daily_points`: acumulado diario (tope de 100).
 *  - `daily_losses_count`: derrotas del día (tope de 5 bonificadas).
 *  - `daily_reset_at`: control de reseteo a las 00:00:00 UTC.
 *  - `cooldown_until`: temporizador de descanso dinámico para usuarios Free.
 *
 * Idempotente: seguro de ejecutar múltiples veces.
 * ==============================================================================
 */

import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('Falta DATABASE_URL. Carga el entorno con --env-file=.env.test');
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  connectionTimeoutMillis: 10000,
});

const client = await pool.connect();
try {
  console.log('🔧 [Migración] Pacing Engine y Topes Diarios en Neon PostgreSQL...\n');

  console.log('1️⃣  Agregando columnas de control diario a game_passports...');
  await client.query(`
    ALTER TABLE game_passports ADD COLUMN IF NOT EXISTS daily_points INT DEFAULT 0;
    ALTER TABLE game_passports ADD COLUMN IF NOT EXISTS daily_losses_count INT DEFAULT 0;
    ALTER TABLE game_passports ADD COLUMN IF NOT EXISTS daily_reset_at TIMESTAMPTZ DEFAULT NOW();
    ALTER TABLE game_passports ADD COLUMN IF NOT EXISTS cooldown_until TIMESTAMPTZ DEFAULT NOW();
  `);
  console.log('   ✅ Columnas creadas / verificadas con éxito.');

  console.log('2️⃣  Verificando estructura de game_passports...');
  const res = await client.query(`
    SELECT column_name, data_type 
    FROM information_schema.columns 
    WHERE table_name = 'game_passports' 
      AND column_name IN ('daily_points', 'daily_losses_count', 'daily_reset_at', 'cooldown_until');
  `);
  console.log('   Columnas detectadas en Neon:');
  res.rows.forEach((r) => console.log(`   - ${r.column_name} (${r.data_type})`));

  console.log('\n🎉 [MIGRACIÓN EXITOSA] Pacing Engine listo en la Base de Datos.');
} catch (err) {
  console.error('❌ Error ejecutando migración:', err);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
