# 🛰️ Catálogo del Servidor de Tiempo Real 1v1 (`apps/realtime-server`)

Este documento detalla la arquitectura, módulos, protocolo de WebSockets y motor anti-trampas del servidor multijugador 1v1 en `apps/realtime-server/src`.

---

## 1. Arquitectura de Módulos (`apps/realtime-server/src`)

El servidor está construido sobre **Node.js nativo + Fastify + WebSockets (`ws`)**, optimizado para latencias inferiores a 50ms y ticks de sincronización a 20Hz.

```
apps/realtime-server/src/
├── server.js              # Arranque Fastify/WS, control de CORS, rate limits y endpoint de salud
├── load-env.js            # Carga segura y validación de variables de entorno (.env / .env.test)
├── rooms.js               # Gestor de salas activas, transiciones de estado y recolección de basura
├── room-factory.js        # Fábrica de salas 1v1 con generación de semilla determinista PRNG
├── room-status.js         # Utilidad de consulta del estado de partida y telemetría de jugadores
├── join-queue.js          # Cola de emparejamiento por MMR y disciplina con umbral de búsqueda
├── ghost-match.js         # Disparador de rivales simulados si el matchmaking supera 3.5 segundos
├── ghost-bot.js           # Emulador de rival fantasma con comportamiento orgánico y ticks de física
├── match-clock.js         # Reloj maestro de partida (90s) y loop de sincronización
├── tick-handler.js        # Despachador de telemetría a 20Hz entre competidores
├── stall-watch.js         # Vigilante de inactividad de paquetes y detección de congelamientos
├── anticheat.js           # Inspector heurístico de telemetría, límites de velocidad y saltos de score
├── match-end.js           # Resolución de ganador, acreditación de Season Points y persistencia SQL
├── match-reconnect.js     # Ventana de gracia de reconexión de 15 segundos ante microcortes
└── disconnect-handler.js  # Gestión de desconexiones definitivas y resolución por abandono
```

---

## 2. Protocolo de Comunicación WebSockets (Eventos Tipados)

Toda la comunicación ocurre en formato JSON estructurado con tipo de evento obligatorio:

### Eventos Cliente ➔ Servidor:
1. `AUTH`: `{ token: string }`  
   El cliente envía el `MatchTicket` firmado recibido desde Next.js para validar identidad y derechos de juego.
2. `JOIN_QUEUE`: `{ gameId: string, mmr: number }`  
   El jugador solicita emparejamiento para una disciplina específica con su índice de habilidad actual.
3. `PLAYER_TICK`: `{ roomId: string, x: number, y: number, score: number, speed: number, frame: number }`  
   Envío periódico de posición y estado de juego a 20Hz para retransmisión al rival y auditoría anti-cheat.
4. `PLAYER_ACTION`: `{ roomId: string, action: string, payload: any }`  
   Eventos discretos de juego (ej. salto, disparo, colisión, uso de turbo).
5. `MATCH_LEAVE`: `{ roomId: string }`  
   Abandono voluntario de la partida (se penaliza como derrota sin puntos).

### Eventos Servidor ➔ Cliente:
1. `AUTH_OK`: `{ playerId: string, username: string }` Confirmación de autenticación exitosa.
2. `QUEUE_WAITING`: `{ position: number, estimatedWaitMs: number }` Estado de espera en cola.
3. `MATCH_START`: `{ roomId: string, seed: number, opponent: { username: string, avatar: string, mmr: number } }`  
   Inicio del duelo: ambos clientes reciben la **misma semilla determinista (PRNG)** para que el entorno sea 100% idéntico.
4. `OPPONENT_TICK`: `{ x: number, y: number, score: number, isGhost: boolean }`  
   Posición y datos del rival para renderizar el fantasma translúcido en pantalla.
5. `MATCH_END`: `{ winnerId: string, finishReason: string, p1Score: number, p2Score: number, seasonPointsEarned: number }`  
   Fin oficial dictaminado por el servidor con asignación de puntos.

---

## 3. Motor Anti-Trampas (`anticheat.js`) y Zero Client Trust

El servidor opera bajo la doctrina **Zero Client Trust**:
- **Cero Confianza en Puntajes:** El cliente jamás reporta "he ganado". El servidor valida la curva de progresión física.
- **Detección de Speedhack:** Si la velocidad reportada en `PLAYER_TICK` excede el máximo físico del juego en más de un 15%, el jugador recibe advertencias y descalificación automática por trampa (`finishReason: 'CHEAT'`).
- **Detección de Teletransportación (Saltos Cuánticos):** Si la distancia entre dos ticks continuos excede el desplazamiento físico posible en 50ms, se invalida el frame.
- **Límite de Tiempo Máximo (90s):** Todo duelo termina forzosamente al alcanzar `MATCH_TIME_LIMIT_MS` (90.000 ms), evitando salas zombi.

---

## 4. Suites de Pruebas Unitarias e Integración (`test/`)

| Suite de Test | Comando de Ejecución | Qué Valida |
| :--- | :--- | :--- |
| [`duel_test.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/duel_test.js) | `npm run test:duel` | Flujo completo de conexión, emparejamiento, intercambio de ticks y fin de partida. |
| [`anticheat_test.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/anticheat_test.js) | `npm run test:anticheat` | Detección y bloqueo de inyecciones de velocidad anómala y scores imposibles. |
| [`cybersecurity_suite.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/cybersecurity_suite.js) | `npm run test:cyber` | Resistencia contra paquetes corruptos, desconexiones forzadas y ataques de repetición. |
| [`collusion_spec.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/collusion_spec.js) | `npm run test:collusion` | Detección de colusión entre cuentas compartiendo IP o emparejamientos sucesivos idénticos. |
| [`ghost-bot_spec.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/realtime-server/test/ghost-bot_spec.js) | `npm run test:ghost` | Generación y física determinista del rival fantasma simulado. |
