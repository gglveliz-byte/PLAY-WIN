'use client';

import React, { useState } from 'react';

/**
 * Detalle del juego seleccionado, mostrado DENTRO del panel.
 *
 * Antes esto era un modal a pantalla completa: había que pulsar "jugar", esperar
 * a que se abriera y cerrarlo para volver. Además dejaba media pantalla vacía
 * mientras tanto. Ahora vive en el hueco que quedaba a la derecha del foco y se
 * actualiza solo al cambiar de juego en el carril.
 *
 * Las tres piezas, en orden de importancia:
 *   1. Clasificación de la división: quién está jugando y con cuántos puntos.
 *   2. Reglas competitivas y reparto de puntos.
 *   3. Guía de controles, con pestañas para teclado y táctil.
 */

interface GameDetailPanelProps {
  /** Datos de la sala que devuelve la API, o null mientras carga. */
  lobbyData: any;
  cargando: boolean;
  /** Identificador del juego elegido, para saber si el dato es de otro título. */
  gameId: string;
}

export function GameDetailPanel({ lobbyData, cargando, gameId }: GameDetailPanelProps) {
  const [vistaControles, setVistaControles] = useState<'pc' | 'mobile'>('pc');

  const juego = lobbyData?.game;
  const pilotos: any[] = lobbyData?.activePlayers || [];
  const cargandoAun = cargando || !juego;

  if (cargandoAun) {
    return (
      <div className="os-detail-empty" data-juego={gameId}>
        Cargando la división de este título…
      </div>
    );
  }

  const controlesPC: any[] = juego.controlsPC || [];
  const controlesMovil: any[] = juego.controlsMobile || [];

  return (
    <div className="os-detail">
      {/* ── Columna 1: clasificación de la división ── */}
      <div className="os-detail-col">
        <div className="os-block crece">
          <div className="os-block-head">
            <span className="os-block-title">
              <span className="os-live-dot" />
              Pilotos en esta división
            </span>
            <span className="os-block-meta">{pilotos.length} activos</span>
          </div>

          <div className="os-standings">
            {pilotos.length === 0 && (
              <span className="os-block-meta">Nadie más en tu división ahora mismo. Serás el primero.</span>
            )}
            {pilotos.map((p: any, i: number) => (
              <div key={p.user_id || i} className={`os-pilot ${i === 0 ? 'primero' : ''}`}>
                <span className="os-pilot-id">
                  <span className="os-pilot-pos">#{i + 1}</span>
                  <span className="os-pilot-avatar">{(p.username || '??').slice(0, 2).toUpperCase()}</span>
                  <span className="os-pilot-nombre">
                    <span className="os-pilot-name">{p.username}</span>
                    <span className="os-pilot-rating">Rating {p.skill_rating ?? '—'} MMR</span>
                  </span>
                </span>
                <span className="os-pilot-sp">{p.season_points || 0} SP</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Columna 2: reglas y controles ── */}
      <div className="os-detail-col">
        <div className="os-block">
          <div className="os-block-head">
            <span className="os-block-title">Reglas competitivas</span>
          </div>
          <div className="os-rules">
            <div>
              <strong>Objetivo: </strong>
              {juego.objective}
            </div>
            <div>
              <strong>Puntuación: </strong>
              {juego.scoring}
            </div>
            <div className="destaque">
              <strong>Muerte súbita 1v1: </strong>
              {juego.suddenDeath}
            </div>
            <div className="nota">{juego.seasonPoints}</div>
          </div>
        </div>

        <div className="os-block crece">
          <div className="os-block-head">
            <span className="os-block-title">Controles</span>
            <div className="os-controls-tabs">
              <button
                type="button"
                className={`os-controls-tab ${vistaControles === 'pc' ? 'active' : ''}`}
                onClick={() => setVistaControles('pc')}
              >
                Teclado
              </button>
              <button
                type="button"
                className={`os-controls-tab ${vistaControles === 'mobile' ? 'active' : ''}`}
                onClick={() => setVistaControles('mobile')}
              >
                Táctil
              </button>
            </div>
          </div>

          <div className="os-controls-list">
            {vistaControles === 'pc'
              ? controlesPC.map((c: any, i: number) => (
                  <div key={i} className="os-control-row">
                    <span className="os-key">{c.key}</span>
                    <span className="os-control-label">{c.label}</span>
                  </div>
                ))
              : controlesMovil.map((c: any, i: number) => (
                  <div key={i} className="os-control-row">
                    <span className="os-key tactil">{c.gesture}</span>
                    <span className="os-control-label">{c.label}</span>
                  </div>
                ))}
          </div>
        </div>
      </div>
    </div>
  );
}
