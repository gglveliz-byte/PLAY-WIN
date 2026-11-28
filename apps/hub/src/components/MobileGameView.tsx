'use client';

import React, { useState } from 'react';
import type { RailGame } from './GameRail';
import { IconCerrar } from './UiIcons';

interface MobileGameViewProps {
  games: RailGame[];
  selectedGame: RailGame;
  onSelectGame: (gameId: string) => void;
  user: { id?: string; username: string } | null;
  lobbyData: any;
  cargandoLobby: boolean;
  onLaunchGame: (gameId: string) => void;
  onOpenAuth: () => void;
}

export function MobileGameView({
  games,
  selectedGame,
  onSelectGame,
  user,
  lobbyData,
  cargandoLobby,
  onLaunchGame,
  onOpenAuth,
}: MobileGameViewProps) {
  const [isPilotsModalOpen, setIsPilotsModalOpen] = useState(false);
  const [isControlsModalOpen, setIsControlsModalOpen] = useState(false);
  const [controlsTab, setControlsTab] = useState<'touch' | 'keys'>('touch');

  const juego = lobbyData?.game || {
    title: selectedGame.title,
    subtitle: selectedGame.subtitle,
    category: selectedGame.badge,
    description: selectedGame.subtitle,
    objective: 'Compite contra tu rival en tiempo real. Quien alcance mayor puntuación o sobreviva gana la partida.',
    scoring: '+1 punto por avance de metro o tiempo de supervivencia en pista.',
    suddenDeath: 'Cualquier colisión o caída elimina al piloto en el acto. El superviviente gana.',
    controlsPC: [
      { key: 'A / D', label: 'Movimiento lateral' },
      { key: 'W / S', label: 'Acelerar / Freno' },
    ],
    controlsMobile: [
      { gesture: 'Deslizar Dedo', label: 'Cambiar de carril' },
      { gesture: 'Mantener Touch', label: 'Turbo Nitro / Salto' },
    ],
  };

  const activePlayers: any[] = lobbyData?.activePlayers || [];
  const controlsPC = juego.controlsPC || [];
  const controlsMobile = juego.controlsMobile || [];

  const handleActionClick = () => {
    if (!user) {
      onOpenAuth();
    } else {
      onLaunchGame(selectedGame.id);
    }
  };

  return (
    <div className="space-y-2.5">
      {/* ── 1. CARRUSEL SUPERIOR COMPACTO DE DISCIPLINAS ── */}
      <section className="space-y-1" data-purpose="top-games-carousel">
        <div className="flex items-center justify-between px-1">
          <span className="text-[9.5px] font-black tracking-wider uppercase text-stone-500">
            Disciplinas 1v1
          </span>
          <span className="text-[9px] font-extrabold text-[#f0621a] uppercase">
            {games.length} Oficiales
          </span>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 pt-0.5 -mx-3.5 px-3.5 snap-x">
          {games.map((g) => {
            const isSelected = g.id === selectedGame.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => onSelectGame(g.id)}
                className={`snap-start shrink-0 w-32 rounded-xl p-1.5 text-left transition tap-press cursor-pointer border ${
                  isSelected
                    ? 'bg-white border-[#f0621a] shadow-sm ring-2 ring-[#f0621a]/20'
                    : 'bg-[#ffffff]/80 border-[#eae3d6] hover:bg-white'
                }`}
              >
                <div className="relative h-12 rounded-lg overflow-hidden bg-stone-900 mb-1">
                  <img
                    src={g.image}
                    alt={g.title}
                    className="w-full h-full object-cover opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <span className="absolute top-0.5 left-0.5 px-1 py-0.2 rounded bg-black/60 text-[7.5px] font-black text-white uppercase">
                    ● En Vivo
                  </span>
                  {isSelected && (
                    <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 rounded bg-[#f0621a] text-[7.5px] font-black text-white uppercase">
                      Activo
                    </span>
                  )}
                </div>
                <span className="block text-[7.5px] font-extrabold uppercase text-[#f0621a] tracking-wider truncate">
                  {g.badge}
                </span>
                <h3 className="font-black text-[10.5px] text-stone-900 leading-tight truncate">
                  {g.title}
                </h3>
              </button>
            );
          })}
        </div>
      </section>

      {/* ── 2. HERO COMPACTO (REDUCIDO PARA EVITAR SCROLL EXCESIVO) ── */}
      <section className="bg-white rounded-2xl p-3 border border-[#eae3d6] shadow-xs space-y-2" data-purpose="hero-overview">
        {/* Título y categoría en una línea compacta */}
        <div className="flex items-center justify-between gap-1">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fbf6ef] border border-[#f0e4d2] text-[#f0621a] text-[9.5px] font-extrabold uppercase tracking-wider">
            🏆 Temporada 1 Oficial
          </span>
          <span className="text-[9.5px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-mono">
            Bolsa $25 USD
          </span>
        </div>

        <div>
          <h1 className="text-xl font-black tracking-tight text-[#141210] uppercase italic leading-none">
            {juego.title || selectedGame.title}
          </h1>
          <p className="mt-1 text-[11px] text-[#6e675d] leading-snug line-clamp-1 font-medium">
            {juego.description || selectedGame.subtitle}
          </p>
        </div>

        {/* Botón CTA compacto con brillo naranja */}
        <button
          type="button"
          onClick={handleActionClick}
          className="w-full bg-gradient-to-r from-[#f0621a] via-[#e65c00] to-[#f0621a] text-white py-2.5 px-4 rounded-xl font-black text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-[0_4px_14px_-2px_rgba(240,98,26,0.45)] tap-press border border-[#ffa066]/30 cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 text-white fill-current" viewBox="0 0 24 24">
            <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />
          </svg>
          <span>{user ? 'Duelo Rápido 1v1' : 'Iniciar Sesión para Jugar'}</span>
        </button>

        {/* 3 Métricas Rápidas en una sola fila compacta */}
        <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-[#f3eee7] text-center">
          <div className="bg-[#fcfaf7] py-1 px-1.5 rounded-lg border border-[#efe9de]">
            <span className="block text-[8px] uppercase tracking-wider font-extrabold text-[#948b80]">Premio</span>
            <span className="font-black text-[#f0621a] text-[11px] font-mono block">$25.00</span>
          </div>
          <div className="bg-[#fcfaf7] py-1 px-1.5 rounded-lg border border-[#efe9de]">
            <span className="block text-[8px] uppercase tracking-wider font-extrabold text-[#948b80]">Formato</span>
            <span className="font-bold text-[#23201d] text-[10px] block truncate">Liga de 10</span>
          </div>
          <div className="bg-[#fcfaf7] py-1 px-1.5 rounded-lg border border-[#efe9de]">
            <span className="block text-[8px] uppercase tracking-wider font-extrabold text-[#948b80]">Árbitro</span>
            <span className="font-bold text-[#1e7845] text-[10px] block truncate">100% Servidor</span>
          </div>
        </div>
      </section>

      {/* ── 3. BANNER VISUAL COMPACTO CON BOTÓN JUGAR ── */}
      <section className="relative rounded-2xl overflow-hidden shadow-xs border border-[#2b2825]" data-purpose="active-match-card">
        <div className="relative h-28 w-full bg-gradient-to-t from-black via-zinc-900 to-amber-950/80 flex items-end">
          <img
            src={selectedGame.image}
            alt={selectedGame.title}
            className="absolute inset-0 w-full h-full object-cover opacity-60 mix-blend-overlay"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />

          {/* Badges superiores */}
          <div className="absolute top-2 left-2 flex items-center gap-1 z-10">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[8.5px] font-black uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping"></span>
              En Vivo
            </span>
            <span className="px-2 py-0.5 rounded-full bg-[#f0621a]/90 text-white text-[8.5px] font-black uppercase tracking-wider">
              {selectedGame.badge}
            </span>
          </div>

          {/* Overlay inferior con botón Jugar */}
          <div className="relative z-10 p-2.5 w-full flex items-center justify-between">
            <div>
              <h2 className="text-white text-sm font-black italic tracking-wide uppercase drop-shadow-md">
                {selectedGame.title}
              </h2>
              <p className="text-amber-200/90 text-[9.5px] font-medium drop-shadow">
                Pista Oficial · Duelo Sincronizado
              </p>
            </div>
            <button
              type="button"
              onClick={handleActionClick}
              className="bg-white text-[#161413] px-3 py-1.5 rounded-lg text-[11px] font-black uppercase tracking-wide flex items-center gap-1 shadow-xs hover:bg-[#fff7ed] tap-press cursor-pointer border-0"
            >
              <span>Jugar</span>
              <span className="text-[#f0621a] font-bold">→</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── 4. BURBUJAS EMERGENTES: PILOTOS DE DIVISIÓN Y CONTROLES CLARITO ── */}
      <section className="grid grid-cols-2 gap-2 pt-0.5">
        {/* Burbuja 1: Pilotos en esta División (Abre modal emergente) */}
        <button
          type="button"
          onClick={() => setIsPilotsModalOpen(true)}
          className="bg-white border border-[#eae3d6] hover:border-[#f0621a]/40 rounded-2xl p-2.5 flex items-center justify-between shadow-xs tap-press cursor-pointer text-left transition"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center font-black text-xs shrink-0">
              👥
            </div>
            <div className="truncate">
              <span className="text-[10px] font-black uppercase tracking-wider text-stone-900 block leading-tight truncate">
                Pilotos División
              </span>
              <span className="text-[9px] text-stone-500 font-bold block truncate">
                {activePlayers.length} en línea
              </span>
            </div>
          </div>
          <span className="text-xs text-stone-400">→</span>
        </button>

        {/* Burbuja 2: Ventanita Controles clarito (Abre modal de reglas y controles) */}
        <button
          type="button"
          onClick={() => setIsControlsModalOpen(true)}
          className="bg-white border border-[#eae3d6] hover:border-[#f0621a]/40 rounded-2xl p-2.5 flex items-center justify-between shadow-xs tap-press cursor-pointer text-left transition"
        >
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-[#fff2eb] text-[#f0621a] border border-[#fed7aa]/80 flex items-center justify-center font-black text-xs shrink-0">
              🎮
            </div>
            <div className="truncate">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#d94f0e] block leading-tight truncate">
                Controles
              </span>
              <span className="text-[9px] text-stone-500 font-bold block truncate">
                Y Reglas de juego
              </span>
            </div>
          </div>
          <span className="text-xs text-[#f0621a]">→</span>
        </button>
      </section>

      {/* ══════════════════════════════════════════════════════════
          VENTANA EMERGENTE: PILOTOS EN ESTA DIVISIÓN (MODAL)
          ══════════════════════════════════════════════════════════ */}
      {isPilotsModalOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-start justify-center p-3 pt-3 sm:pt-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setIsPilotsModalOpen(false)}
        >
          <div
            className="bg-[#fcfaf7] w-full max-w-md rounded-3xl max-h-[88vh] flex flex-col p-4 shadow-2xl border border-[#eae3d6] animate-in fade-in slide-in-from-top-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className="flex items-center justify-between pb-3 border-b border-[#f3ede4]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#18a259] ring-4 ring-[#e1f7ea]"></span>
                <h3 className="text-sm font-black tracking-wider uppercase text-[#191715]">
                  Pilotos en esta División
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPilotsModalOpen(false)}
                className="w-7 h-7 rounded-full bg-stone-100 text-stone-600 hover:text-stone-900 flex items-center justify-center cursor-pointer border-0"
              >
                <IconCerrar size={14} />
              </button>
            </div>

            {/* Lista con scroll interno */}
            <div className="overflow-y-auto no-scrollbar flex-1 divide-y divide-[#f7f2ea] py-2">
              {cargandoLobby ? (
                <div className="py-8 text-center text-xs text-stone-500">
                  Cargando división autoritativa…
                </div>
              ) : activePlayers.length === 0 ? (
                <div className="py-8 text-center text-xs text-stone-500">
                  Aún no hay rivales en esta división. Sé el primero en jugar para liderar.
                </div>
              ) : (
                activePlayers.map((pilot: any, idx: number) => {
                  const isCurrentUser = user && pilot.username?.toLowerCase() === user.username?.toLowerCase();
                  const rank = idx + 1;

                  if (isCurrentUser) {
                    return (
                      <div
                        key={pilot.user_id || idx}
                        className="py-2.5 px-2.5 my-1 rounded-2xl bg-gradient-to-r from-[#fff7ed] to-[#ffedd5]/50 border-2 border-[#f0621a]/40 flex items-center justify-between shadow-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="w-5 text-center font-black text-xs text-[#f0621a] font-mono">
                            #{rank}
                          </span>
                          <div className="w-8 h-8 rounded-xl bg-[#f0621a] text-white text-[11px] font-black flex items-center justify-center ring-2 ring-[#fdba74]">
                            {(pilot.username || 'AL').slice(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-black text-xs text-[#1c1917] leading-tight">
                                {pilot.username}
                              </span>
                              <span className="bg-[#f0621a] text-white text-[8.5px] font-black uppercase px-1.5 py-0.2 rounded">
                                TÚ
                              </span>
                            </div>
                            <span className="text-[10px] text-[#8c8376] font-semibold">
                              Rating {pilot.skill_rating ?? 1200} MMR
                            </span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-black text-[#c2410c] font-mono">
                            {pilot.season_points || 0} SP
                          </span>
                          <span className="block text-[8.5px] text-[#16a34a] font-black">
                            +100 ↑
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <div key={pilot.user_id || idx} className="py-2.5 flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className={`w-5 text-center font-bold text-xs font-mono ${rank <= 3 ? 'text-[#d97706]' : 'text-[#716a5f]'}`}>
                          #{rank}
                        </span>
                        <div className="w-7 h-7 rounded-lg bg-[#f5f5f4] border border-[#e7e5e4] text-[#57534e] text-[10px] font-black flex items-center justify-center">
                          {(pilot.username || 'P').slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <span className="font-bold text-xs text-[#292524] block leading-tight">
                            {pilot.username}
                          </span>
                          <span className="text-[9.5px] text-[#8c8376] font-medium">
                            Rating {pilot.skill_rating ?? 1200} MMR
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold text-[#d97706] font-mono">
                          {pilot.season_points || 0} SP
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Botón inferior del modal */}
            <div className="pt-2 border-t border-[#f3ede4]">
              <button
                type="button"
                onClick={() => {
                  setIsPilotsModalOpen(false);
                  handleActionClick();
                }}
                className="w-full bg-[#f0621a] hover:bg-[#d94f0e] text-white py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer border-0"
              >
                Comenzar Duelo y Sumar Puntos ➔
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ══════════════════════════════════════════════════════════
          VENTANA EMERGENTE: CONTROLES Y REGLAS COMPETITIVAS
          ══════════════════════════════════════════════════════════ */}
      {isControlsModalOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-start justify-center p-3 pt-3 sm:pt-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setIsControlsModalOpen(false)}
        >
          <div
            className="bg-[#fcfaf7] w-full max-w-md rounded-3xl max-h-[88vh] flex flex-col p-4 shadow-2xl border border-[#eae3d6] space-y-3 animate-in fade-in slide-in-from-top-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header del modal */}
            <div className="flex items-center justify-between pb-2 border-b border-[#f3ede4]">
              <div className="flex items-center gap-2">
                <span className="text-base">🎮</span>
                <h3 className="text-sm font-black tracking-wider uppercase text-[#191715]">
                  Controles y Reglas Oficiales
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsControlsModalOpen(false)}
                className="w-7 h-7 rounded-full bg-stone-100 text-stone-600 hover:text-stone-900 flex items-center justify-center cursor-pointer border-0"
              >
                <IconCerrar size={14} />
              </button>
            </div>

            {/* Contenido con scroll interno */}
            <div className="overflow-y-auto no-scrollbar space-y-3 pr-0.5">
              {/* Selector de Controles Táctil vs Teclado */}
              <div className="bg-[#fcfaf7] p-3 rounded-2xl border border-[#eae3d6] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase text-stone-900 tracking-wider">
                    Controles del Juego
                  </span>
                  <div className="flex bg-[#f1ebe1] p-0.5 rounded-xl text-[10px] font-bold">
                    <button
                      type="button"
                      onClick={() => setControlsTab('touch')}
                      className={`px-2.5 py-1 rounded-lg transition border-0 cursor-pointer ${
                        controlsTab === 'touch'
                          ? 'bg-white text-[#191715] shadow-xs'
                          : 'bg-transparent text-[#7c7467]'
                      }`}
                    >
                      Táctil
                    </button>
                    <button
                      type="button"
                      onClick={() => setControlsTab('keys')}
                      className={`px-2.5 py-1 rounded-lg transition border-0 cursor-pointer ${
                        controlsTab === 'keys'
                          ? 'bg-white text-[#191715] shadow-xs'
                          : 'bg-transparent text-[#7c7467]'
                      }`}
                    >
                      Teclado
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {controlsTab === 'touch' ? (
                    controlsMobile.map((c: any, i: number) => (
                      <div key={i} className="p-2 bg-white border border-[#eee7dc] rounded-xl flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-[#f0621a]/15 text-[#f0621a] flex items-center justify-center text-xs shrink-0">
                          👆
                        </div>
                        <div>
                          <span className="font-bold text-[11px] block text-[#1b1916]">{c.gesture}</span>
                          <span className="text-[10px] text-[#7d7568]">{c.label}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    controlsPC.map((c: any, i: number) => (
                      <div key={i} className="p-2 bg-white border border-[#efe9de] rounded-xl flex items-center justify-between text-[11px]">
                        <span className="font-mono bg-stone-100 px-2 py-0.5 rounded border border-[#dfd8cc] text-[10px] font-bold text-[#1b1916]">
                          {c.key}
                        </span>
                        <span className="text-stone-700 text-[10.5px] font-medium">{c.label}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Reglas Competitivas */}
              <div className="bg-[#fcfaf7] p-3 rounded-2xl border border-[#eae3d6] space-y-2">
                <span className="text-xs font-black uppercase text-stone-900 tracking-wider block">
                  Reglas Competitivas
                </span>
                <p className="text-[11px] text-[#524c44] leading-snug">
                  <strong className="text-[#191715]">Objetivo: </strong>{juego.objective}
                </p>
                <p className="text-[11px] text-[#524c44] leading-snug">
                  <strong className="text-[#191715]">Puntuación: </strong>{juego.scoring}
                </p>

                <div className="p-2.5 rounded-xl bg-[#fff8f5] border border-[#ffd8c4] space-y-0.5">
                  <div className="flex items-center gap-1 text-[#cf3a00] font-black text-xs uppercase">
                    <span>🔥</span>
                    <span>Muerte Súbita 1v1</span>
                  </div>
                  <p className="text-[10.5px] text-[#80310c] leading-tight">
                    {juego.suddenDeath}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <div className="bg-[#f2faf5] border border-[#c4ebd3] p-1.5 rounded-xl text-center">
                    <span className="block text-[8px] font-black uppercase text-[#147a44]">Victoria</span>
                    <span className="font-black text-[10.5px] text-[#136c3d] font-mono">+100 SP (+25 MMR)</span>
                  </div>
                  <div className="bg-[#fbf4f2] border border-[#f5d7cf] p-1.5 rounded-xl text-center">
                    <span className="block text-[8px] font-black uppercase text-[#af2613]">Derrota</span>
                    <span className="font-black text-[10.5px] text-[#932717] font-mono">+20 SP (-15 MMR)</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Botón Listo */}
            <div className="pt-2 border-t border-[#f3ede4]">
              <button
                type="button"
                onClick={() => setIsControlsModalOpen(false)}
                className="w-full bg-[#1b1916] text-white py-2.5 rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer border-0"
              >
                Entendido, Cerrar Controles
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
