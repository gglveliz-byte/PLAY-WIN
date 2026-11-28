# 💾 Catálogo de Base de Datos y Servicios (`packages/database`)

Este documento detalla el esquema relacional de Neon PostgreSQL, las constantes de negocio unificadas y los servicios backend de persistencia.

---

## 1. Esquema Relacional de Producción (`schema.sql`)

La persistencia de Play Win reside en PostgreSQL (Neon Serverless). Cero mocks en producción:

| Tabla | Clave Primaria | Claves Foráneas | Responsabilidad |
| :--- | :--- | :--- | :--- |
| `users` | `id` (UUID) | — | Cuentas de usuario, credenciales hasheadas con bcrypt, saldo en USD, estado de verificación y rol admin. |
| `game_passports` | `id` (UUID) | `user_id` ➔ `users.id` | Pasaporte eSports por videojuego: rango (`BRONZE` a `ELITE`), Skill Rating (MMR), Season Points y fatiga diaria. |
| `league_groups` | `id` (UUID) | — | Micro-ligas cerradas de 10 jugadores. Bolsa fija de $25 USD, ventana semanal (Lunes 00:00 - Domingo 23:59 UTC). |
| `league_members` | `(league_id, user_id)` | `league_id`, `user_id` | Miembros asignados a cada liga de 10, puntos acumulados y posición actual (1º a 10º). |
| `match_records` | `id` (UUID) | `player1_id`, `player2_id`, `winner_id` | Registro inmutable de duelos 1v1: semilla PRNG, puntajes, duración y razón de finalización (`WIN`, `DRAW`, `CHEAT`, `FORFEIT`). |
| `wallet_ledger` | `id` (UUID) | `user_id` ➔ `users.id` | Doble libro contable inmutable para todo movimiento financiero (depósitos Whop/PayPal, retiros y premios). |

---

## 2. Única Fuente de Verdad de Constantes (`constants.js`)

Todas las reglas numéricas del negocio se concentran en [`constants.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/constants.js) para evitar discrepancias:

- **Bolsa de Premios de Liga:** Bolsa de `$25.00 USD`. Reparto: `1º: $15.00`, `2º: $7.00`, `3º: $3.00`.
- **Membresía Play Win PRO:** `$10.00 USD` neto + `$0.84 USD` tarifa bancaria Whop = `$10.84 USD` total.
- **Ajustes Semanales de MMR (`MMR_DELTAS`):**
  - TOP 1: `+60`
  - TOP 2: `+35`
  - TOP 3: `+20`
  - TOP 4 a 7 (MID): `0`
  - TOP 8 a 9 (LOW): `-25`
  - TOP 10 (LAST): `-50`
- **Dynamic Pacing Engine (`SEASON_POINTS`):**
  - Victoria: `+10 SP`
  - Empate / Victoria Compartida: `+10 SP`
  - Derrota con esfuerzo (>= 20s de partida continua): `+2 SP` (máximo 5 veces por día)
  - Derrota instantánea o abandono: `0 SP`
  - Límite diario: `100 SP` · Límite semanal: `700 SP`
- **Divisiones Competitivas (`RANK_TIERS`):**
  - `ELITE`: >= 2400 MMR
  - `DIAMOND`: >= 2100 MMR
  - `PLATINUM`: >= 1850 MMR
  - `GOLD`: >= 1600 MMR
  - `SILVER`: >= 1400 MMR
  - `BRONZE`: 0 - 1399 MMR (MMR inicial: 1200)

---

## 3. Catálogo de Servicios de Base de Datos (`packages/database/src/services`)

```
packages/database/src/services/
├── users.js       # Registro de usuarios, hash de contraseñas, login, verificación de email y recuperación
├── passports.js   # Creación automática de los 4 pasaportes, consulta de MMR, estadísticas y descansos dinámicos
├── leagues.js     # Creación automática de grupos de 10 jugadores, asignación por MMR y rankings
├── matches.js     # Inserción de resultados de partidas con verificación de transacciones
├── ledger.js      # Inserción de asientos contables inmutables y actualización atómica de wallet_balance
└── pacing.js      # Verificación de descansos obligatorios, conteo de derrotas de consuelo y caps diarios
```

### Funciones Principales por Servicio:

1. **`users.js`**:
   - `createUser({ username, email, passwordHash, avatarUrl })`: Crea usuario e inicializa sus pasaportes.
   - `findUserByEmail(email)` / `findUserById(id)`: Consultas de perfil.
   - `setVerifiedStatus(userId, isVerified)`: Actualiza estado tras validar token de email.
   - `setResetToken(email, token, expiresAt)`: Guarda token de recuperación con vencimiento.
2. **`passports.js`**:
   - `ensureUserPassports(userId)`: Garantiza que el usuario tenga un pasaporte para cada uno de los 4 juegos (`carreras`, `flapy-flapy`, `space`, `sky`).
   - `getUserPassports(userId)`: Obtiene los 4 pasaportes con rangos resueltos dinámicamente.
   - `recordMatchResult(userId, gameId, result, score, pointsEarned)`: Actualiza partidas, victorias, derrotas y puntos de temporada.
3. **`leagues.js`**:
   - `assignUserToLeague(userId, gameId, rankTier)`: Busca una liga abierta con < 10 miembros; si no existe, crea una nueva automáticamente.
4. **`ledger.js`**:
   - `createLedgerEntry({ userId, amount, currency, type, provider, providerTxId, metadata })`: Asiento de doble partida que altera el saldo de `users.wallet_balance` dentro de una transacción segura.
5. **`pacing.js`**:
   - `checkUserPacing(userId, gameId)`: Valida si el usuario está en cooldown por fatiga de derrotas o si alcanzó el límite de puntos diario (100 SP).

### 4. Punto de Entrada y Scripts de Migración (`packages/database/src`)

- [`index.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/index.js): Punto de entrada principal del paquete `@playwin/database`. Inicializa el pool de PostgreSQL y re-exporta todos los servicios.
- [`migrate.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/migrate.js): Ejecutor básico de inicialización del esquema `schema.sql`.
- [`migrate-league-integrity.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/migrate-league-integrity.mjs): Migración de integridad que garantiza restricciones únicas y estados de cierre de ligas.
- [`migrate-pacing-engine.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/migrate-pacing-engine.mjs): Migración que añade las columnas `daily_points`, `daily_losses_count` y `cooldown_until`.
- [`migrate-rank-tier-trigger.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/migrate-rank-tier-trigger.mjs): Script de migración que instala triggers para sincronizar automáticamente el rango competitivo ante variaciones de MMR.

