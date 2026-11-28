/**
 * PLAY WIN BRIDGE — MARKUP DE LAS 5 PANTALLAS ESTÁNDAR
 * ==============================================================================
 * Contiene el HTML del ciclo obligatorio de menús 1v1, separado del SDK para
 * que el SDK se ocupe solo de la lógica (protocolo, ticks, handshake) y no de
 * la maquetación.
 *
 * Se expone como global porque los juegos cargan el SDK con <script src> y no
 * como módulo ES. Debe cargarse ANTES que playwin-bridge.js:
 *
 *   <script src="/game-sdk/playwin-bridge-ui.js"></script>
 *   <script src="/game-sdk/playwin-bridge.js"></script>
 *
 * Si el global no está presente, el SDK avisa claramente en consola en lugar de
 * fallar en silencio.
 * ==============================================================================
 */
(function () {
  'use strict';

  window.PLAYWIN_UI_MARKUP = function buildMarkup(player) {
    return (
      '<div id="pw-reconnect-banner" class="pw-reconnect-banner"></div>' +

      // 0. Menú Previo / Sala de Espera del Juego (Top, Activos, Historial y JUGAR)
      '<div id="pw-screen-menu" class="pw-screen active"><div class="pw-card pw-card-menu">' +
        '<div class="pw-badge">SALA DE JUEGO 1v1</div>' +
        '<div class="pw-menu-header">' +
          '<div class="pw-menu-avatar-bubble">' + (player.avatar || '🎮') + '</div>' +
          '<div class="pw-menu-header-info">' +
            '<div class="pw-menu-player-name">' + (player.username || 'Piloto') + '</div>' +
            '<div class="pw-menu-player-meta">' +
              '<span class="pw-prank">' + (player.rank || 'ORO') + '</span>' +
              '<span class="pw-menu-rating">RATING ' + (player.skillRating || 1820) + '</span>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="pw-menu-grid">' +
          // Columna 1: Top Jugadores y Activos
          '<div class="pw-menu-col">' +
            '<div class="pw-menu-col-header">' +
              '<span class="pw-col-title">TOP JUGADORES</span>' +
              '<span id="pw-menu-online-count" class="pw-online-pill">🟢 <span id="pw-online-num">0</span> activos</span>' +
            '</div>' +
            '<div id="pw-menu-top-list" class="pw-menu-list">' +
              '<div class="pw-list-empty">Cargando clasificación...</div>' +
            '</div>' +
          '</div>' +

          // Columna 2: Historial del Jugador
          '<div class="pw-menu-col">' +
            '<div class="pw-menu-col-header">' +
              '<span class="pw-col-title">TU HISTORIAL RECIENTE</span>' +
            '</div>' +
            '<div id="pw-menu-history-list" class="pw-menu-list">' +
              '<div class="pw-list-empty">Cargando partidas...</div>' +
            '</div>' +
          '</div>' +
        '</div>' +

        '<div class="pw-menu-actions">' +
          '<button id="pw-btn-start-match" class="pw-btn-pill pw-btn-primary-hero">🎮 JUGAR AHORA ➔</button>' +
          '<button id="pw-btn-menu-back" class="pw-btn-pill pw-btn-secondary">VOLVER AL HUB</button>' +
        '</div>' +
      '</div></div>' +

      // 1. Matchmaking (radar)
      '<div id="pw-screen-mm" class="pw-screen"><div class="pw-card">' +
        '<div class="pw-badge">PLAY WIN ARENA 1v1</div>' +
        '<div class="pw-radar-container"><div class="pw-radar-ring"></div><div class="pw-radar-center">⚡</div></div>' +
        '<h2 class="pw-title">Buscando Contrincante</h2><p class="pw-subtitle">Emparejando rival en tu división competitiva...</p>' +
        '<div class="pw-player-box" style="margin-bottom:20px;"><div class="pw-avatar-bubble">' + player.avatar + '</div>' +
        '<div class="pw-pname">' + player.username + '</div><span class="pw-prank">RATING ' + player.skillRating + '</span></div>' +
        '<button id="pw-btn-cancel-mm" class="pw-btn-pill pw-btn-secondary">Cancelar y Volver</button>' +
      '</div></div>' +

      // 2. Versus y conteo 3-2-1
      '<div id="pw-screen-vs" class="pw-screen"><div class="pw-card">' +
        '<div class="pw-badge">¡RIVAL ENCONTRADO!</div>' +
        '<div class="pw-versus-grid">' +
          '<div class="pw-player-box"><div class="pw-avatar-bubble">' + player.avatar + '</div>' +
          '<div class="pw-pname">' + player.username + '</div><span class="pw-prank">' + player.rank + '</span></div>' +
          '<div class="pw-vs-badge">VS</div>' +
          '<div class="pw-player-box"><div id="pw-opp-avatar" class="pw-avatar-bubble">🎯</div>' +
          '<div id="pw-opp-name" class="pw-pname">Oponente</div><span id="pw-opp-rank" class="pw-prank">—</span></div>' +
        '</div>' +
        '<div id="pw-countdown" class="pw-countdown-display">3</div>' +
        '<p id="pw-bot-badge" class="pw-bot-badge">🤖 Rival de entrenamiento — no había jugadores en cola</p>' +
        '<p class="pw-subtitle">Ambos compiten con la misma pista exacta.</p>' +
      '</div></div>' +

      // 3. HUD en vivo (Barra superior compacta de una sola línea)
      '<div id="pw-live-hud" class="pw-live-hud">' +
        '<div class="pw-hud-col pw-hud-left">' +
          '<span class="pw-hud-tag">TÚ</span>' +
          '<span id="pw-hud-my-score" class="pw-hud-score">0</span>' +
          '<span id="pw-hud-ping" class="pw-ping-badge">--ms</span>' +
        '</div>' +
        '<div id="pw-hud-lead-badge" class="pw-lead-pill pw-lead-winning">EMPATADOS</div>' +
        '<div class="pw-hud-col pw-hud-right">' +
          '<span id="pw-hud-opp-score" class="pw-hud-score">0</span>' +
          '<span id="pw-hud-opp-name" class="pw-hud-tag pw-hud-opp-name">RIVAL</span>' +
          '<span id="pw-hud-bot-badge" class="pw-hud-bot-badge">🤖 BOT</span>' +
          '<button id="pw-btn-surrender" class="pw-btn-surrender" title="Rendirse" aria-label="Rendirse">✕</button>' +
        '</div>' +
      '</div>' +

      // 4. Resultado final
      '<div id="pw-screen-result" class="pw-screen"><div class="pw-card">' +
        '<div id="pw-res-banner" class="pw-result-banner pw-result-win">¡VICTORIA!</div>' +
        '<p id="pw-res-summary" class="pw-subtitle">El oponente se estrelló contra un obstáculo.</p>' +
        '<div id="pw-res-points" class="pw-points-pill">+10 PUNTOS DE TEMPORADA</div>' +
        '<div class="pw-btn-stack"><button id="pw-btn-rematch" class="pw-btn-pill">SIGUIENTE DUELO ➔</button>' +
        '<button id="pw-btn-lobby" class="pw-btn-pill pw-btn-secondary">VOLVER AL HUB</button></div>' +
      '</div></div>' +

      // 5. Acceso requerido
      '<div id="pw-screen-auth" class="pw-screen"><div class="pw-card">' +
        '<div class="pw-badge">ACCESO REQUERIDO</div>' +
        '<div class="pw-avatar-bubble" style="margin:0 auto 16px;font-size:32px;">🔐</div>' +
        '<h2 class="pw-title">Inicia Sesión para Competir</h2>' +
        '<p class="pw-subtitle">Sin iniciar sesión no es posible competir en duelos 1v1 oficiales ni acumular Season Points.</p>' +
        '<div class="pw-btn-stack" style="margin-top:20px;">' +
        '<button id="pw-btn-auth-login" class="pw-btn-pill">INICIAR SESIÓN / REGISTRARSE</button>' +
        '<button id="pw-btn-auth-back" class="pw-btn-pill pw-btn-secondary">VOLVER AL HUB</button></div>' +
      '</div></div>' +

      // 6. Servidor de duelos no disponible (ver BUG-022)
      // Se muestra cuando la conexión falla ANTES de empezar la partida. Antes
      // ese fallo era mudo y el jugador se quedaba mirando el radar para siempre.
      '<div id="pw-screen-offline" class="pw-screen"><div class="pw-card">' +
        '<div class="pw-badge">SERVICIO NO DISPONIBLE</div>' +
        '<div class="pw-avatar-bubble" style="margin:0 auto 16px;font-size:32px;">🛰️</div>' +
        '<h2 class="pw-title">Duelos fuera de línea</h2>' +
        '<p class="pw-subtitle">No pudimos contactar con el servidor de duelos. ' +
        'Los juegos en línea no están disponibles en este momento.</p>' +
        '<p id="pw-offline-detail" class="pw-offline-detail"></p>' +
        '<div class="pw-btn-stack" style="margin-top:20px;">' +
        '<button id="pw-btn-retry" class="pw-btn-pill">REINTENTAR CONEXIÓN</button>' +
        '<button id="pw-btn-offline-back" class="pw-btn-pill pw-btn-secondary">VOLVER AL HUB</button></div>' +
      '</div></div>'
    );
  };
  /**
   * Inyecta la hoja de estilos, el contenedor y el markup de las 5 pantallas.
   * Idempotente: si ya está inyectado, no hace nada.
   *
   * @param {object} player Sesión del jugador (avatar, username, skillRating, rank).
   * @returns {boolean} true si inyectó ahora, false si ya existía.
   */
  function inject(player) {
    if (document.getElementById('playwin-ui-layer')) return false;

    if (!document.getElementById('playwin-bridge-css')) {
      var link = document.createElement('link');
      link.id = 'playwin-bridge-css';
      link.rel = 'stylesheet';
      link.href = window.PLAYWIN_SDK_CSS_URL || '/game-sdk/playwin-bridge.css';
      document.head.appendChild(link);
    }

    var container = document.createElement('div');
    container.id = 'playwin-ui-layer';
    container.innerHTML = window.PLAYWIN_UI_MARKUP(player);
    document.body.appendChild(container);
    return true;
  }

  window.PLAYWIN_UI = { inject: inject, markup: function (p) { return window.PLAYWIN_UI_MARKUP(p); } };
})();
