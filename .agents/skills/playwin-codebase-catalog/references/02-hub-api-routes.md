# 🛰️ Catálogo de Rutas API y Servicios Backend (`apps/hub/src/app/api`)

Este documento cataloga los 18 endpoints REST, controladores de webhooks, rutinas cron y utilidades de soporte de Next.js.

---

## 1. Mapa Completo de Endpoints REST (`apps/hub/src/app/api`)

| Ruta Endpoint | Verbo | Autenticación | Archivo Fuente | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `/api/auth/register` | `POST` | Pública | [`register/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/auth/register/route.ts) | Registra nuevo usuario, hashea contraseña con bcrypt, emite token de email e inicializa 4 pasaportes. |
| `/api/auth/login` | `POST` | Pública | [`login/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/auth/login/route.ts) | Valida credenciales, genera cookie JWT `playwin_session` firmada y retorna datos de usuario. |
| `/api/auth/me` | `GET` | Sesión JWT | [`me/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/auth/me/route.ts) | Retorna el perfil del usuario autenticado y sus 4 pasaportes de juego actualizados. |
| `/api/auth/forgot-password` | `POST` | Pública | [`forgot-password/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/auth/forgot-password/route.ts) | Genera token criptográfico temporal y envía enlace de recuperación por email (Google SMTP). |
| `/api/auth/reset-password` | `POST` | Pública | [`reset-password/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/auth/reset-password/route.ts) | Consume token de recuperación válido, actualiza el hash en DB e invalida el token. |
| `/api/auth/verify-email` | `POST` | Pública | [`verify-email/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/auth/verify-email/route.ts) | Valida el token de verificación recibido por email y marca `is_verified = TRUE`. |
| `/api/games/ticket` | `POST` | Sesión JWT | [`games/ticket/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/games/ticket/route.ts) | Emite un JWT efímero (`MatchTicket`, validez 5 min) para inyectar al juego en iframe. |
| `/api/games/lobby` | `GET` | Sesión JWT | [`games/lobby/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/games/lobby/route.ts) | Datos pre-partida: estado de liga de 10, MMR, fatiga diaria (Pacing Engine) y rivales. |
| `/api/leagues` | `GET` | Opcional | [`leagues/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/leagues/route.ts) | Retorna la micro-liga de 10 del usuario o la liga global para el juego solicitado. |
| `/api/matches/history` | `GET` | Sesión JWT | [`matches/history/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/matches/history/route.ts) | Historial paginado de partidas jugadas con detalle de rival, puntuaciones y puntos ganados. |
| `/api/payments/whop/checkout` | `POST` | Sesión JWT | [`payments/whop/checkout/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/payments/whop/checkout/route.ts) | Inicia sesión de pago de suscripción PRO ($10.84 USD) en la API de Whop. |
| `/api/payments/paypal/payout` | `POST` | Admin / Sys | [`payments/paypal/payout/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/payments/paypal/payout/route.ts) | Ejecución directa de dispersión de premios a cuentas PayPal vía API de Payouts. |
| `/api/wallet/transactions` | `GET` | Sesión JWT | [`wallet/transactions/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/wallet/transactions/route.ts) | Consulta los movimientos del libro contable inmutable (`wallet_ledger`) del usuario. |
| `/api/wallet/withdraw` | `POST` | Sesión JWT | [`wallet/withdraw/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/wallet/withdraw/route.ts) | Solicita retiro de saldo acumulado hacia cuenta de PayPal verificada. |
| `/api/webhooks/whop` | `POST` | HMAC Whop | [`webhooks/whop/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/webhooks/whop/route.ts) | Valida firma criptográfica webhook de Whop y activa suscripción PRO en la base de datos. |
| `/api/webhooks/paypal` | `POST` | Firma PayPal | [`webhooks/paypal/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/webhooks/paypal/route.ts) | Escucha eventos de pago y depósitos completados vía PayPal. |
| `/api/cron/settle-leagues` | `POST` | CRON_SECRET | [`cron/settle-leagues/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/cron/settle-leagues/route.ts) | Cierre semanal de ligas: congela tabla, reparte bolsa ($15/$7/$3), recalcula MMR y resetea SP. |
| `/api/admin/metrics` | `GET` | Admin Only | [`admin/metrics/route.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/api/admin/metrics/route.ts) | Estadísticas operativas, salud del ledger financiero, total de usuarios y partidas. |

---

## 2. Bibliotecas y Módulos de Soporte (`apps/hub/src/lib`)

```
apps/hub/src/lib/
├── config.ts         # Validación e inyección estricta de variables de entorno del servidor
├── auth.ts           # Métodos de extracción de sesión, firmas JWT y verificación de cookies
├── api-response.ts   # Formateador unificado de respuestas JSON estándar (success, error, status)
├── rate-limit.ts     # Limitador en memoria por IP y por usuario contra fuerza bruta y DDoS
├── email.ts          # Cliente Nodemailer para Google SMTP (verificación y recuperación)
├── paypal.ts         # SDK de integración con PayPal OAuth, Orders y Payouts API
├── whop.ts           # Cliente HTTP de Whop API v5 y validación de firma HMAC
└── db/               # Adaptadores a la base de datos PostgreSQL Neon
    ├── index.ts      # Pool pg con transacciones automáticas (withTransaction)
    ├── users.ts      # Consultas y mutaciones de usuarios
    ├── passports.ts  # Consultas de MMR y estadísticas
    ├── leagues.ts    # Consultas de ligas de 10 jugadores
    ├── matches.ts    # Inserción de resultados de partidas
    ├── ledger.ts     # Inserción de asientos contables inmutables
    └── settle.ts     # Lógica matemática de liquidación semanal de ligas
```

---

## 3. Protocolos de Seguridad y Anti-Manipulación en la Capa API

1. **Protección contra Inyección de Fondos:** Todos los depósitos y retiros son verificados obligatoriamente con el proveedor (`whop.ts` / `paypal.ts`). Nunca se acepta un saldo reportado por el cliente.
2. **Validación de Identidad en el Iframe (`games/ticket`):** El ticket de juego viaja como JWT firmado con `JWT_SECRET` y expira estrictamente a los 5 minutos.
3. **Control de Abuso por Rate-Limit:** Endpoints sensibles (`/api/auth/login`, `/api/auth/register`, `/api/wallet/withdraw`) están protegidos mediante [`rate-limit.ts`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/lib/rate-limit.ts).
