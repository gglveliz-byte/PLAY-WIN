---
name: playwin-codebase-catalog
description: Catálogo maestro, mapa arquitectónico e índice exhaustivo de cada archivo, componente, ruta API, servicio de base de datos, motor de juegos y matriz de imports del repositorio Play Win.
---

# 🗺️ Catálogo Arquitectónico Maestro (`playwin-codebase-catalog`)

> **Propósito Fundamental:**  
> Servir como el **radar absoluto y punto de partida obligatorio** para cualquier agente de IA o desarrollador que trabaje en el repositorio Play Win.  
> Proporciona la visión completa de cada uno de los 326 archivos del proyecto para **erradicar alucinaciones, evitar la duplicación de código ("código isla"), proteger las rutas de importación y asegurar el cumplimiento de las 5 reglas de gobernanza**.

---

## 🧭 1. Índice de Referencias Especializadas

Para no sobrecargar la ventana de contexto de los modelos y cumplir con la **Regla 1 de Gobernanza (< 350 líneas)**, la documentación exhaustiva se organiza en 8 documentos especializados en el directorio `references/`:

| Referencia | Área Cubierta | Archivos Clave Documentados |
| :--- | :--- | :--- |
| **[01-hub-frontend.md](references/01-hub-frontend.md)** | Frontend Next.js & UI | `page.tsx`, `layout.tsx`, `admin/`, 16 componentes React y 10 hojas de estilo `os-*.css`. |
| **[02-hub-api-routes.md](references/02-hub-api-routes.md)** | Endpoints REST & Auth | 18 rutas API (`/api/auth/*`, `/api/games/*`, `/api/payments/*`, `/api/wallet/*`, webhooks y cron). |
| **[03-realtime-server.md](references/03-realtime-server.md)** | Servidor 1v1 Fastify & WS | 15 módulos (`server.js`, `rooms.js`, `anticheat.js`, `ghost-bot.js`, etc.), ticks a 20Hz y protocolo WS. |
| **[04-database-services.md](references/04-database-services.md)** | Persistencia Neon PostgreSQL | 6 tablas SQL (`users`, `game_passports`, `league_groups`, `wallet_ledger`), `constants.js` y 6 servicios. |
| **[05-game-sdk-bridge.md](references/05-game-sdk-bridge.md)** | SDK Universal de Juegos | Núcleo `@playwin/bridge`, handshake `postMessage`, IIFE, ciclo de 4 pantallas y HUD unificado. |
| **[06-games-directory.md](references/06-games-directory.md)** | Los 4 Videojuegos Oficiales | `carreras` (Speed Horizon), `flapy-flapy`, `sky` (Sky Runner 3D modular), `space` (Fuerza Espacial). |
| **[07-scripts-and-tests.md](references/07-scripts-and-tests.md)** | Suites de Test & Diagnóstico | 12 suites en `package.json` y 28 scripts de simulación y verificación en `scripts/`. |
| **[08-import-dependency-matrix.md](references/08-import-dependency-matrix.md)** | Grafo de Imports & Utilidades | Catálogo de funciones a reutilizar, barreras de importación y prevención de código duplicado. |

---

## 🚦 2. Protocolo de Consulta para Agentes de IA

Antes de escribir una sola línea de código en Play Win, el agente **debe ejecutar estos 3 pasos**:

```mermaid
flowchart TD
    A["1. Identificar Requerimiento\n(ej. crear endpoint, modificar UI)"] --> B["2. Consultar Matriz de Imports\n(references/08-import-dependency-matrix.md)"]
    B --> C["3. Consultar la Referencia de Capa Específica\n(references/01..07)"]
    C --> D["4. Escribir Código Conectado\n(< 350 líneas, cero código isla)"]
```

### Guía de Decisión Rápida:
- **¿Vas a crear o modificar una vista o botón?** ➔ Lee [`references/01-hub-frontend.md`](references/01-hub-frontend.md) y usa exclusivamente tokens de [`globals.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/src/app/globals.css).
- **¿Vas a añadir una ruta de backend o procesar datos?** ➔ Lee [`references/02-hub-api-routes.md`](references/02-hub-api-routes.md) y [`references/04-database-services.md`](references/04-database-services.md).
- **¿Vas a tocar emparejamiento, latencia o anti-trampas?** ➔ Lee [`references/03-realtime-server.md`](references/03-realtime-server.md).
- **¿Vas a conectar o adaptar un videojuego?** ➔ Lee [`references/05-game-sdk-bridge.md`](references/05-game-sdk-bridge.md) y [`references/06-games-directory.md`](references/06-games-directory.md).
- **¿Necesitas una constante (bolsa, MMR, puntos)?** ➔ Importa directamente de [`packages/database/src/constants.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/src/constants.js). ¡Nunca la escribas a mano!

---

## 🔒 3. Reglas de Mantenimiento del Catálogo

1. **Sincronización Obligatoria:** Si creas, renombras o eliminas cualquier archivo en `apps/` o `packages/`, debes actualizar la referencia correspondiente en este directorio.
2. **Verificación Automatizada:** Ejecuta `npm run check:catalog` para validar que todos los archivos del repositorio estén indexados y que no existan archivos huérfanos.
3. **Respeto al Límite de Tamaño:** Ningún archivo de este catálogo puede superar las 350 líneas de código o documentación.
