# 🎮 Catálogo de Videojuegos Integrados (`apps/hub/public/games`)

Este documento detalla los 4 videojuegos competitivos adaptados al ecosistema Play Win, su arquitectura gráfica, mecánicas y enganches con el SDK.

---

## 1. Visión General de las 4 Disciplinas Oficiales

| Identificador | Título Oficial | Insignia | Motor Gráfico | Modo Competitivo |
| :--- | :--- | :--- | :--- | :--- |
| `carreras` | Speed Horizon 3D | `3D RACING` | Pseudo-3D Canvas (OutRun) | Carrera contrarreloj y distancia contra rival en autopista. |
| `flapy-flapy` | Bati Vuelo 1v1 | `PRECISION TAP` | Canvas 2D Sprites | Supervivencia por obstáculos cavernosos con física de salto. |
| `sky` | Sky Runner 3D | `3D RUNNER` | Canvas 3D Modular | Carrera de plataformas sobre el abismo; caída elimina al jugador. |
| `space` | Fuerza Espacial | `ARCADE SHMUP` | Canvas 2D Arcade | Batalla estelar, oleadas deterministas de alienígenas y asteroides. |

---

## 2. Especificación Técnica por Videojuego

### 🏎️ 1. Speed Horizon 3D (`apps/hub/public/games/carreras`)
- **Archivos:** [`index.html`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/carreras/index.html), [`script.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/carreras/script.js), [`style.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/carreras/style.css).
- **Mecánicas:** Aceleración progresiva, curvas parabólicas con fuerza centrífuga, tráfico de vehículos y conos de frenada.
- **Integración con SDK:**
  - La semilla determinista del servidor posiciona los autos de tráfico exactamente en los mismos tramos para ambos rivales.
  - El auto rival se dibuja como un coche semitransparente según los datos recibidos en `PlayWin.getOpponentState()`.
  - El score es la distancia recorrida en metros. Al completarse los 90 segundos o cruzar la meta, se emite `PlayWin.finishMatch()`.

### 🦇 2. Bati Vuelo 1v1 (`apps/hub/public/games/flapy-flapy`)
- **Archivos:** [`index.html`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/flapy-flapy/index.html), [`script.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/flapy-flapy/script.js), [`sprite.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/flapy-flapy/sprite.js), [`style.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/flapy-flapy/style.css), [`sheet.png`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/flapy-flapy/sheet.png).
- **Mecánicas:** Gravedad constante, impulso por tap/clic, colisiones de caja rectangular con estalagmitas y estalactitas.
- **Integración con SDK:**
  - Alturas y aperturas de las columnas generadas con el PRNG del servidor.
  - El murciélago rival se proyecta como una sombra fantasma translúcida al 50% de opacidad.
  - Si un jugador choca, queda eliminado y el rival que sigue en vuelo se corona ganador.

### 🏃 3. Sky Runner 3D (`apps/hub/public/games/sky`)
- **Archivos:** [`index.html`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/index.html), [`script.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/script.js), [`style.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/style.css), y subcarpeta `js/`:
  - [`js/audio.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/js/audio.js): Efectos sonoros sintetizados mediante Web Audio API.
  - [`js/debug.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/js/debug.js): Overlay de telemetría de desarrollo y FPS.
  - [`js/game.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/js/game.js): Bucle central de juego y despacho de eventos.
  - [`js/physics.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/js/physics.js): Constantes gravitacionales, inercia de salto y detección de vacío.
  - [`js/prng.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/js/prng.js): Generador pseudoaleatorio congruencial lineal alimentado con la semilla del servidor.
  - [`js/renderer.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/sky/js/renderer.js): Proyección isométrica y renderizado de baldosas y avatares.
- **Integración con SDK:** Es el modelo de referencia modular del proyecto. Si ambos sobreviven a los 90s, se decreta victoria compartida.

### 🚀 4. Fuerza Espacial (`apps/hub/public/games/space`)
- **Archivos:** [`index.html`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/space/index.html), [`script.js`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/space/script.js), [`style.css`](file:///c:/Users/HP/OneDrive/Documentos/GitHub/Play%20Win/apps/hub/public/games/space/style.css).
- **Mecánicas:** Desplazamiento en dos ejes, ráfaga de láseres, colisión contra asteroides y enemigos con barras de vida.
- **Integración con SDK:** Oleadas sincronizadas por semilla; silueta de la nave rival dibujada en pantalla con marcador paralelo.

---

## 3. Estado de la Carpeta Residual `space/` en la Raíz

En la raíz del proyecto existe una carpeta llamada `space/` conteniendo un juego idéntico preliminar.
> **Directiva:** Dicha carpeta es un remanente del desarrollo inicial previo a la estructuración de Next.js. El juego oficial en producción es exclusivamente `apps/hub/public/games/space/`. No modificar los archivos de la raíz `space/`.
