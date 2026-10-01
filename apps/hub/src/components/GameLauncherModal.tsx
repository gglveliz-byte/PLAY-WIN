'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { IconPasaporte } from './Icons';
import { IconCerrar } from './UiIcons';

interface GameLauncherModalProps {
  gameId: string | null;
  onClose: () => void;
  onMatchComplete: () => void;
  onRequireAuth?: () => void;
}

const GAME_URLS: Record<string, string> = {
  'flapy-flapy': '/games/flapy-flapy/index.html',
  'carreras': '/games/carreras/index.html',
  'space': '/games/space/index.html',
  'sky': '/games/sky/index.html',
};

const GAME_TITLES: Record<string, string> = {
  'flapy-flapy': 'Bati Vuelo 1v1',
  'carreras': 'Speed Horizon 3D',
  'space': 'Fuerza Espacial',
  'sky': 'Sky Runner 3D',
};

/**
 * Arena de juego en iframe.
 *
 * Antes este componente tenía DOS pantallas: un lobby intermedio (con la
 * clasificación, las reglas y los controles) y la arena. Pulsar "jugar" abría el
 * lobby, había que volver a pulsar "buscar rival" y hasta entonces empezaba el
 * duelo.
 *
 * Ese lobby ya no existe: su contenido se muestra directamente en el panel, así
 * que este componente se limita a abrir la arena. Un clic, un duelo.
 */
export function GameLauncherModal({
  gameId,
  onClose,
  onMatchComplete,
  onRequireAuth,
}: GameLauncherModalProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [ticketData, setTicketData] = useState<any>(null);

  const ticketRef = useRef<any>(null);
  const onRequireAuthRef = useRef(onRequireAuth);
  const onCloseRef = useRef(onClose);
  onRequireAuthRef.current = onRequireAuth;
  onCloseRef.current = onClose;

  // Ticket efímero de partida: es lo que identifica al jugador ante el servidor
  // de duelos. Si no hay sesión, la propia API lo dice y se pide el login.
  useEffect(() => {
    if (!gameId) return;

    fetch('/api/games/ticket', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameId }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          ticketRef.current = data;
          setTicketData(data);
        } else if (data.requireLogin) {
          ticketRef.current = null;
          setTicketData(null);
          if (onRequireAuthRef.current) onRequireAuthRef.current();
          if (onCloseRef.current) onCloseRef.current();
        }
      })
      .catch((err) => console.error('[Ticket error]', err));

    // Se recuerda la arena activa para poder restaurarla si se recarga la página
    // en mitad de un duelo.
    try {
      sessionStorage.setItem('playwin_active_arena', gameId);
    } catch (_) {}
  }, [gameId]);

  const sendInitToIframe = useCallback((ticketInfo: any) => {
    const t = ticketInfo || ticketRef.current;
    if (!iframeRef.current?.contentWindow || !t) return;
    const token = t.ticket || t.token;
    if (!token) return;
    const player = t.player || t;

    iframeRef.current.contentWindow.postMessage(
      {
        type: 'PLAYWIN_INIT',
        payload: {
          token,
          playerId: player.id || player.playerId,
          username: player.username,
          avatar: player.avatar || player.avatar_url || '🎮',
          // Sin valores inventados: si el Hub no conoce la división o el MMR
          // reales del jugador, se envían vacíos y el SDK muestra '—'.
          rank: player.rank || null,
          skillRating: player.skillRating ?? null,
          wsUrl: process.env.NEXT_PUBLIC_REALTIME_WS_URL || 'ws://localhost:3001/ws',
        },
      },
      '*'
    );
  }, []);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (e.data?.type === 'PLAYWIN_READY') {
        const t = ticketRef.current || ticketData;
        if (t && (t.ticket || t.token)) {
          sendInitToIframe(t);
        } else {
          // Reintentar si el ticket está en camino
          const checkTimer = setInterval(() => {
            if (ticketRef.current && (ticketRef.current.ticket || ticketRef.current.token)) {
              clearInterval(checkTimer);
              sendInitToIframe(ticketRef.current);
            }
          }, 150);
          setTimeout(() => {
            clearInterval(checkTimer);
            if (!ticketRef.current) {
              iframeRef.current?.contentWindow?.postMessage({ type: 'PLAYWIN_REQUIRE_LOGIN' }, '*');
            }
          }, 3000);
        }
      } else if (e.data?.type === 'PLAYWIN_REQUEST_LOGIN') {
        if (onCloseRef.current) onCloseRef.current();
        if (onRequireAuthRef.current) onRequireAuthRef.current();
      } else if (e.data?.type === 'PLAYWIN_MATCH_COMPLETED') {
        try { sessionStorage.removeItem('playwin_active_arena'); } catch (_) {}
        onMatchComplete();
      } else if (e.data?.type === 'PLAYWIN_CLOSE_ARENA') {
        try { sessionStorage.removeItem('playwin_active_arena'); } catch (_) {}
        onMatchComplete();
        if (onCloseRef.current) onCloseRef.current();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [ticketData, sendInitToIframe, onMatchComplete]);

  if (!gameId) return null;

  const gameUrl = GAME_URLS[gameId] || GAME_URLS['carreras'];
  const gameTitle = GAME_TITLES[gameId] || 'Duelo 1v1';

  return (
    <div className="game-iframe-wrapper">
      <div className="game-iframe-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span className="brand-dot"></span>
          <span style={{ fontWeight: 800, fontSize: '15px' }}>{gameTitle} — Modo Competitivo 1v1</span>
          <span
            style={{
              fontSize: '11px',
              fontWeight: 800,
              background: 'rgba(210, 105, 26, 0.2)',
              color: 'var(--orange)',
              padding: '2px 8px',
              borderRadius: '999px',
            }}
          >
            ARENA EN VIVO
          </span>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          {/* Ya no abre un lobby: las reglas y los controles están siempre en el
              panel, así que este botón devuelve allí. */}
          <button
            type="button"
            onClick={onClose}
            className="btn-pill-light"
            style={{ padding: '6px 14px', fontSize: '12px', fontWeight: 700 }}
          >
            <IconPasaporte size={14} />
            Ver reglas en el panel
          </button>
          <button
            onClick={() => {
              try { sessionStorage.removeItem('playwin_active_arena'); } catch (_) {}
              onMatchComplete();
              onClose();
            }}
            className="btn-pill-light"
            style={{ padding: '6px 16px', fontSize: '12px', fontWeight: 700 }}
          >
            <IconCerrar size={13} /> Cerrar Partida
          </button>
        </div>
      </div>

      <iframe
        ref={iframeRef}
        src={gameUrl}
        className="game-iframe-element"
        sandbox="allow-scripts allow-same-origin allow-pointer-lock"
        title={gameTitle}
        onLoad={() => {
          const t = ticketRef.current || ticketData;
          if (t) sendInitToIframe(t);
        }}
      />
    </div>
  );
}
