import { query, getPool } from '../packages/database/src/index.js';

async function run() {
  try {
    console.log('Aplicando migración daily_matches_count en game_passports...');
    await query('ALTER TABLE game_passports ADD COLUMN IF NOT EXISTS daily_matches_count INT DEFAULT 0;');
    console.log('✅ Migración aplicada exitosamente: columna daily_matches_count lista.');
  } catch (err) {
    console.error('❌ Error en migración:', err);
    process.exit(1);
  } finally {
    await getPool().end();
  }
}

run();
