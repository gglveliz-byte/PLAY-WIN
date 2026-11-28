# 🔗 Matriz de Dependencias y Reutilización de Código

Este documento mapea el grafo de importaciones cruzadas entre paquetes y aplicaciones en Play Win, sirviendo como guía obligatoria para erradicar el "Código Isla" (Regla 4 de Gobernanza).

---

## 1. Grafo de Importaciones entre Paquetes y Apps

```mermaid
graph TD
    Games["🎮 Games (Iframe)\n(carreras, flapy, sky, space)"] -->|"postMessage & window.PlayWin"| SDK["🌉 packages/game-sdk\n(@playwin/bridge)"]
    SDK -->|"WebSockets (20Hz)"| Realtime["🛰️ apps/realtime-server\n(Fastify + WS)"]
    Hub["💻 apps/hub (Next.js)\n(Frontend + API Routes)"] -->|"iframe embed & ticket"| Games
    Hub -->|"Importación de Servicios"| DBDomain["💾 packages/database/src/services"]
    Hub -->|"Importación de Constantes"| Constants["📜 packages/database/src/constants.js"]
    Realtime -->|"Importación de Servicios"| DBDomain
    Realtime -->|"Importación de Constantes"| Constants
    DBDomain -->|"pg Pool & SQL Queries"| Neon["🐘 Neon Serverless PostgreSQL"]
```

---

## 2. Catálogo Oficial de Utilidades Compartidas (Busca antes de crear)

Antes de crear cualquier función utilitaria, todo agente **debe consultar esta tabla** e importar la existente:

| Necesidad Funcional | Módulo Oficial | Función / Exportación a Reutilizar |
| :--- | :--- | :--- |
| **Constantes del Negocio** | [`packages/database/src/constants.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/constants.js) | `LEDGER_TYPES`, `PRIZE_SPLIT`, `MMR_DELTAS`, `SEASON_POINTS`, `RANK_TIERS`, `GAMES`, `resolveRankTier` |
| **Pool de Base de Datos** | [`apps/hub/src/lib/db/index.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/lib/db/index.ts) | `getPool()`, `query(sql, params)`, `withTransaction(cb)` |
| **Autenticación y Cookies** | [`apps/hub/src/lib/auth.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/lib/auth.ts) | `verifyToken(token)`, `getAuthUser(req)`, `createSessionCookie(user)` |
| **Respuestas JSON de API** | [`apps/hub/src/lib/api-response.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/lib/api-response.ts) | `apiSuccess(data, status?)`, `apiError(message, status?)` |
| **Rate Limiting en Memoria** | [`apps/hub/src/lib/rate-limit.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/lib/rate-limit.ts) | `checkRateLimit(key, maxRequests, windowMs)` |
| **Operaciones con PayPal** | [`apps/hub/src/lib/paypal.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/lib/paypal.ts) | `createPayout(receiver, amount, currency)`, `verifyWebhookSignature(req)` |
| **Operaciones con Whop** | [`apps/hub/src/lib/whop.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/lib/whop.ts) | `createCheckoutSession(userId)`, `verifyWhopHmac(rawBody, signature)` |
| **Envío de Correos** | [`apps/hub/src/lib/email.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/lib/email.ts) | `sendVerificationEmail(to, token)`, `sendPasswordResetEmail(to, token)` |
| **Gestión de Usuarios** | [`packages/database/src/services/users.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/services/users.js) | `createUser`, `findUserByEmail`, `findUserById`, `setVerifiedStatus` |
| **Gestión de Pasaportes** | [`packages/database/src/services/passports.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/services/passports.js) | `ensureUserPassports`, `getUserPassports`, `recordMatchResult` |
| **Gestión de Ligas** | [`packages/database/src/services/leagues.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/services/leagues.js) | `assignUserToLeague`, `getLeagueStandings`, `getUserLeague` |
| **Doble Libro Contable** | [`packages/database/src/services/ledger.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/services/ledger.js) | `createLedgerEntry(userId, amount, type, provider, txId, meta)` |
| **Dynamic Pacing Engine** | [`packages/database/src/services/pacing.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/services/pacing.js) | `checkUserPacing(userId, gameId)`, `registerMatchPacing(userId, gameId, result)` |

---

## 3. Barreras Críticas de Importación (Prohibiciones Estrictas)

1. **🔴 Prohibido importar `@playwin/database` directo en componentes React de cliente (`'use client'`):**
   - El punto de entrada arrastra `pg`, que intenta requerir módulos de Node (`dns`, `net`, `tls`) y romperá el bundler de Next.js.
   - **Solución correcta:** En componentes de cliente, importar únicamente constantes puras:
     ```typescript
     import { LEDGER_TYPES, GAMES } from '@playwin/database/constants';
     ```
2. **🔴 Prohibido invocar queries SQL en componentes de UI:**
   - La UI solo consume `/api/*` mediante `fetch`.
3. **🔴 Prohibido reimplementar hashing de contraseñas:**
   - Todo hash debe usar `bcrypt` a través de `packages/database/src/services/users.js`.
