'use client';

import React, { useState, useEffect } from 'react';
import { IconReloj } from './UiIcons';

interface MobileTopBarProps {
  user: { username: string; wallet_balance?: number | string } | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onLogoClick?: () => void;
}

export function MobileTopBar({ user, onOpenAuth, onLogout, onLogoClick }: MobileTopBarProps) {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    const calculateCountdown = () => {
      const now = new Date();
      const nextSunday = new Date();
      nextSunday.setUTCDate(now.getUTCDate() + (7 - now.getUTCDay()) % 7);
      nextSunday.setUTCHours(23, 59, 59, 999);
      if (nextSunday.getTime() <= now.getTime()) {
        nextSunday.setUTCDate(nextSunday.getUTCDate() + 7);
      }

      const diffMs = nextSunday.getTime() - now.getTime();
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffMs / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diffMs / (1000 * 60)) % 60);
      const secs = Math.floor((diffMs / 1000) % 60);

      setTimeLeft(`${days}d ${hours}h ${mins}m ${secs}s`);
    };

    calculateCountdown();
    const interval = setInterval(calculateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  const balance = user?.wallet_balance !== undefined
    ? parseFloat(String(user.wallet_balance)).toFixed(2)
    : '0.00';

  return (
    <header className="sticky top-0 z-40 bg-[#f7f3ec]/95 backdrop-blur-md border-b border-[#eae3d6] px-3.5 pt-2 pb-2">
      {/* Reloj oficial sutil en la parte superior derecha */}
      <div className="flex items-center justify-between text-[10px] font-semibold tracking-tight text-stone-600 mb-1.5 px-0.5">
        <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#d2691a]">
          Temporada Competitiva
        </span>
        <div className="flex items-center gap-1 text-stone-700 font-medium bg-[#ede7dc] px-2 py-0.5 rounded-full text-[9.5px]" suppressHydrationWarning>
          <IconReloj size={10} grosor={2} />
          <span>Cierra en <strong className="text-stone-900 font-bold font-mono">{timeLeft || 'calculando…'}</strong></span>
        </div>
      </div>

      {/* Fila principal: Logotipo REAL y Usuario / Billetera */}
      <div className="flex items-center justify-between gap-2">
        {/* Logotipo REAL oficial de Play Win */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2 text-left tap-press bg-transparent border-0 p-0 cursor-pointer"
        >
          <img
            src="/images/logo.jpg"
            alt="Play Win eSports"
            className="w-8 h-8 rounded-xl object-cover border border-[#d2691a] shadow-xs"
          />
          <div>
            <span className="text-xs font-black tracking-widest uppercase text-stone-900 block leading-none">
              PLAY<span className="text-[#f0621a]">WIN</span>
            </span>
            <span className="text-[8.5px] uppercase font-bold tracking-wider text-[#f0621a] block mt-0.5">
              Esports 1v1
            </span>
          </div>
        </button>

        {/* User Chip & Wallet o Botón de Login */}
        <div className="flex items-center gap-1.5">
          {user ? (
            <>
              <div className="flex items-center bg-white border border-[#e5decfa3] rounded-full pl-1.5 pr-2.5 py-1 shadow-xs gap-2">
                <div className="w-6 h-6 rounded-full bg-[#f0621a] text-white font-black text-[10px] flex items-center justify-center shadow-xs ring-1 ring-[#ffe9dd]">
                  {user.username.slice(0, 2).toUpperCase()}
                </div>
                <div className="flex flex-col text-left">
                  <span className="text-[10px] font-bold text-[#1b1917] leading-none truncate max-w-[75px]">
                    {user.username}
                  </span>
                  <span className="text-[10.5px] font-black text-[#f0621a] leading-tight font-mono">
                    ${balance}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={onLogout}
                aria-label="Cerrar sesión"
                title="Cerrar sesión"
                className="h-7 px-2.5 rounded-full bg-[#ede5d8] active:bg-[#ded4c3] text-stone-700 font-bold text-[10px] flex items-center transition tap-press cursor-pointer border-0"
              >
                Salir
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="bg-gradient-to-r from-[#f0621a] to-[#d94f0e] text-white px-3 py-1.5 rounded-full text-xs font-extrabold shadow-xs tap-press border-0 cursor-pointer uppercase tracking-wider"
            >
              Iniciar Sesión
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
