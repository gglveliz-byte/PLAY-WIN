'use client';

import React, { useState, useEffect } from 'react';
import { IconPerfil, IconEscudo, IconCerrar } from './UiIcons';
import { MatchItem, PassportViewProps, GAME_NAMES, formatTimeAgo } from './passport-types';
import { PassportRankModal, PassportFilterModal } from './PassportModals';

export function PassportView({
  user,
  passports,
  onOpenAuth,
  onLaunchGame,
  selectedGameId,
  onSelectGame,
}: PassportViewProps) {
  const [matches, setMatches] = useState<MatchItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [filter, setFilter] = useState<'ALL' | 'WINS' | 'LOSSES'>('ALL');

  const GAME_LIST = ['carreras', 'flapy-flapy', 'space', 'sky'];
  const initialIdx = selectedGameId && GAME_LIST.includes(selectedGameId)
    ? GAME_LIST.indexOf(selectedGameId)
    : 0;
  const [activeGameIdx, setActiveGameIdx] = useState(initialIdx);

  // Modales táctiles para móvil
  const [isRankModalOpen, setIsRankModalOpen] = useState(false);
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);

  useEffect(() => {
    if (selectedGameId && GAME_LIST.includes(selectedGameId)) {
      const newIdx = GAME_LIST.indexOf(selectedGameId);
      if (newIdx !== activeGameIdx) {
        setActiveGameIdx(newIdx);
      }
    }
  }, [selectedGameId]);

  useEffect(() => {
    if (!user) return;
    fetchMatchHistory();
  }, [user]);

  const fetchMatchHistory = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/matches/history');
      const data = await res.json();
      if (data.success) {
        setMatches(data.matches || []);
      }
    } catch (err) {
      console.error('[Fetch Match History Error]', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectGameIdx = (idx: number) => {
    setActiveGameIdx(idx);
    if (onSelectGame) {
      onSelectGame(GAME_LIST[idx]);
    }
  };

  const totalMatches = passports.reduce((sum, p) => sum + (p.total_matches || 0), 0);
  const totalWins = passports.reduce((sum, p) => sum + (p.wins || 0), 0);
  const totalSeasonPoints = passports.reduce((sum, p) => sum + (p.season_points || 0), 0);
  const winRate = totalMatches > 0 ? Math.round((totalWins / totalMatches) * 100) : 0;

  const filteredMatches = matches.filter((m) => {
    if (filter === 'WINS') return m.isWinner;
    if (filter === 'LOSSES') return !m.isWinner;
    return true;
  });

  const activeGameId = GAME_LIST[activeGameIdx] || 'carreras';
  const activePassport = passports.find((item) => item.game_id === activeGameId);
  const activeGameMeta = GAME_NAMES[activeGameId] || { name: activeGameId, badge: 'ESPORTS', color: 'var(--orange)' };

  return (
    <>
      {/* ══════════════════════════════════════════════════════════
          VISTA DESKTOP (hidden md:grid): Cockpit eSports de 2 columnas
          ══════════════════════════════════════════════════════════ */}
      <div className="hidden md:grid passport-cockpit">
        {/* ── COLUMNA IZQUIERDA: Tarjeta de Piloto + Cartitas de Juegos (Carrusel) ── */}
        <div className="passport-left-col">
          {/* 1. Tarjeta Ejecutiva del Jugador */}
          <div className="hero-card passport-profile-card">
            <div className="passport-profile-header">
              <div className="passport-avatar-badge">
                {user ? user.username.slice(0, 2).toUpperCase() : <IconPerfil size={18} />}
              </div>
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <h2 style={{ fontSize: '16px', fontWeight: 900, color: 'var(--ink)', margin: 0 }}>
                    {user ? user.username : 'Pasaporte Invitado'}
                  </h2>
                  {user?.is_verified && (
                    <span style={{
                      background: 'rgba(16, 185, 129, 0.12)',
                      color: 'var(--success)',
                      fontSize: '9px',
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: '999px',
                      border: '1px solid rgba(16, 185, 129, 0.25)',
                    }}>
                      ✓ VERIFICADO
                    </span>
                  )}
                </div>
                <p style={{ fontSize: '11px', color: 'var(--mute)', margin: '1px 0 0' }}>
                  {user ? `Circuito Oficial • ID: ${user.id.slice(0, 8)}` : 'Inicia sesión para competir'}
                </p>
              </div>
            </div>

            {/* Estadísticas en Trio */}
            <div className="passport-stats-trio">
              <div className="passport-stat-cell">
                <span>PUNTOS</span>
                <strong className="destacado">+{totalSeasonPoints} SP</strong>
              </div>
              <div className="passport-stat-cell">
                <span>WIN RATE</span>
                <strong>{winRate}%</strong>
              </div>
              <div className="passport-stat-cell">
                <span>DUELOS</span>
                <strong>{totalMatches} ({totalWins}V)</strong>
              </div>
            </div>
          </div>

          {/* 2. Mini-Carrusel / Cartita de Disciplina */}
          <div className="hero-card passport-game-carousel">
            <div className="passport-carousel-header">
              <span style={{ fontSize: '10.5px', fontWeight: 800, letterSpacing: '0.07em', color: 'var(--mute)', textTransform: 'uppercase' }}>
                Disciplinas ({activeGameIdx + 1}/4)
              </span>
              <div className="passport-carousel-dots">
                {GAME_LIST.map((gid, idx) => (
                  <button
                    key={gid}
                    type="button"
                    aria-label={`Ver disciplina ${gid}`}
                    className={`passport-dot-btn ${idx === activeGameIdx ? 'active' : ''}`}
                    onClick={() => handleSelectGameIdx(idx)}
                  />
                ))}
              </div>
            </div>

            <div className="passport-active-game-card">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
                  <span style={{ fontSize: '9px', fontWeight: 900, color: activeGameMeta.color, letterSpacing: '0.8px' }}>
                    {activeGameMeta.badge}
                  </span>
                  <span style={{
                    fontSize: '9.5px',
                    fontWeight: 800,
                    background: 'var(--pill-light)',
                    padding: '2px 8px',
                    borderRadius: '999px',
                    border: '1px solid var(--line)',
                  }}>
                    {activePassport ? activePassport.rank_tier : 'BRONZE'}
                  </span>
                </div>
                <h3 style={{ fontSize: '16px', fontWeight: 900, color: 'var(--ink)', margin: '0 0 6px' }}>
                  {activeGameMeta.name}
                </h3>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column' }}>
                <div className="passport-game-meta-row">
                  <span style={{ color: 'var(--mute)' }}>Skill Rating:</span>
                  <strong>{activePassport ? activePassport.skill_rating : 1200} MMR</strong>
                </div>
                <div className="passport-game-meta-row">
                  <span style={{ color: 'var(--mute)' }}>Puntos de Temporada:</span>
                  <strong style={{ color: 'var(--orange)' }}>+{activePassport ? activePassport.season_points : 0} SP</strong>
                </div>
                <div className="passport-game-meta-row">
                  <span style={{ color: 'var(--mute)' }}>Récord Oficial:</span>
                  <span>{activePassport ? `${activePassport.wins}V - ${activePassport.losses}D` : '0V - 0D'}</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px', marginTop: '4px' }}>
                <button
                  type="button"
                  onClick={() => handleSelectGameIdx(activeGameIdx > 0 ? activeGameIdx - 1 : GAME_LIST.length - 1)}
                  className="btn-pill-light"
                  style={{ padding: '6px 10px', fontSize: '11px', fontWeight: 800 }}
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchGame(activeGameId)}
                  className="btn-pill-3d btn-pill-primary"
                  style={{ flex: 1, padding: '6px 12px', fontSize: '11.5px', fontWeight: 800, gap: '6px' }}
                >
                  JUGAR DUELO ➔
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectGameIdx(activeGameIdx < GAME_LIST.length - 1 ? activeGameIdx + 1 : 0)}
                  className="btn-pill-light"
                  style={{ padding: '6px 10px', fontSize: '11px', fontWeight: 800 }}
                >
                  ›
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ── COLUMNA DERECHA: Historial de Duelos con Desplazamiento Interno ── */}
        <div className="hero-card passport-history-column">
          <div className="passport-history-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <h3 style={{ fontSize: '15px', fontWeight: 900, color: 'var(--ink)', margin: 0 }}>
                Historial de Duelos Recientes
              </h3>
              <span style={{ fontSize: '10px', color: 'var(--mute)', background: 'var(--pill-light)', padding: '2px 8px', borderRadius: '999px', border: '1px solid var(--line)' }}>
                Arbitraje en Servidor
              </span>
            </div>

            {/* Filtros */}
            <div style={{ display: 'flex', gap: '4px' }}>
              <button
                onClick={() => setFilter('ALL')}
                className={`nav-link ${filter === 'ALL' ? 'active' : ''}`}
                style={{ padding: '3px 10px', fontSize: '11px' }}
              >
                Todos ({matches.length})
              </button>
              <button
                onClick={() => setFilter('WINS')}
                className={`nav-link ${filter === 'WINS' ? 'active' : ''}`}
                style={{ padding: '3px 10px', fontSize: '11px' }}
              >
                Victorias ({matches.filter((m) => m.isWinner).length})
              </button>
              <button
                onClick={() => setFilter('LOSSES')}
                className={`nav-link ${filter === 'LOSSES' ? 'active' : ''}`}
                style={{ padding: '3px 10px', fontSize: '11px' }}
              >
                Derrotas ({matches.filter((m) => !m.isWinner).length})
              </button>
            </div>
          </div>

          {/* Lista de Partidas */}
          <div className="passport-history-scroll">
            {!user ? (
              <div style={{ textAlign: 'center', padding: '32px 14px' }}>
                <p style={{ color: 'var(--mute)', fontSize: '12.5px', marginBottom: '12px' }}>Inicia sesión para consultar tu historial de combates.</p>
                <button className="btn-pill-3d btn-pill-primary" onClick={onOpenAuth} style={{ padding: '6px 18px', fontSize: '12px' }}>
                  Iniciar Sesión
                </button>
              </div>
            ) : isLoading ? (
              <div style={{ textAlign: 'center', padding: '32px', color: 'var(--mute)', fontSize: '12px' }}>
                Cargando registros de combate...
              </div>
            ) : filteredMatches.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 16px', background: 'rgba(255,255,255,0.4)', borderRadius: '14px', border: '1px dashed var(--line)' }}>
                <div style={{ fontSize: '26px', marginBottom: '4px' }}>⚔️</div>
                <h4 style={{ fontSize: '14px', fontWeight: 800, margin: '0 0 4px' }}>Sin duelos registrados</h4>
                <p style={{ fontSize: '11.5px', color: 'var(--mute)', marginBottom: '14px' }}>Empareja con un rival para sumar tus primeros Season Points.</p>
                <button className="btn-pill-3d btn-pill-primary" onClick={() => onLaunchGame(activeGameId)} style={{ padding: '6px 16px', fontSize: '12px' }}>
                  Buscar Duelo Ahora
                </button>
              </div>
            ) : (
              filteredMatches.map((match) => {
                const gMeta = GAME_NAMES[match.gameId] || { name: match.gameId, badge: 'ESPORTS', color: 'var(--orange)' };
                return (
                  <div key={match.id} className={`passport-match-row ${match.isWinner ? 'ganada' : ''}`}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: '160px' }}>
                      <div style={{
                        padding: '3px 8px',
                        borderRadius: '6px',
                        fontWeight: 900,
                        fontSize: '10px',
                        letterSpacing: '0.4px',
                        background: match.isWinner ? 'var(--orange)' : 'var(--ink-soft)',
                        color: 'var(--on-dark)',
                      }}>
                        {match.isWinner ? 'VICTORIA' : 'DERROTA'}
                      </div>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--ink)' }}>{gMeta.name}</div>
                        <div style={{ fontSize: '10.5px', color: 'var(--mute)' }} suppressHydrationWarning>
                          {formatTimeAgo(match.createdAt)} • {match.durationSeconds}s
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '130px' }}>
                      <div style={{
                        width: '24px',
                        height: '24px',
                        borderRadius: '50%',
                        background: 'var(--pill-light)',
                        border: '1px solid var(--line)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '10px',
                        fontWeight: 800,
                      }}>
                        {match.opponent.username.slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--ink)' }}>@{match.opponent.username}</div>
                      </div>
                    </div>

                    <div style={{ minWidth: '110px', textAlign: 'center' }}>
                      <div style={{ fontSize: '14.5px', fontWeight: 900, color: 'var(--ink)', fontFamily: 'monospace' }}>
                        {match.myScore} <span style={{ color: 'var(--mute)', fontSize: '11px' }}>vs</span> {match.opponentScore}
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <div style={{
                        fontSize: '11.5px',
                        fontWeight: 800,
                        color: match.isWinner ? 'var(--orange)' : 'var(--ink-soft)',
                        background: 'var(--pill-light)',
                        padding: '3px 9px',
                        borderRadius: '999px',
                        border: '1px solid var(--line)',
                      }}>
                        +{match.pointsDelta} SP
                      </div>
                      <div
                        title={`Partida arbitrada en servidor. Semilla: ${match.seed}`}
                        style={{
                          fontSize: '10.5px',
                          color: 'var(--success)',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '3px',
                        }}
                      >
                        <IconEscudo size={12} /> Verificada
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════════
          VISTA MÓVIL (block md:hidden): Formato compacto con burbujas
          ══════════════════════════════════════════════════════════ */}
      <div className="block md:hidden space-y-2.5 pb-2">
        {/* 1. Tarjeta de Piloto Compacta */}
        <section className="bg-white rounded-2xl p-3 border border-[#eae3d6] shadow-xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#f0621a] to-[#ffa066] text-white flex items-center justify-center font-black text-sm shadow-xs ring-2 ring-[#f0621a]/20">
                {user ? user.username.slice(0, 2).toUpperCase() : <IconPerfil size={16} />}
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-sm font-black text-stone-900 leading-tight">
                    {user ? user.username : 'Pasaporte Invitado'}
                  </h2>
                  {user?.is_verified ? (
                    <span className="text-[8.5px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200 px-1.5 py-0.2 rounded-full">
                      ✓ Verificado
                    </span>
                  ) : (
                    <span className="text-[8.5px] font-bold bg-stone-100 text-stone-600 px-1.5 py-0.2 rounded-full">
                      Oficial
                    </span>
                  )}
                </div>
                <span className="text-[10px] text-stone-500 font-semibold block leading-tight">
                  {user ? `ID: ${user.id.slice(0, 8)}` : 'Modo Invitado'}
                </span>
              </div>
            </div>

            <span className="text-[9.5px] font-extrabold px-2 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200">
              Temporada 1
            </span>
          </div>

          {/* Estadísticas en Trio Compactas */}
          <div className="grid grid-cols-3 gap-1.5 pt-1.5 border-t border-[#f3eee7] text-center">
            <div className="bg-[#fcfaf7] py-1 px-1.5 rounded-lg border border-[#efe9de]">
              <span className="block text-[8px] uppercase tracking-wider font-extrabold text-[#948b80]">Puntos</span>
              <span className="font-black text-[#f0621a] text-[11px] font-mono block">+{totalSeasonPoints} SP</span>
            </div>
            <div className="bg-[#fcfaf7] py-1 px-1.5 rounded-lg border border-[#efe9de]">
              <span className="block text-[8px] uppercase tracking-wider font-extrabold text-[#948b80]">Win Rate</span>
              <span className="font-bold text-[#23201d] text-[11px] font-mono block">{winRate}%</span>
            </div>
            <div className="bg-[#fcfaf7] py-1 px-1.5 rounded-lg border border-[#efe9de]">
              <span className="block text-[8px] uppercase tracking-wider font-extrabold text-[#948b80]">Duelos</span>
              <span className="font-bold text-[#1e7845] text-[10px] font-mono block truncate">{totalMatches} ({totalWins}V)</span>
            </div>
          </div>
        </section>

        {/* 2. Selector Horizontal de Disciplinas */}
        <section className="space-y-1">
          <div className="flex items-center justify-between px-1">
            <span className="text-[9.5px] font-black tracking-wider uppercase text-stone-500">
              Disciplinas ({activeGameIdx + 1}/4)
            </span>
            <span className="text-[9px] font-extrabold text-[#f0621a] uppercase">
              {activeGameMeta.name}
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 pt-0.5 -mx-3.5 px-3.5 snap-x">
            {GAME_LIST.map((gid, idx) => {
              const meta = GAME_NAMES[gid] || { name: gid };
              const isActive = idx === activeGameIdx;
              return (
                <button
                  key={gid}
                  type="button"
                  onClick={() => handleSelectGameIdx(idx)}
                  className={`tap-press shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-tight shadow-xs flex items-center gap-1.5 transition cursor-pointer border ${
                    isActive
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-700 border-[#eae3d6] hover:bg-stone-50'
                  }`}
                >
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#f0621a]" />}
                  {meta.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Burbujas Emergentes: Rango & MMR y Filtro Combates */}
        <section className="grid grid-cols-2 gap-2 pt-0.5">
          {/* Burbuja 1: Rango & MMR */}
          <button
            type="button"
            onClick={() => setIsRankModalOpen(true)}
            className="bg-white border border-[#eae3d6] hover:border-[#f0621a]/40 rounded-2xl p-2.5 flex items-center justify-between shadow-xs tap-press cursor-pointer text-left transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-orange-50 text-orange-600 border border-orange-200/80 flex items-center justify-center font-black text-xs shrink-0">
                🎯
              </div>
              <div className="truncate">
                <span className="text-[10px] font-black uppercase tracking-wider text-stone-900 block leading-tight truncate">
                  Rango & MMR
                </span>
                <span className="text-[9px] text-[#f0621a] font-bold block truncate font-mono">
                  {activePassport ? activePassport.rank_tier : 'BRONZE'} · {activePassport ? activePassport.skill_rating : 1200}
                </span>
              </div>
            </div>
            <span className="text-xs text-stone-400">→</span>
          </button>

          {/* Burbuja 2: Filtro Combates */}
          <button
            type="button"
            onClick={() => setIsFilterModalOpen(true)}
            className="bg-white border border-[#eae3d6] hover:border-[#f0621a]/40 rounded-2xl p-2.5 flex items-center justify-between shadow-xs tap-press cursor-pointer text-left transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center font-black text-xs shrink-0">
                ⚔️
              </div>
              <div className="truncate">
                <span className="text-[10px] font-black uppercase tracking-wider text-stone-900 block leading-tight truncate">
                  Filtros Duelos
                </span>
                <span className="text-[9px] text-stone-500 font-bold block truncate">
                  {filter === 'ALL' ? `Todos (${matches.length})` : filter === 'WINS' ? `Victorias (${matches.filter((m) => m.isWinner).length})` : `Derrotas (${matches.filter((m) => !m.isWinner).length})`}
                </span>
              </div>
            </div>
            <span className="text-xs text-stone-400">→</span>
          </button>
        </section>

        {/* 4. Botón de Acción Directo: Jugar Duelo */}
        <section>
          {user ? (
            <button
              type="button"
              onClick={() => onLaunchGame(activeGameId)}
              className="w-full bg-gradient-to-r from-[#f0621a] via-[#e65c00] to-[#f0621a] text-white py-2.5 px-4 rounded-xl font-black text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-[0_4px_14px_-2px_rgba(240,98,26,0.45)] tap-press border border-[#ffa066]/30 cursor-pointer"
            >
              <span>Jugar Duelo · {activeGameMeta.name}</span>
              <span className="text-sm">➔</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="w-full bg-stone-900 text-white py-2.5 px-4 rounded-xl font-black text-xs tracking-wider uppercase flex items-center justify-center gap-1.5 shadow-sm tap-press cursor-pointer border-0"
            >
              <span>Iniciar Sesión para Competir</span>
              <span className="text-sm">➔</span>
            </button>
          )}
        </section>

        {/* 5. Historial Móvil de Duelos Recientes (A la vista sin scroll forzado) */}
        <section className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black uppercase tracking-wider text-stone-900">
              Historial de Duelos ({filteredMatches.length})
            </h3>
            <span className="text-[9.5px] font-extrabold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              🛡️ Servidor
            </span>
          </div>

          {!user ? (
            <div className="bg-white rounded-2xl p-6 border border-[#eae3d6] text-center space-y-2">
              <p className="text-xs text-stone-500">Inicia sesión para consultar tu historial de combates.</p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="bg-stone-900 text-white px-4 py-1.5 rounded-xl text-xs font-bold cursor-pointer border-0"
              >
                Iniciar Sesión
              </button>
            </div>
          ) : isLoading ? (
            <div className="bg-white rounded-2xl p-6 border border-[#eae3d6] text-center text-xs text-stone-500">
              Cargando registros de combate…
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="bg-white rounded-2xl p-6 border border-[#eae3d6] text-center space-y-2">
              <div className="text-2xl">⚔️</div>
              <h4 className="text-xs font-black text-stone-900">Sin duelos registrados</h4>
              <p className="text-[11px] text-stone-500">Empareja con un rival para sumar tus primeros Season Points.</p>
              <button
                type="button"
                onClick={() => onLaunchGame(activeGameId)}
                className="bg-[#f0621a] text-white px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer border-0"
              >
                Buscar Duelo Ahora
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {filteredMatches.map((match) => {
                const gMeta = GAME_NAMES[match.gameId] || { name: match.gameId, badge: 'ESPORTS', color: 'var(--orange)' };
                return (
                  <article
                    key={match.id}
                    className={`bg-white rounded-xl p-2.5 border shadow-xs flex items-center justify-between gap-2 ${
                      match.isWinner ? 'border-[#f0621a]/30 bg-[#fffdfa]' : 'border-[#eae3d6]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider shrink-0 ${
                        match.isWinner ? 'bg-[#f0621a] text-white' : 'bg-stone-200 text-stone-700'
                      }`}>
                        {match.isWinner ? 'VICTORIA' : 'DERROTA'}
                      </span>
                      <div className="truncate">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-extrabold text-stone-900 truncate">
                            {gMeta.name}
                          </span>
                          <span className="text-[9.5px] font-mono text-stone-500">
                            vs @{match.opponent.username}
                          </span>
                        </div>
                        <span className="text-[9.5px] text-stone-400 block leading-tight" suppressHydrationWarning>
                          {formatTimeAgo(match.createdAt)} · {match.durationSeconds}s
                        </span>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-black text-stone-900 font-mono">
                        {match.myScore} <span className="text-stone-400 text-[10px]">vs</span> {match.opponentScore}
                      </div>
                      <div className="text-[10px] font-black text-[#f0621a] font-mono">
                        +{match.pointsDelta} SP
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* 6. Pie de Página */}
        <footer className="pt-2 pb-4 text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ede7dc] text-stone-600 text-[10px] font-semibold">
            <span className="text-emerald-700 font-bold">🛡️</span>
            <span>Historial auditado y firmado con semilla criptográfica</span>
          </div>
        </footer>
      </div>

      {/* ── MODAL 1: DETALLES DE RANGO Y MMR DE LA DISCIPLINA ── */}
      <PassportRankModal
        isOpen={isRankModalOpen}
        onClose={() => setIsRankModalOpen(false)}
        activeGameMeta={activeGameMeta}
        activeGameId={activeGameId}
        activePassport={activePassport}
        onLaunchGame={onLaunchGame}
      />

      {/* ── MODAL 2: FILTROS DE COMBATE Y AUDITORÍA ── */}
      <PassportFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filter={filter}
        setFilter={setFilter}
        matches={matches}
      />
    </>
  );
}
