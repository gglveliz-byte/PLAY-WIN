# 🌉 Catálogo del SDK Universal de Juegos (`@playwin/bridge`)

Este documento especifica la arquitectura del SDK universal inyectable en todos los videojuegos de Play Win (`packages/game-sdk` y `apps/hub/public/game-sdk`).

---

## 1. Módulos del SDK (`packages/game-sdk`)

```
packages/game-sdk/
├── playwin-bridge.js             # Núcleo del SDK: bus de eventos, API pública sellada y handshake
├── playwin-bridge-connection.js  # Administrador de WebSockets con el servidor de tiempo real 1v1
├── playwin-bridge-status.js      # Máquina de estados finitos de la sesión competitiva
├── playwin-bridge-ui.js          # Inyector del HUD visual de partida, versus, resultados y cuenta atrás
├── playwin-bridge.css            # Estilos de autor para overlays, badges de rival y HUD
└── test_sdk.html                 # Arnés HTML de pruebas para aislamiento en navegador

> **Sincronización:** El comando `npm run sync:sdk` (ejecuta `scratch/sync_sdk_scripts.mjs`) sincroniza automáticamente los archivos de `packages/game-sdk/` hacia `apps/hub/public/game-sdk/` para que Next.js los sirva estáticamente a los iframes de los juegos. [`test_sdk.html`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/packages/game-sdk/test_sdk.html) permite probar la API de forma local.

---

## 2. Protocolo de Handshake y Seguridad

Los juegos corren aislados dentro de un `<iframe>` seguro en `apps/hub/src/components/GameLauncherModal.tsx`.

```mermaid
sequenceDiagram
    autonumber
    participant Hub as 💻 Hub de Play Win (Next.js)
    participant Iframe as 🎮 Iframe del Juego
    participant SDK as 🌉 PlayWin Bridge SDK
    participant WS as 🛰️ Realtime Server

    Iframe->>SDK: Carga playwin-bridge.js
    SDK->>Hub: window.parent.postMessage('PLAYWIN_READY', '*')
    Hub->>SDK: window.postMessage('PLAYWIN_INIT', { token, playerId, username, avatar, mmr })
    SDK->>WS: Conectar WebSocket con token efímero
    WS-->>SDK: MATCH_START { roomId, seed, opponent }
    SDK->>Iframe: Dispara evento 'match:start' con semilla PRNG
```

### Blindaje contra Manipulaciones (Tamper Protection):
1. **API Congelada:** `window.PlayWin` se expone sellado mediante `Object.freeze()`. Ningún script inyectado desde la consola del navegador puede redefinir sus métodos.
2. **Inmutabilidad de Lectores:** Los métodos `PlayWin.getPlayer()` y `PlayWin.getOpponentState()` devuelven copias superficiales (`{ ...state }`) para evitar mutación directa del estado interno del SDK.
3. **Aislamiento IIFE:** Todas las variables de socket, tokens y salas se alojan dentro de un closure IIFE, inaccesibles desde el ámbito global de `window`.

---

## 3. El Ciclo Obligatorio de 4 Pantallas (Cero Pausas Locales)

Todo juego integrado en Play Win debe eliminar cualquier menú de pausa local (`ESC` o botón de pausa tradicional). La experiencia se rige por 4 pantallas unificadas gestionadas por el SDK:

| Pantalla | Cuándo se Activa | Qué Muestra |
| :--- | :--- | :--- |
| **1. Lobby / Emparejamiento** | Al cargar el juego en el Hub | Buscador de rival, insignia de división actual del jugador y botón "BUSCAR RIVAL". |
| **2. Pantalla de Versus (3s)** | Tras emparejar rival real o ghost | Tarjeta de enfrentamiento cara a cara: avatares, nombres, MMR y cuenta regresiva 3.. 2.. 1.. |
| **3. HUD en Partida** | Durante el juego activo (máx 90s) | Marcador superior: puntos del jugador vs puntos del rival (en vivo), reloj de 90s y latencia. |
| **4. Pantalla de Resultados** | Al terminar el duelo | Veredicto oficial (`¡VICTORIA!`, `DERROTA`, `EMPATE`), desglose de Season Points ganados y botón "VOLVER AL HUB" o "REVANCHA". |

---

## 4. Métodos Públicos de la API del SDK (`window.PlayWin`)

- `PlayWin.on(eventName, callback)`: Suscripción a eventos (`ready`, `match:start`, `match:tick`, `match:end`, `opponent:action`).
- `PlayWin.sendTick(tickData)`: Envía telemetría de posición, velocidad y puntaje actual al servidor (frecuencia 20Hz).
- `PlayWin.sendAction(actionName, payload)`: Notifica un evento especial de juego (salto, colisión, disparo).
- `PlayWin.finishMatch(finishReason, finalScore)`: Notifica el fin de partida local al árbitro del servidor.
- `PlayWin.getOpponentState()`: Retorna la última posición conocida del rival para dibujar su fantasma en pantalla.
- `PlayWin.getSeed()`: Retorna el número de semilla determinista PRNG emitido por el servidor para la partida activa.
