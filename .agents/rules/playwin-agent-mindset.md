# 🧭 Play Win — Protocolo de Inmersión y Mentalidad del Agente

> **Propósito:** Esta regla de workspace establece la mentalidad de ingeniería obligatoria para todo agente o asistente de IA que opere en el proyecto Play Win.

---

## 🛑 Protocolo de 5 Pasos Obligatorio Previo a Codificar

Antes de generar respuestas técnicas, proponer cambios o escribir código:

1. **Inmersión en el Catálogo Maestro:**  
   Consulta obligatoriamente [`.agents/skills/playwin-codebase-catalog/SKILL.md`](../skills/playwin-codebase-catalog/SKILL.md) y la referencia temática pertinente (`references/01` al `08`):
   - Frontend & UI: `references/01-hub-frontend.md`
   - APIs REST & Auth: `references/02-hub-api-routes.md`
   - Servidor WS 1v1 & Anti-Cheat: `references/03-realtime-server.md`
   - Base de Datos Neon & Servicios: `references/04-database-services.md`
   - SDK Bridge & Handshake: `references/05-game-sdk-bridge.md`
   - Videojuegos: `references/06-games-directory.md`
   - Scripts & Tests: `references/07-scripts-and-tests.md`
   - Grafo de Imports & Utilidades: `references/08-import-dependency-matrix.md`

2. **Reutilización Estricta (Cero Código Isla):**  
   Revisa siempre `references/08-import-dependency-matrix.md` para importar funciones existentes (auth, base de datos, constantes de dinero o estilos) antes de crear duplicados.

3. **Gobernanza de Tamaño (< 350 Líneas Estándar, Techo 800):**  
   Ningún módulo nuevo puede superar 350 líneas de código. Techo de 800 líneas reservado exclusivamente a orquestadores centrales y SDK. Si una vista se aproxima a 700 líneas, descompón sus modales en `<Vista>Modals.tsx`.

4. **Verificación Automatizada (`npm run check:catalog`):**  
   Al crear o renombrar cualquier archivo en `apps/` o `packages/`, regístralo de inmediato en la referencia correspondiente y verifica que `npm run check:catalog` pase con código 0.

5. **Compatibilidad Móvil, LAN y Cero HUDs Duplicados:**  
   Verifica que los juegos no tengan pantallas muertas ni marcadores duplicados sobre el HUD del SDK (`#pw-live-hud`), y que cualquier llamada de red o WebSocket resuelva adecuadamente en red local (LAN/móvil vía `allowedDevOrigins` y `hostname` dinámico).

