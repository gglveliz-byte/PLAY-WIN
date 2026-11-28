# 🧪 Catálogo de Scripts de Verificación y Suites de Prueba

Este documento cataloga las 12 suites de prueba y los 28 scripts de diagnóstico, simulación y verificación técnica alojados en `scripts/` y `test/`.

---

## 1. Suites de Prueba Oficiales (`package.json`)

| Comando | Archivo Ejecutado | Objetivo de la Prueba |
| :--- | :--- | :--- |
| `npm run test:governance` | [`test/code_protection_governance_test.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/test/code_protection_governance_test.mjs) | Comprueba que ningún archivo supere 350 líneas (800 para orquestadores) y valida tokens CSS. |
| `npm run test:db` | [`packages/database/test/services_test.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/test/services_test.js) | Valida conexión real con Neon PostgreSQL, creación de usuarios, pasaportes y asientos del ledger. |
| `npm run test:duel` | [`apps/realtime-server/test/duel_test.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/duel_test.js) | Simula dos clientes WebSockets compitiendo en tiempo real con intercambio de ticks a 20Hz. |
| `npm run test:anticheat` | [`apps/realtime-server/test/anticheat_test.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/anticheat_test.js) | Verifica la descalificación inmediata ante inyección de speedhack y saltos cuánticos. |
| `npm run test:cyber` | [`apps/realtime-server/test/cybersecurity_suite.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/cybersecurity_suite.js) | Prueba de resistencia contra paquetes malformados y payloads no autorizados. |
| `npm run test:collusion` | [`apps/realtime-server/test/collusion_spec.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/collusion_spec.js) | Bloqueo de colusión entre cuentas emparejadas sucesivamente con la misma IP. |
| `npm run test:leagues` | [`packages/database/test/league_integrity_spec.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/database/test/league_integrity_spec.js) | Valida que los grupos nunca admitan más de 10 miembros y que el podio compute $15/$7/$3. |
| `npm run test:treasury` | [`apps/hub/test/treasury_and_settle_test.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/test/treasury_and_settle_test.mjs) | Prueba de balance atómico en retiros PayPal y liquidación de ligas de fin de semana. |
| `npm run test:e2e` | [`apps/hub/test/e2e_flow_test.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/test/e2e_flow_test.mjs) | Flujo completo: registro ➔ obtención de ticket ➔ partida ➔ acreditación de Season Points. |
| `npm run test:email` | [`apps/hub/test/email_and_recovery_test.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/test/email_and_recovery_test.mjs) | Generación y envío seguro de correos de verificación y restablecimiento de contraseña. |
| `npm run test:history` | [`apps/hub/test/match_history_test.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/test/match_history_test.mjs) | Auditoría de paginación e integridad de datos en el historial de duelos del pasaporte. |
| `npm run test:pacing` | [`test/pacing_and_whop_test.mjs`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/test/pacing_and_whop_test.mjs) | Valida descansos dinámicos por rachas de derrotas y límites diarios de 100 SP. |

---

## 2. Catálogo de Scripts Operativos y de Auditoría (`scripts/`)

```
scripts/
├── audit_full_integration.mjs   # Auditoría de extremo a extremo de bases de datos, APIs y WebSockets
├── analisis-flujo.mjs           # Inspección de trazas y tiempos de respuesta en matchmaking
├── check-game-dom.mjs           # Verificación del árbol DOM y canvas dentro del iframe del juego
├── check-live-match.mjs         # Monitoreo en vivo de una partida en curso en el servidor WS
├── check-sdk-fixes.mjs          # Comprobación de integridad de los métodos del objeto PlayWin
├── check-sdk-served.mjs         # Valida que apps/hub sirva el SDK sin diferencias respecto a packages/
├── check-sky-modules.mjs        # Inspección sintáctica de los 6 submódulos de Sky Runner 3D
├── check-sky-served.mjs         # Verifica la entrega HTTP de assets de Sky Runner
├── check_hub_classes.mjs        # Auditoría de clases CSS para evitar reglas huérfanas
├── check_hub_fit.mjs            # Prueba de ajuste y responsive design en resoluciones móviles
├── check_hub_render.mjs         # Renderizado headless del Hub para detectar errores de hidratación
├── check_hub_shell.mjs          # Comprobación del marco superior y navegación flotante
├── dev-watch.mjs                # Orquestador local con autorecarga para Next.js y el servidor WS
├── probe-duel-flow.mjs          # Sonda de estrés que lanza 10 duelos concurrentes
├── simulate-sdk-client.mjs      # Cliente de prueba sin interfaz que simula un jugador humano jugando
├── test-doble-caida.mjs         # Comprueba la resolución cuando ambos jugadores caen al mismo tiempo
├── test-empate-puntuacion.mjs   # Valida la asignación de 10 SP a ambos jugadores ante empate exacto
├── test-empate-real.mjs         # Prueba de muerte súbita y empates por límite de 90s
├── test-flujo-completo.mjs      # Secuencia automatizada desde lobby hasta pantalla de resultado
├── test-sdk-retoken.mjs         # Verifica el refresco de token tras partidas consecutivas
├── test-sky-determinism.mjs     # Valida que dos semillas idénticas produzcan el mismo escenario en Sky
├── test-sky-ghost-overlap.mjs   # Verifica la transparencia y colisión del fantasma del rival
├── test-sky-physics.mjs         # Comprobación de constantes gravitacionales y saltos
├── test-sky-race-logic.mjs      # Prueba de condiciones de victoria por distancia y supervivencia
├── test-sky-render.mjs          # Valida el bucle requestAnimationFrame y dibujado de baldosas
├── test-sky-shadow.mjs          # Comprueba el renderizado de sombras proyectadas bajo el avatar
├── test-sky-win-condition.mjs   # Prueba exhaustiva de todas las combinaciones de victoria/derrota
└── watch-match-progress.mjs     # Monitor en consola del reloj de 90 segundos y ticks
```

---

## 3. Protocolo de Ejecución de Verificaciones

Antes de declarar un hito completado o modificar lógica sensible, los agentes deben ejecutar:
```powershell
npm run test:governance
npm run test:anticheat
npm run test:db
```
Esto garantiza que las 5 reglas de gobernanza de código se mantengan intactas.
