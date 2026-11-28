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
  const [pacingBlocked, setPacingBlocked] = useState<any>(null);

  const ticketRef = useRef<any>(null);
  const onRequireAuthRef = useRef(onRequireAuth);
  const onCloseRef = useRef(onClose);
  onRequireAuthRef.current = onRequireAuth;
  onCloseRef.current = onClose;

  // Ticket efímero de partida y datos de la sala (Top, Activos, Historial)
  useEffect(() => {
    if (!gameId) return;

    Promise.all([
      fetch('/api/games/ticket', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gameId }),
      }).then((res) => res.json()),
      fetch(`/api/games/lobby?gameId=${gameId}`).then((res) => res.json()).catch(() => null),
      fetch('/api/matches/history').then((res) => res.json()).catch(() => null),
    ])
      .then(([data, lobbyRes, historyRes]) => {
        if (data.success) {
          const gameMatches = (historyRes?.matches || []).filter((m: any) => m.gameId === gameId);
          const fullData = {
            ...data,
            lobbyData: {
              activePlayers: lobbyRes?.activePlayers || [],
              totalActiveInDivision: lobbyRes?.totalActiveInDivision || 0,
              matchHistory: gameMatches,
            },
          };
          ticketRef.current = fullData;
          setTicketData(fullData);
          setPacingBlocked(null);
        } else if (data.requireLogin) {
          ticketRef.current = null;
          setTicketData(null);
          if (onRequireAuthRef.current) onRequireAuthRef.current();
          if (onCloseRef.current) onCloseRef.current();
        } else if (data.reason) {
          setPacingBlocked({
            reason: data.reason,
            error: data.error,
            cooldownSeconds: data.cooldownSeconds,
            minutesLeft: data.minutesLeft,
          });
        }
      })
      .catch((err) => console.error('[Ticket & Lobby error]', err));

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
          rank: player.rank || null,
          wsUrl: (() => {
            if (typeof window !== 'undefined' && window.location.hostname && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
              const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
              return `${proto}//${window.location.hostname}:3001/ws`;
            }
            return process.env.NEXT_PUBLIC_REALTIME_WS_URL || 'ws://localhost:3001/ws';
          })(),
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
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, flex: 1 }}>
          <span className="brand-dot" style={{ flexShrink: 0 }}></span>
          <span style={{ fontWeight: 800, fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {gameTitle}
            <span className="hidden sm:inline font-normal opacity-80"> — Modo Competitivo 1v1</span>
          </span>
          <span
            className="hidden md:inline-flex"
            style={{
              fontSize: '10px',
              fontWeight: 800,
              background: 'rgba(210, 105, 26, 0.2)',
              color: 'var(--orange)',
              padding: '2px 8px',
              borderRadius: '999px',
              flexShrink: 0,
            }}
          >
            ARENA EN VIVO
          </span>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexShrink: 0 }}>
          {/* En móvil muestra etiqueta corta; en escritorio el texto completo */}
          <button
            type="button"
            onClick={onClose}
            className="btn-pill-light"
            style={{ padding: '6px 12px', fontSize: '11px', fontWeight: 700 }}
          >
            <IconPasaporte size={13} />
            <span className="hidden sm:inline">Ver reglas en el panel</span>
            <span className="sm:hidden">Reglas</span>
          </button>
          <button
            onClick={() => {
              try { sessionStorage.removeItem('playwin_active_arena'); } catch (_) {}
              onMatchComplete();
              onClose();
            }}
            className="btn-pill-light"
            style={{ padding: '6px 14px', fontSize: '11px', fontWeight: 700 }}
          >
            <IconCerrar size={12} />
            <span className="hidden sm:inline">Cerrar Partida</span>
            <span className="sm:hidden">Cerrar</span>
          </button>
        </div>
      </div>

      {pacingBlocked ? (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          flex: 1,
          padding: '40px 24px',
          textAlign: 'center',
          background: 'var(--card)',
          borderRadius: '20px',
          margin: '16px',
        }}>
          <div style={{ fontSize: '42px', marginBottom: '12px' }}>
            {pacingBlocked.reason === 'DAILY_CAP_REACHED' ? '🏆' : pacingBlocked.reason === 'EXPIRED_INVIABLE' ? '⏱️' : '⏳'}
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 900, color: 'var(--ink)', margin: '0 0 8px' }}>
            {pacingBlocked.reason === 'DAILY_CAP_REACHED'
              ? 'Tope Diario Completado (1,000 SP)'
              : pacingBlocked.reason === 'EXPIRED_INVIABLE'
              ? 'Jornada Diaria Cerrada'
              : 'Descanso de Entrenamiento Activo'}
          </h3>
          <p style={{ fontSize: '13.5px', color: 'var(--ink-soft)', maxWidth: '480px', lineHeight: 1.5, margin: '0 0 20px' }}>
            {pacingBlocked.error}
          </p>
          <div style={{ display: 'flex', gap: '12px' }}>
            <button
              type="button"
              onClick={onClose}
              className="btn-pill-3d btn-pill-primary"
              style={{ padding: '10px 22px', fontSize: '13px' }}
            >
              Volver al Centro de Control
            </button>
          </div>
        </div>
      ) : (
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
      )}
    </div>
  );
}
