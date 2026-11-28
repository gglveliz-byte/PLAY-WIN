'use client';

import React, { useState, useEffect } from 'react';
import { GAMES, LEAGUE_PRIZE_POOL, PRIZE_SPLIT } from '@playwin/database/constants';
import { IconCerrar } from './UiIcons';

interface StandingMember {
  user_id: string;
  username: string;
  season_points: number;
}

interface LeagueData {
  id?: string;
  game_id?: string;
  season_id?: string;
  standings?: StandingMember[];
}

interface LeagueStandingsProps {
  currentUserId?: string;
  onLaunchGame: (gameId: string) => void;
  refreshKey?: number;
  selectedGameId?: string;
  onSelectGame?: (gameId: string) => void;
}

export function LeagueStandings({
  currentUserId,
  onLaunchGame,
  refreshKey,
  selectedGameId,
  onSelectGame,
}: LeagueStandingsProps) {
  const [selectedGame, setSelectedGame] = useState(selectedGameId || 'carreras');
  const [leagueData, setLeagueData] = useState<LeagueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPrizeModalOpen, setIsPrizeModalOpen] = useState(false);
  const [isRulesModalOpen, setIsRulesModalOpen] = useState(false);

  useEffect(() => {
    if (selectedGameId && selectedGameId !== selectedGame) {
      setSelectedGame(selectedGameId);
    }
  }, [selectedGameId]);

  useEffect(() => {
    fetchLeague(selectedGame);
  }, [selectedGame, refreshKey]);

  const handleGameChange = (gameId: string) => {
    setSelectedGame(gameId);
    if (onSelectGame) {
      onSelectGame(gameId);
    }
  };

  const fetchLeague = async (gameId: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leagues?gameId=${encodeURIComponent(gameId)}`);
      const data = await res.json();
      if (data.success) {
        setLeagueData(data.league);
      }
    } catch (err) {
      console.error('[League fetch error]', err);
    } finally {
      setLoading(false);
    }
  };

  const standings: StandingMember[] = leagueData?.standings || [];
  const currentGameObj = GAMES.find((g) => g.id === selectedGame) || GAMES[0];

  return (
    <>
      {/* ══════════════════════════════════════════════════════════
          VISTA DESKTOP (hidden md:block): Consola eSports completa
          ══════════════════════════════════════════════════════════ */}
      <div className="hidden md:block hero-card league-card">
        <div className="league-header">
          <div>
            <span style={{ fontSize: '10.5px', fontWeight: 800, color: 'var(--orange)', letterSpacing: '1.2px', textTransform: 'uppercase' }}>
              MICRO-LIGAS SEMANALES CERRADAS
            </span>
            <h2 style={{ fontSize: '22px', fontWeight: 900, color: 'var(--ink)', margin: '1px 0' }}>
              Tabla de Posición Oficial (Grupo de 10)
            </h2>
            <p style={{ fontSize: '12px', color: 'var(--mute)' }}>
              Bolsa de premios semanal: <strong>${LEAGUE_PRIZE_POOL.toFixed(2)} USD</strong> (${PRIZE_SPLIT[1].toFixed(2)} al 1º, ${PRIZE_SPLIT[2].toFixed(2)} al 2º, ${PRIZE_SPLIT[3].toFixed(2)} al 3º)
            </p>
          </div>

          {/* Selector de Juego Desktop */}
          <div style={{ display: 'flex', gap: '5px', background: 'var(--pill-light)', padding: '3px', borderRadius: '999px', border: '1px solid var(--line)' }}>
            {GAMES.map((g) => (
              <button
                key={g.id}
                onClick={() => handleGameChange(g.id)}
                className={`nav-link ${selectedGame === g.id ? 'active' : ''}`}
                style={{ fontSize: '11.5px', padding: '5px 12px' }}
              >
                {g.name}
              </button>
            ))}
          </div>
        </div>

        {/* Tarjeta Oficial de Premios Semanales */}
        <div className="league-banner-box">
          <div className="league-banner-overlay">
            <div>
              <span style={{ fontSize: '10.5px', fontWeight: 900, color: 'var(--orange)', letterSpacing: '0.8px', textTransform: 'uppercase' }}>
                BOLSA DE PREMIOS GARANTIZADA: ${LEAGUE_PRIZE_POOL.toFixed(2)} USD
              </span>
              <div style={{ color: 'var(--ink)', fontSize: '14px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginTop: '2px' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--orange)' }}>
                  🏆 1º Puesto: ${PRIZE_SPLIT[1].toFixed(2)} USD
                </span>
                <span style={{ color: 'var(--mute)' }}>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--ink)' }}>
                  🏆 2º Puesto: ${PRIZE_SPLIT[2].toFixed(2)} USD
                </span>
                <span style={{ color: 'var(--mute)' }}>•</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--ink)' }}>
                  🏆 3º Puesto: ${PRIZE_SPLIT[3].toFixed(2)} USD
                </span>
              </div>
            </div>
            <div style={{
              background: 'var(--pill-light)',
              color: 'var(--ink-soft)',
              fontSize: '11px',
              fontWeight: 800,
              padding: '5px 14px',
              borderRadius: '999px',
              border: '1px solid var(--line)',
            }}>
              ✓ Se acumula en tu billetera · Solicita retiro al medio que desees
            </div>
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '30px', color: 'var(--mute)', fontSize: '13px' }}>
            Cargando clasificación de la liga en tiempo real...
          </div>
        ) : (
          <div className="league-table-scroll">
            <table className="league-table">
              <thead>
                <tr>
                  <th>POS</th>
                  <th>JUGADOR</th>
                  <th>SEASON POINTS</th>
                  <th>PREMIO ESTIMADO</th>
                  <th style={{ textAlign: 'right' }}>ACCIÓN</th>
                </tr>
              </thead>
              <tbody>
                {standings.map((member, idx) => {
                  const isMe = member.user_id === currentUserId;
                  const rank = idx + 1;
                  const importePremio = (PRIZE_SPLIT as Record<number, number>)[rank];
                  const prize = importePremio ? `$${importePremio.toFixed(2)} USD (${rank}º)` : '-';

                  return (
                    <tr
                      key={member.user_id}
                      style={{
                        background: isMe ? 'rgba(210, 105, 26, 0.08)' : 'transparent',
                        fontWeight: isMe ? 800 : 500,
                      }}
                    >
                      <td>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '26px',
                          height: '26px',
                          borderRadius: '50%',
                          background: rank <= 3 ? 'var(--ink)' : 'var(--pill-light)',
                          color: rank <= 3 ? 'var(--on-dark)' : 'var(--ink)',
                          fontSize: '12px',
                          fontWeight: 800,
                        }}>
                          {rank}
                        </span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '30px',
                            height: '30px',
                            borderRadius: '50%',
                            background: isMe ? 'var(--orange)' : 'var(--pill-light)',
                            color: isMe ? 'var(--on-dark)' : 'var(--ink)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '11px',
                            border: '1px solid var(--line)',
                          }}>
                            {(member.username || 'P').slice(0, 2).toUpperCase()}
                          </div>
                          <span>{member.username} {isMe && <span style={{ color: 'var(--orange)', fontSize: '11px' }}>(Tú)</span>}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--orange)', fontWeight: 800 }}>
                        +{member.season_points} SP
                      </td>
                      <td style={{ fontWeight: 700, color: rank <= 3 ? 'var(--ink)' : 'var(--mute)' }}>
                        {prize}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {isMe ? (
                          <button
                            onClick={() => onLaunchGame(selectedGame)}
                            className="btn-pill-3d btn-pill-primary"
                            style={{ padding: '6px 14px', fontSize: '12px' }}
                          >
                            Sumar +100 SP ➔
                          </button>
                        ) : (
                          <span style={{ color: 'var(--mute)', fontSize: '12px' }}>Rival activo</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════
          VISTA MÓVIL (block md:hidden): Formato compacto con burbujas
          ══════════════════════════════════════════════════════════ */}
      <div className="block md:hidden space-y-2.5 pb-2">
        {/* 1. Encabezado Móvil Ultra Compacto */}
        <section className="bg-white rounded-2xl p-3 border border-[#eae3d6] shadow-xs space-y-1.5">
          <div className="flex items-center justify-between gap-1">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#fbf6ef] border border-[#f0e4d2] text-[#f0621a] text-[9.5px] font-extrabold uppercase tracking-wider">
              🏆 Micro-Liga Semanal · Grupo de 10
            </span>
            <span className="text-[9.5px] font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-mono">
              Bolsa $25 USD
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <h1 className="text-lg font-black tracking-tight text-[#141210] uppercase italic leading-tight">
              Tabla de Posición Oficial
            </h1>
            <span className="text-[10px] font-extrabold text-[#f0621a] font-mono">
              Top 3 Premia
            </span>
          </div>
        </section>

        {/* 2. Selector Horizontal de Disciplinas */}
        <section className="space-y-1">
          <div className="flex items-center justify-between px-1">
            <span className="text-[9.5px] font-black tracking-wider uppercase text-stone-500">
              Disciplinas 1v1
            </span>
            <span className="text-[9px] font-extrabold text-[#f0621a] uppercase">
              {currentGameObj.name}
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5 pt-0.5 -mx-3.5 px-3.5 snap-x">
            {GAMES.map((g) => {
              const isActive = selectedGame === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleGameChange(g.id)}
                  className={`tap-press shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold tracking-tight shadow-xs flex items-center gap-1.5 transition cursor-pointer border ${
                    isActive
                      ? 'bg-stone-900 text-white border-stone-900'
                      : 'bg-white text-stone-700 border-[#eae3d6] hover:bg-stone-50'
                  }`}
                >
                  {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#f0621a]" />}
                  {g.name}
                </button>
              );
            })}
          </div>
        </section>

        {/* 3. Burbujas Emergentes: Bolsa & Podio ($25) y Reglas de Liga */}
        <section className="grid grid-cols-2 gap-2 pt-0.5">
          {/* Burbuja 1: Bolsa & Podio ($25.00 USD) */}
          <button
            type="button"
            onClick={() => setIsPrizeModalOpen(true)}
            className="bg-white border border-[#eae3d6] hover:border-[#f0621a]/40 rounded-2xl p-2.5 flex items-center justify-between shadow-xs tap-press cursor-pointer text-left transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 border border-amber-200/80 flex items-center justify-center font-black text-xs shrink-0">
                🏆
              </div>
              <div className="truncate">
                <span className="text-[10px] font-black uppercase tracking-wider text-stone-900 block leading-tight truncate">
                  Bolsa & Podio
                </span>
                <span className="text-[9px] text-[#f0621a] font-bold block truncate font-mono">
                  $25 USD (Top 3)
                </span>
              </div>
            </div>
            <span className="text-xs text-stone-400">→</span>
          </button>

          {/* Burbuja 2: Reglas de Liga & Desempate */}
          <button
            type="button"
            onClick={() => setIsRulesModalOpen(true)}
            className="bg-white border border-[#eae3d6] hover:border-[#f0621a]/40 rounded-2xl p-2.5 flex items-center justify-between shadow-xs tap-press cursor-pointer text-left transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 border border-blue-200/80 flex items-center justify-center font-black text-xs shrink-0">
                🛡️
              </div>
              <div className="truncate">
                <span className="text-[10px] font-black uppercase tracking-wider text-stone-900 block leading-tight truncate">
                  Reglas de Liga
                </span>
                <span className="text-[9px] text-stone-500 font-bold block truncate">
                  Sharding & SP
                </span>
              </div>
            </div>
            <span className="text-xs text-stone-400">→</span>
          </button>
        </section>

        {/* 4. Tabla Móvil de Posiciones (Directa en pantalla sin scroll excesivo) */}
        <section className="space-y-2">
          {loading ? (
            <div className="bg-white rounded-2xl p-8 border border-[#eae3d6] text-center text-xs text-stone-500">
              Cargando clasificación de la liga en tiempo real…
            </div>
          ) : standings.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 border border-[#eae3d6] text-center text-xs text-stone-500">
              Aún no hay partidas disputadas en esta liga.
            </div>
          ) : (
            <div className="space-y-2">
              {/* Tarjeta del Puesto 1 (Líder) */}
              {standings.slice(0, 1).map((member) => {
                const isMe = member.user_id === currentUserId;
                return (
                  <article
                    key={member.user_id}
                    className="bg-gradient-to-r from-[#fff3e7] via-[#fffbf6] to-[#ffffff] border-2 border-[#f0621a]/40 rounded-2xl p-3 shadow-xs relative overflow-hidden"
                  >
                    <div className="flex items-center justify-between mb-2 pb-2 border-b border-[#f0621a]/15">
                      <div className="flex items-center gap-1.5">
                        <span className="w-5 h-5 rounded-full bg-stone-900 text-white font-black text-xs flex items-center justify-center shadow-xs">
                          1
                        </span>
                        <span className="text-[9.5px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#f0621a] text-white tracking-wider">
                          {isMe ? '¡Eres el Líder!' : '¡Líder de la Liga!'}
                        </span>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] font-bold text-stone-500 block leading-none">Premio Estimado</span>
                        <span className="text-xs font-black text-stone-900 font-mono">${PRIZE_SPLIT[1].toFixed(2)} USD (1º)</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-[#f0621a] text-white flex items-center justify-center font-black text-xs shrink-0 ring-2 ring-[#f0621a]/30 shadow-xs">
                          {(member.username || 'P').slice(0, 2).toUpperCase()}
                        </div>
                        <div className="truncate">
                          <div className="flex items-center gap-1">
                            <span className="text-xs font-extrabold text-stone-900 truncate">
                              {member.username}
                            </span>
                            {isMe && (
                              <span className="text-[9px] font-bold text-[#f0621a] bg-[#f0621a]/10 px-1 rounded">
                                Tú
                              </span>
                            )}
                          </div>
                          <div className="text-xs font-black text-[#f0621a] mt-0.5 flex items-center gap-1 font-mono">
                            <span>+{member.season_points} SP</span>
                            <span className="text-[9px] font-bold text-stone-400">Season Points</span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onLaunchGame(selectedGame)}
                        className="tap-press shrink-0 bg-[#f0621a] hover:bg-[#d94f0e] active:bg-[#cc4e00] text-white px-3 py-1.5 rounded-xl text-xs font-black shadow-sm flex items-center gap-1 transition cursor-pointer border-0"
                      >
                        <span>Sumar +100 SP</span>
                        <span className="text-sm">→</span>
                      </button>
                    </div>
                  </article>
                );
              })}

              {/* Puestos 2 y 3 (Podio con premios) */}
              {standings.slice(1, 3).map((member, idx) => {
                const rank = idx + 2;
                const isMe = member.user_id === currentUserId;
                const prize = (PRIZE_SPLIT as Record<number, number>)[rank];

                return (
                  <article
                    key={member.user_id}
                    className={`bg-white rounded-xl p-2.5 border shadow-xs flex items-center justify-between ${
                      isMe ? 'border-[#f0621a]/40 bg-[#fffbf7]' : 'border-[#eae3d6]'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-stone-900 text-white font-extrabold text-xs flex items-center justify-center shrink-0">
                        {rank}
                      </span>
                      <div className="w-7 h-7 rounded-full bg-stone-200 text-stone-700 flex items-center justify-center font-bold text-[10px] shrink-0">
                        {(member.username || 'P').slice(0, 2).toUpperCase()}
                      </div>
                      <div className="truncate">
                        <span className="text-xs font-bold text-stone-900 truncate block">
                          {member.username} {isMe && <span className="text-[#f0621a]">(Tú)</span>}
                        </span>
                        <span className="text-[9.5px] font-medium text-stone-400">
                          {isMe ? 'Tu posición' : 'Rival activo'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-black text-[#f0621a] font-mono">+{member.season_points} SP</div>
                      <div className="text-[10px] font-bold text-stone-700 font-mono">
                        ${prize.toFixed(2)} USD <span className="text-stone-400 font-medium">({rank}º)</span>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Puestos 4 a 10 (Resto de la división) */}
              {standings.length > 3 && (
                <div className="bg-white/90 rounded-2xl border border-[#eae3d6] divide-y divide-[#f2eee7] overflow-hidden shadow-xs">
                  {standings.slice(3, 10).map((member, idx) => {
                    const rank = idx + 4;
                    const isMe = member.user_id === currentUserId;

                    return (
                      <div
                        key={member.user_id}
                        className={`flex items-center justify-between p-2.5 ${isMe ? 'bg-[#fff7ee]' : ''}`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs font-black text-stone-400 w-4 text-center">
                            {rank}
                          </span>
                          <div className="w-6 h-6 rounded-full bg-stone-100 text-stone-600 font-bold text-[9px] flex items-center justify-center">
                            {(member.username || 'P').slice(0, 2).toUpperCase()}
                          </div>
                          <span className="text-xs font-semibold text-stone-800">
                            {member.username} {isMe && <span className="text-[#f0621a] font-bold">(Tú)</span>}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-bold text-stone-800 font-mono">
                            +{member.season_points} SP
                          </span>
                          <span className="text-[9.5px] text-stone-400 block font-mono">$0.00</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 5. Pie de Página */}
        <footer className="pt-2 pb-4 text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#ede7dc] text-stone-600 text-[10px] font-semibold">
            <span className="text-emerald-700 font-bold">🛡️</span>
            <span>Arbitraje y verificación en servidor 100% segura</span>
          </div>
        </footer>
      </div>

      {/* ── MODAL 1: BOLSA DE PREMIOS Y PODIO SEMANAL ── */}
      {isPrizeModalOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-start justify-center p-3 pt-3 sm:pt-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setIsPrizeModalOpen(false)}
        >
          <div
            className="bg-[#fcfaf7] w-full max-w-md rounded-3xl border border-[#e4dcce] shadow-2xl p-4 space-y-3.5 max-h-[88vh] overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-top-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera */}
            <div className="flex items-center justify-between border-b border-[#eae3d6] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-amber-100/80 text-amber-900 flex items-center justify-center font-bold text-sm">
                  🏆
                </span>
                <div>
                  <h3 className="text-sm font-black text-stone-900 leading-tight">
                    Bolsa de Premios Semanal
                  </h3>
                  <span className="text-[10px] text-stone-500 font-semibold block">
                    Micro-Liga Cerrada · Temporada Oficial
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPrizeModalOpen(false)}
                className="w-7 h-7 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition cursor-pointer border-0"
              >
                <IconCerrar size={12} grosor={2.5} />
              </button>
            </div>

            {/* Total garantizado */}
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/80 rounded-2xl p-3 text-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-900 block">
                Bolsa Garantizada de la División
              </span>
              <span className="text-2xl font-black text-[#f0621a] font-mono block">
                ${LEAGUE_PRIZE_POOL.toFixed(2)} USD
              </span>
              <span className="text-[9.5px] text-stone-600 font-medium block mt-0.5">
                Distribuida automáticamente cada domingo a las 23:59 UTC
              </span>
            </div>

            {/* Podio detallado 3 puestos */}
            <div className="space-y-2">
              <div className="bg-white border-2 border-amber-400 rounded-2xl p-3 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">🥇</span>
                  <div>
                    <span className="text-xs font-black text-stone-900 block">1º Puesto · Campeón</span>
                    <span className="text-[9.5px] text-amber-700 font-bold block">60% de la Bolsa</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-base font-black text-stone-900 font-mono">
                    ${PRIZE_SPLIT[1].toFixed(2)}
                  </span>
                  <span className="text-[9px] text-stone-400 block font-bold">USD</span>
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-2.5 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg">🥈</span>
                  <div>
                    <span className="text-xs font-black text-stone-900 block">2º Puesto · Subcampeón</span>
                    <span className="text-[9.5px] text-stone-500 font-semibold block">28% de la Bolsa</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-stone-900 font-mono">
                    ${PRIZE_SPLIT[2].toFixed(2)}
                  </span>
                  <span className="text-[9px] text-stone-400 block font-bold">USD</span>
                </div>
              </div>

              <div className="bg-white border border-stone-200 rounded-2xl p-2.5 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2.5">
                  <span className="text-lg">🥉</span>
                  <div>
                    <span className="text-xs font-black text-stone-900 block">3º Puesto · Podio</span>
                    <span className="text-[9.5px] text-stone-500 font-semibold block">12% de la Bolsa</span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-stone-900 font-mono">
                    ${PRIZE_SPLIT[3].toFixed(2)}
                  </span>
                  <span className="text-[9px] text-stone-400 block font-bold">USD</span>
                </div>
              </div>
            </div>

            {/* Garantía de Retiro */}
            <div className="flex items-center gap-2 text-[10.5px] font-semibold text-stone-700 bg-emerald-50/80 rounded-2xl p-2.5 border border-emerald-200/60">
              <span className="text-emerald-700 font-black text-sm">✓</span>
              <span className="leading-tight">
                Se acumula en tu billetera. Solicita retiro instantáneo al medio que desees (PayPal o pasarela).
              </span>
            </div>

            {/* Botón de cierre */}
            <button
              type="button"
              onClick={() => setIsPrizeModalOpen(false)}
              className="w-full bg-stone-900 hover:bg-stone-800 text-white py-2 rounded-xl text-xs font-bold tap-press cursor-pointer border-0"
            >
              Entendido
            </button>
          </div>
        </div>
      )}

      {/* ── MODAL 2: REGLAS OFICIALES DE LIGA Y DESEMPATE ── */}
      {isRulesModalOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-start justify-center p-3 pt-3 sm:pt-6 overflow-y-auto animate-in fade-in duration-200"
          onClick={() => setIsRulesModalOpen(false)}
        >
          <div
            className="bg-[#fcfaf7] w-full max-w-md rounded-3xl border border-[#e4dcce] shadow-2xl p-4 space-y-3.5 max-h-[88vh] overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-top-4 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Cabecera */}
            <div className="flex items-center justify-between border-b border-[#eae3d6] pb-2.5">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-blue-100/80 text-blue-900 flex items-center justify-center font-bold text-sm">
                  🛡️
                </span>
                <div>
                  <h3 className="text-sm font-black text-stone-900 leading-tight">
                    Reglas Oficiales de Liga
                  </h3>
                  <span className="text-[10px] text-stone-500 font-semibold block">
                    Competencia de 10 Pilotos · Ciclo Semanal
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsRulesModalOpen(false)}
                className="w-7 h-7 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition cursor-pointer border-0"
              >
                <IconCerrar size={12} grosor={2.5} />
              </button>
            </div>

            {/* Bloques de reglas */}
            <div className="space-y-2 text-xs">
              <div className="bg-white border border-[#eae3d6] rounded-2xl p-2.5">
                <span className="text-[10px] font-black uppercase text-[#f0621a] tracking-wider block mb-0.5">
                  1. Micro-Ligas de 10 Jugadores
                </span>
                <p className="text-stone-700 text-[11px] leading-snug">
                  Compites únicamente contra los 9 rivales asignados en tu grupo según tu nivel de habilidad (MMR). Nadie externo influye en tu clasificación.
                </p>
              </div>

              <div className="bg-white border border-[#eae3d6] rounded-2xl p-2.5">
                <span className="text-[10px] font-black uppercase text-[#f0621a] tracking-wider block mb-0.5">
                  2. Season Points (SP)
                </span>
                <p className="text-stone-700 text-[11px] leading-snug">
                  Cada victoria en duelo 1v1 otorga Season Points directos. Tu posición en la tabla depende exclusivamente de los puntos que acumules durante la semana.
                </p>
              </div>

              <div className="bg-white border border-[#eae3d6] rounded-2xl p-2.5">
                <span className="text-[10px] font-black uppercase text-[#f0621a] tracking-wider block mb-0.5">
                  3. Criterio de Desempate
                </span>
                <p className="text-stone-700 text-[11px] leading-snug">
                  En caso de empate en Season Points, el sistema prioriza el mayor porcentaje de victorias (Win Rate) y la menor cantidad de derrotas acumuladas.
                </p>
              </div>

              <div className="bg-white border border-[#eae3d6] rounded-2xl p-2.5">
                <span className="text-[10px] font-black uppercase text-[#f0621a] tracking-wider block mb-0.5">
                  4. Arbitraje en Servidor (Anti-Cheat)
                </span>
                <p className="text-stone-700 text-[11px] leading-snug">
                  Cada partida es arbitrada de forma autoritativa en el servidor. No hay confianza en el cliente y los resultados son certificados al 100%.
                </p>
              </div>
            </div>

            {/* Botón de cierre */}
            <button
              type="button"
              onClick={() => setIsRulesModalOpen(false)}
              className="w-full bg-stone-900 hover:bg-stone-800 text-white py-2 rounded-xl text-xs font-bold tap-press cursor-pointer border-0"
            >
              Entendido
            </button>
          </div>
        </div>
      )}
    </>
  );
}
