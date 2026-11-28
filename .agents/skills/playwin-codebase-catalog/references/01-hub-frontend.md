# 🖥️ Catálogo de Frontend y UI (`apps/hub`)

Este documento detalla la totalidad de vistas, páginas, hojas de estilo CSS y componentes React del frontend de Play Win en `apps/hub`.

---

## 1. Estructura de Páginas y Enrutador (`apps/hub/src/app`)

| Archivo | Ruta Web | Tipo | Responsabilidad Principal |
| :--- | :--- | :--- | :--- |
| [`layout.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/layout.tsx) | `/` (Raíz) | Server Shell | Configura metadata SEO, fuentes tipográficas (Inter) y carga `globals.css` y `ui-kit.css`. |
| [`page.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/page.tsx) | `/` | Client View | Orquestador principal del Hub con pestañas (`games`, `leagues`, `passport`, `wallet`), sincronización URL/localStorage y modals. |
| [`admin/page.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/admin/page.tsx) | `/admin` | Client View | Dashboard de administración: métricas de usuarios, ingresos, balance contable en vivo vía `/api/admin/metrics`. |
| [`verificar-cuenta/page.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/verificar-cuenta/page.tsx) | `/verificar-cuenta` | Client View | Validación de token de activación de cuenta emitido tras registro en Neon PostgreSQL. |
| [`restablecer-password/page.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/restablecer-password/page.tsx) | `/restablecer-password` | Client View | Formulario de cambio de contraseña con validación de expiración de token temporal. |

---

## 2. Sistema de Estilos y Tokens (`Warm Editorial Tangerine`)

Toda la interfaz visual se rige por variables CSS puras declaradas en `globals.css` y hojas modulares `os-*.css`. Prohibido el uso de clases Tailwind o colores hexadecimales en línea.

### Hojas de Estilo Oficiales:
- [`globals.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/globals.css): Definición de tokens `--bg: #dcdcdb`, `--hero-bg-1: #edecea`, `--hero-bg-2: #c8c7c5`, `--card: #f2f1ee`, `--ink: #0c0c0e`, `--ink-soft: #2a2a2d`, `--mute: #8a8780`, `--line: #dad6ce`, `--orange: #d2691a`, `--orange-2: #bb570f`, `--pill-dark`, `--pill-light`.
- [`ui-kit.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/ui-kit.css): Botones tipo píldora 3D (`.btn-pill`), biseles interiores (`inset 0 1px 0 rgba(255,255,255,0.9)`), tarjetas Warm Card y tipografías.
- [`os-rail.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/os-rail.css): Riel de selección horizontal de juegos y tarjetas de disciplina con transiciones de escala.
- [`os-focus.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/os-focus.css): Panel central de enfoque de juego con botón principal de duelo y selector de rival.
- [`os-detail.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/os-detail.css): Paneles laterales con reglas del juego, tabla de premios y descripción de controles.
- [`os-views.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/os-views.css): Contenedores para transiciones de pantalla completa entre pestañas del Hub.
- [`os-passport.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/os-passport.css): Diseño de credencial digital del jugador, insignias de rango e historial de duelos.
- [`os-wallet.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/os-wallet.css): Billetera de premios, balance en USD, formulario de retiro y ledger contable.
- [`os-icons.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/os-icons.css): Glifos vectoriales monocromáticos y badges circulares.
- [`os-compat.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/os-compat.css): Ajustes de compatibilidad visual y fallbacks para navegadores móviles.

---

## 3. Catálogo de Componentes React (`apps/hub/src/components`)

```
apps/hub/src/components/
├── Navigation.tsx          # Barra superior flotante con píldoras de navegación
├── MobileTopBar.tsx        # Encabezado minimalista para viewport móvil
├── MobileBottomNav.tsx     # Barra de navegación fija inferior para teléfonos
├── GameRail.tsx            # Riel selector de los 4 juegos oficiales
├── GameFocus.tsx           # Vista previa de héroe del juego activo
├── GameDetailPanel.tsx     # Desglose de mecánicas y puntuación de la disciplina
├── GameLauncherModal.tsx   # Iframe seguro sandbox para cargar el videojuego
├── MobileGameView.tsx      # Adaptador de vista de juego a pantalla completa móvil
├── LeagueStandings.tsx     # Tabla de micro-liga de 10 jugadores con podio y cuenta regresiva
├── PassportView.tsx        # Pasaporte eSports, MMR por juego, estadísticas e historial
├── PassportModals.tsx      # Modales de ficha de rango por disciplina y filtros de duelos
├── WalletView.tsx          # Vista principal de saldo, recargas Whop y retiros PayPal
├── WalletDetails.tsx       # Desglose de asientos del libro contable (wallet_ledger)
├── AuthModal.tsx           # Ventana modal de Login, Registro y Recuperación
├── Icons.tsx               # Iconos estándar de la plataforma (copa, gamepad, usuario)
├── UiIcons.tsx             # Glifos decorativos y de interfaz de usuario
└── passport-types.ts       # Contratos TypeScript de estadísticas y rangos de usuario
```

### Especificación Detallada de Componentes Clave:

1. **[`GameLauncherModal.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/components/GameLauncherModal.tsx)**:
   - *Props:* `gameId: string`, `isOpen: boolean`, `onClose: () => void`, `user: any`.
   - *Operación:* Solicita un `matchTicket` efímero a `/api/games/ticket` y monta el `<iframe>` con `sandbox="allow-scripts allow-same-origin allow-pointer-lock"`. Ejecuta el handshake postMessage `PLAYWIN_READY` ➔ `PLAYWIN_INIT`.
2. **[`LeagueStandings.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/components/LeagueStandings.tsx)**:
   - *Props:* `selectedGameId: string`, `user: any`.
   - *Operación:* Consume `/api/leagues?gameId=...`, renderiza la micro-liga de 10 jugadores, resalta al usuario autenticado, muestra la bolsa de $25 USD repartida (1º: $15, 2º: $7, 3º: $3) y el reloj semanal hasta el domingo 23:59 UTC.
3. **[`PassportView.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/components/PassportView.tsx)**:
   - *Props:* `user: any`, `passports: any[]`, `onRefresh: () => void`.
   - *Operación:* Visualiza el pasaporte eSports multijuego, divisiones competitivas (`BRONZE` a `ELITE`), winrate, partidas totales, descansos dinámicos del Dynamic Pacing Engine y consulta `/api/matches/history`.
4. **[`WalletView.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/components/WalletView.tsx)**:
   - *Props:* `user: any`, `onRefresh: () => void`.
   - *Operación:* Muestra el balance disponible en USD, botón de suscripción PRO ($10.84 USD vía Whop Checkout), formulario de retiro a PayPal con validación y lista de transacciones auditables.
5. **[`AuthModal.tsx`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/components/AuthModal.tsx)**:
   - *Props:* `isOpen: boolean`, `onClose: () => void`, `onSuccess: (userData: any) => void`.
   - *Operación:* Modos LOGIN, REGISTER y FORGOT_PASSWORD con validación de contraseña mínima y comunicación con `/api/auth/*`.
