'use client';

import React from 'react';
import type { RailGame } from './GameRail';
import { GameDetailPanel } from './GameDetailPanel';
import { IconDuelo } from './Icons';

interface GameFocusProps {
  game: RailGame;
  user: { username: string } | null;
  /** Datos de la sala del juego elegido (clasificación, reglas, controles). */
  lobbyData: any;
  cargando: boolean;
  onLaunch: (gameId: string) => void;
  onOpenAuth: () => void;
}

/**
 * Foco del juego seleccionado: la pieza central del panel.
 *
 * Ocupa TODO el ancho disponible y se reparte en dos columnas: a la izquierda la
 * ficha del título con sus acciones, a la derecha el detalle de la división. Antes
 * el detalle vivía en un modal aparte y esta zona quedaba medio vacía; ahora el
 * contenido se aprovecha desde el primer momento.
 *
 * La carátula del juego se usa como fondo difuminado en lugar de como pieza
 * suelta: aporta ambiente sin robar espacio al contenido.
 */
export function GameFocus({ game, user, lobbyData, cargando, onLaunch, onOpenAuth }: GameFocusProps) {
  return (
    <div className="os-focus">
      {/* Carátula de fondo: sólo ambiente, nunca información. */}
      <div
        className="os-focus-bg"
        style={{ backgroundImage: `url(${game.image})` }}
        aria-hidden="true"
      />

      <div className="os-focus-left">
        <span className="os-kicker">
          <img src="/images/logo.jpg" alt="" />
          CIRCUITO OFICIAL ESPORTS · TEMPORADA 1
        </span>

        <h1 className="os-focus-title">{game.title}</h1>
        <p className="os-focus-sub">{game.subtitle}</p>

        <div className="os-actions">
          <button className="btn-pill-3d btn-pill-primary" onClick={() => onLaunch(game.id)}>
            <IconDuelo size={15} animado />
            DUELO RÁPIDO 1v1
          </button>
          {!user && (
            <button className="btn-pill-3d btn-pill-dark" onClick={onOpenAuth}>
              INICIAR SESIÓN
            </button>
          )}
        </div>

        <div className="os-focus-strip">
          <div className="os-strip-item">
            <span>Premio semanal</span>
            <strong className="premio">$25.00 USD</strong>
          </div>
          <div className="os-strip-item">
            <span>Formato</span>
            <strong>Micro-liga de 10</strong>
          </div>
          <div className="os-strip-item">
            <span>Árbitro</span>
            <strong>Servidor autoritativo</strong>
          </div>
        </div>
      </div>

      <div className="os-focus-right">
        <GameDetailPanel lobbyData={lobbyData} cargando={cargando} gameId={game.id} />
      </div>
    </div>
  );
}
