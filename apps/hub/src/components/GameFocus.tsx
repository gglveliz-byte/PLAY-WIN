'use client';

import React from 'react';
import type { RailGame } from './GameRail';

interface GameFocusProps {
  game: RailGame;
  user: { username: string } | null;
  passport: { season_points?: number; wins?: number; losses?: number; rank_tier?: string } | undefined;
  totalSeasonPoints: number;
  totalWins: number;
  onLaunch: (gameId: string) => void;
  onOpenAuth: () => void;
}

/**
 * Foco del juego seleccionado: la pieza central del panel.
 *
 * A la izquierda, la ficha del título con sus acciones. A la derecha, la tarjeta
 * de cristal con el resumen del jugador. Los datos salen del pasaporte real del
 * juego elegido, no de cifras inventadas.
 */
export function GameFocus({
  game,
  user,
  passport,
  totalSeasonPoints,
  totalWins,
  onLaunch,
  onOpenAuth,
}: GameFocusProps) {
  const puntos = passport?.season_points ?? totalSeasonPoints;
  const victorias = passport?.wins ?? totalWins;
  const derrotas = passport?.losses ?? 0;
  const total = victorias + derrotas;
  const ratio = total > 0 ? Math.round((victorias / total) * 100) : 0;

  return (
    <div className="os-focus">
      {/* Pieza central flotante, como el producto de la referencia. */}
      <div className="os-hero-glow" aria-hidden="true" />
      <div className="os-hero-art" aria-hidden="true">
        <img src={game.image} alt="" />
      </div>

      <div className="os-focus-left">
        <span className="os-kicker">
          <img src="/images/logo.jpg" alt="" />
          CIRCUITO OFICIAL ESPORTS · TEMPORADA 1
        </span>

        <h1 className="os-focus-title">{game.title}</h1>
        <p className="os-focus-sub">{game.subtitle}</p>

        <div className="os-actions">
          <button className="btn-pill-3d btn-pill-primary" onClick={() => onLaunch(game.id)}>
            DUELO RÁPIDO 1v1 ➔
          </button>
          {!user && (
            <button className="btn-pill-3d btn-pill-dark" onClick={onOpenAuth}>
              INICIAR SESIÓN
            </button>
          )}
        </div>
      </div>

      <div className="os-card">
        <span className="os-card-label">
          {user ? `PILOTO: ${user.username.toUpperCase()}` : 'ESTADO: MODO COMPETITIVO'}
        </span>
        <div className="os-card-value">
          +{puntos} <em>SP</em>
        </div>

        <div className="os-stats">
          <div className="os-stat">
            <span>Victorias oficiales</span>
            <strong>{victorias}</strong>
          </div>
          <div className="os-stat">
            <span>Tasa de victoria</span>
            <strong>{total > 0 ? `${ratio}%` : '—'}</strong>
          </div>
          <div className="os-stat">
            <span>División</span>
            <strong>{passport?.rank_tier || 'Por clasificar'}</strong>
          </div>
          <div className="os-stat">
            <span>Premio semanal</span>
            <strong className="premio">$25.00 USD</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
