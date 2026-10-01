'use client';

import React, { useState, useEffect } from 'react';
import { ICONOS } from './Icons';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  user: { username: string; wallet_balance?: number | string } | null;
  onOpenAuth: () => void;
  onLogout: () => void;
}

/** Pestañas del panel. El icono lo dibuja Icons.tsx, no la fuente del sistema. */
const TABS = [
  { id: 'games', label: 'Juegos 1v1' },
  { id: 'leagues', label: 'Micro-Ligas' },
  { id: 'passport', label: 'Pasaporte' },
  { id: 'wallet', label: 'Billetera' },
];

/**
 * Barra superior del armazón: marca, pestañas y estado del jugador.
 *
 * Sustituye a la antigua barra pegajosa, que flotaba y tapaba el contenido al
 * desplazar. Aquí vive dentro de la rejilla del panel, así que nunca se solapa.
 */
export function Navigation({ activeTab, setActiveTab, user, onOpenAuth, onLogout }: NavigationProps) {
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

  return (
    <nav className="os-topbar">
      <button type="button" className="os-brand" onClick={() => setActiveTab('games')}>
        <img src="/images/logo.jpg" alt="Play Win eSports" />
        <span>PLAY WIN</span>
      </button>

      <div className="os-tabs" role="tablist">
        {TABS.map((tab) => {
          const Icono = ICONOS[tab.id];
          const activo = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activo}
              className={`os-tab ${activo ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {Icono && <Icono size={17} animado={activo} />}
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="os-right">
        <div className="os-clock" suppressHydrationWarning>
          Cierra en <strong suppressHydrationWarning>{timeLeft}</strong>
        </div>

        {user ? (
          <>
            <div className="os-user">
              <span className="os-avatar">{user.username.slice(0, 2).toUpperCase()}</span>
              <strong>{user.username}</strong>
              <span className="os-saldo">${parseFloat(String(user.wallet_balance ?? 0)).toFixed(2)}</span>
            </div>
            <button className="btn-pill-light" onClick={onLogout} title="Cerrar sesión">
              Salir
            </button>
          </>
        ) : (
          <button className="btn-pill-3d btn-pill-primary" onClick={onOpenAuth}>
            Iniciar Sesión
          </button>
        )}
      </div>
    </nav>
  );
}
