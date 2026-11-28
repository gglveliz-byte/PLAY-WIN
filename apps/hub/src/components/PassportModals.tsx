'use client';

import React from 'react';
import { IconCerrar } from './UiIcons';
import { MatchItem } from './passport-types';

interface RankModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeGameMeta: { badge: string; name?: string };
  activeGameId: string;
  activePassport: any;
  onLaunchGame: (gameId: string) => void;
}

export function PassportRankModal({
  isOpen,
  onClose,
  activeGameMeta,
  activeGameId,
  activePassport,
  onLaunchGame,
}: RankModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-start justify-center p-3 pt-3 sm:pt-6 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#fcfaf7] w-full max-w-md rounded-3xl border border-[#e4dcce] shadow-2xl p-4 space-y-3.5 max-h-[88vh] overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-top-4 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#eae3d6] pb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-orange-100/80 text-orange-900 flex items-center justify-center font-bold text-sm">
              🏆
            </span>
            <div>
              <h3 className="text-sm font-black text-stone-900 leading-tight">
                Detalle de Rango eSports
              </h3>
              <span className="text-[10px] text-stone-500 font-semibold block">
                Ficha Técnica de Disciplina ({activeGameMeta.badge})
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition cursor-pointer border-0"
          >
            <IconCerrar size={12} grosor={2.5} />
          </button>
        </div>

        <div className="bg-gradient-to-r from-orange-50 to-amber-50 border border-orange-200/80 rounded-2xl p-3 text-center space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-orange-900 block">
            División Competitiva
          </span>
          <span className="text-xl font-black text-[#f0621a] tracking-tight block">
            {activePassport ? activePassport.rank_tier : 'BRONZE'}
          </span>
          <span className="text-xs font-mono font-bold text-stone-700 block">
            {activePassport ? activePassport.skill_rating : 1200} MMR
          </span>
        </div>

        <div className="space-y-2 text-xs">
          <div className="bg-white border border-[#eae3d6] rounded-2xl p-2.5 flex items-center justify-between">
            <span className="text-stone-600 font-semibold">Puntos de Temporada</span>
            <span className="font-black text-[#f0621a] font-mono">
              +{activePassport ? activePassport.season_points : 0} SP
            </span>
          </div>

          <div className="bg-white border border-[#eae3d6] rounded-2xl p-2.5 flex items-center justify-between">
            <span className="text-stone-600 font-semibold">Récord de Victorias / Derrotas</span>
            <span className="font-black text-stone-900 font-mono">
              {activePassport ? `${activePassport.wins}V - ${activePassport.losses}D` : '0V - 0D'}
            </span>
          </div>

          <div className="bg-white border border-[#eae3d6] rounded-2xl p-2.5 flex items-center justify-between">
            <span className="text-stone-600 font-semibold">Partidas Totales Disputadas</span>
            <span className="font-bold text-stone-800 font-mono">
              {activePassport ? (activePassport.wins + activePassport.losses) : 0}
            </span>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              onLaunchGame(activeGameId);
            }}
            className="w-full bg-[#f0621a] hover:bg-[#d94f0e] text-white py-2 rounded-xl text-xs font-bold tap-press cursor-pointer border-0"
          >
            Jugar Duelo en esta Disciplina ➔
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-stone-100 hover:bg-stone-200 text-stone-700 py-1.5 rounded-xl text-xs font-semibold cursor-pointer border-0"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

interface FilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filter: 'ALL' | 'WINS' | 'LOSSES';
  setFilter: (f: 'ALL' | 'WINS' | 'LOSSES') => void;
  matches: MatchItem[];
}

export function PassportFilterModal({
  isOpen,
  onClose,
  filter,
  setFilter,
  matches,
}: FilterModalProps) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-xs flex items-start justify-center p-3 pt-3 sm:pt-6 overflow-y-auto animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-[#fcfaf7] w-full max-w-md rounded-3xl border border-[#e4dcce] shadow-2xl p-4 space-y-3.5 max-h-[88vh] overflow-y-auto no-scrollbar animate-in fade-in slide-in-from-top-4 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#eae3d6] pb-2.5">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-blue-100/80 text-blue-900 flex items-center justify-center font-bold text-sm">
              ⚔️
            </span>
            <div>
              <h3 className="text-sm font-black text-stone-900 leading-tight">
                Filtro de Duelos
              </h3>
              <span className="text-[10px] text-stone-500 font-semibold block">
                Selecciona qué partidas deseas consultar
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-stone-200/70 hover:bg-stone-300 text-stone-700 flex items-center justify-center transition cursor-pointer border-0"
          >
            <IconCerrar size={12} grosor={2.5} />
          </button>
        </div>

        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              setFilter('ALL');
              onClose();
            }}
            className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between tap-press cursor-pointer transition ${
              filter === 'ALL'
                ? 'border-[#f0621a] bg-[#fff8f2] shadow-xs'
                : 'border-[#eae3d6] bg-white'
            }`}
          >
            <div>
              <span className="text-xs font-black text-stone-900 block">Todos los Duelos</span>
              <span className="text-[10px] text-stone-500">Historial completo sin filtros</span>
            </div>
            <span className="text-xs font-black font-mono text-[#f0621a]">{matches.length}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFilter('WINS');
              onClose();
            }}
            className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between tap-press cursor-pointer transition ${
              filter === 'WINS'
                ? 'border-[#f0621a] bg-[#fff8f2] shadow-xs'
                : 'border-[#eae3d6] bg-white'
            }`}
          >
            <div>
              <span className="text-xs font-black text-stone-900 block">Solo Victorias</span>
              <span className="text-[10px] text-stone-500">Partidas ganadas oficialmente</span>
            </div>
            <span className="text-xs font-black font-mono text-emerald-600">
              {matches.filter((m) => m.isWinner).length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFilter('LOSSES');
              onClose();
            }}
            className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between tap-press cursor-pointer transition ${
              filter === 'LOSSES'
                ? 'border-[#f0621a] bg-[#fff8f2] shadow-xs'
                : 'border-[#eae3d6] bg-white'
            }`}
          >
            <div>
              <span className="text-xs font-black text-stone-900 block">Solo Derrotas</span>
              <span className="text-[10px] text-stone-500">Duelos donde superaron tu puntaje</span>
            </div>
            <span className="text-xs font-black font-mono text-stone-600">
              {matches.filter((m) => !m.isWinner).length}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-[10.5px] font-semibold text-stone-700 bg-emerald-50/80 rounded-2xl p-2.5 border border-emerald-200/60">
          <span className="text-emerald-700 font-black text-sm">🛡️</span>
          <span className="leading-tight">
            Arbitraje en servidor 100% autoritativo: cero trampas y resultados certificados.
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full bg-stone-900 hover:bg-stone-800 text-white py-2 rounded-xl text-xs font-bold tap-press cursor-pointer border-0"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}
