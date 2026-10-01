'use client';

import React, { useEffect, useRef } from 'react';
import { IconFlecha } from './UiIcons';

export interface RailGame {
  id: string;
  title: string;
  subtitle: string;
  image: string;
  badge: string;
}

interface GameRailProps {
  games: RailGame[];
  selectedId: string;
  onSelect: (gameId: string) => void;
  onLaunch: (gameId: string) => void;
}

/**
 * Carril de juegos del pie del panel.
 *
 * Se comporta como la fila de títulos de una consola: el juego elegido se agranda
 * y los demás quedan a los lados. Se navega con el ratón y con las flechas
 * izquierda/derecha del teclado, y la tarjeta activa se desplaza sola a la vista
 * para que nunca quede fuera de pantalla.
 */
export function GameRail({ games, selectedId, onSelect, onLaunch }: GameRailProps) {
  const railRef = useRef<HTMLDivElement>(null);

  // Mantiene visible la tarjeta elegida cuando se cambia con el teclado.
  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const activa = rail.querySelector<HTMLElement>('.rail-card.is-active');
    if (activa) activa.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }, [selectedId]);

  // Flechas del teclado: mover la selección y entrar con Intro.
  useEffect(() => {
    const alPulsar = (e: KeyboardEvent) => {
      const destino = e.target as HTMLElement | null;
      // No se roban las flechas si el foco está en un campo de texto.
      if (destino && ['INPUT', 'TEXTAREA', 'SELECT'].includes(destino.tagName)) return;

      const indice = games.findIndex((g) => g.id === selectedId);
      if (indice < 0) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onSelect(games[(indice + 1) % games.length].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onSelect(games[(indice - 1 + games.length) % games.length].id);
      } else if (e.key === 'Enter') {
        onLaunch(selectedId);
      }
    };
    window.addEventListener('keydown', alPulsar);
    return () => window.removeEventListener('keydown', alPulsar);
  }, [games, selectedId, onSelect, onLaunch]);

  return (
    <div className="os-rail" ref={railRef} role="listbox" aria-label="Juegos oficiales">
      {games.map((game) => {
        const activo = game.id === selectedId;
        return (
          <button
            key={game.id}
            type="button"
            role="option"
            aria-selected={activo}
            className={`rail-card ${activo ? 'is-active' : ''}`}
            onClick={() => (activo ? onLaunch(game.id) : onSelect(game.id))}
          >
            <img className="rail-thumb" src={game.image} alt="" />
            <span className="rail-scrim" />
            <span className="rail-live">EN VIVO</span>
            <span className="rail-body">
              <span className="rail-badge">{game.badge}</span>
              <span className="rail-name">{game.title}</span>
              <span className="rail-detail">{game.subtitle}</span>
              <span className="rail-play">JUGAR AHORA <IconFlecha size={12} /></span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
