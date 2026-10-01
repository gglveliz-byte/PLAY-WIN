'use client';

import React, { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { AuthModal } from '@/components/AuthModal';
import { GameRail, type RailGame } from '@/components/GameRail';
import { GameFocus } from '@/components/GameFocus';
import { LeagueStandings } from '@/components/LeagueStandings';
import { GameLauncherModal } from '@/components/GameLauncherModal';
import { WalletView } from '@/components/WalletView';
import { PassportView } from '@/components/PassportView';
import '@/app/os-rail.css';
import '@/app/os-focus.css';
import '@/app/os-icons.css';
import '@/app/os-detail.css';
import '@/app/os-views.css';
import '@/app/os-compat.css';

const GAMES: RailGame[] = [
  {
    id: 'carreras',
    title: 'Speed Horizon 3D',
    subtitle: 'Carreras 1v1 a alta velocidad en autopista costera.',
    image: '/images/games/carreras.jpg',
    badge: '3D RACING',
  },
  {
    id: 'flapy-flapy',
    title: 'Bati Vuelo 1v1',
    subtitle: 'Duelo arcade de precisión en cavernas oscuras.',
    image: '/images/games/flapy-flapy.jpg',
    badge: 'PRECISION TAP',
  },
  {
    id: 'space',
    title: 'Fuerza Espacial',
    subtitle: 'Batalla de cazas estelares y esquive de asteroides.',
    image: '/images/games/space.jpg',
    badge: 'ARCADE SHMUP',
  },
  {
    id: 'sky',
    title: 'Sky Runner 3D',
    subtitle: 'No caigas al abismo. Gana quien aguanta más tiempo.',
    image: '/images/games/sky.jpg',
    badge: '3D RUNNER',
  },
];

/** Texto gigante translúcido del fondo, uno por pestaña. */
const WATERMARKS: Record<string, string> = {
  games: 'ARENA',
  leagues: 'LIGA',
  passport: 'PILOTO',
  wallet: 'PREMIO',
};

export default function HubPage() {
  const [activeTab, setActiveTab] = useState('games');
  const [user, setUser] = useState<any>(null);
  const [passports, setPassports] = useState<any[]>([]);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [activeGameId, setActiveGameId] = useState<string | null>(null);
  const [selectedGameId, setSelectedGameId] = useState(GAMES[0].id);
  const [refreshKey, setRefreshKey] = useState(0);
  const [lobbyData, setLobbyData] = useState<any>(null);
  const [cargandoLobby, setCargandoLobby] = useState(true);

  useEffect(() => {
    fetchSession();
    try {
      const savedGame = sessionStorage.getItem('playwin_active_game_id');
      if (savedGame) setActiveGameId(savedGame);
    } catch (_) {}
  }, []);

  /**
   * Carga la sala del juego elegido: clasificación de la división, reglas y
   * controles. Antes esto lo pedía el modal al abrirse; ahora se carga solo al
   * cambiar de juego, porque el detalle vive dentro del panel.
   */
  useEffect(() => {
    let vigente = true;
    setCargandoLobby(true);
    fetch(`/api/games/lobby?gameId=${encodeURIComponent(selectedGameId)}`)
      .then((res) => {
        const tipo = res.headers.get('content-type') || '';
        if (!res.ok || !tipo.includes('application/json')) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        // Si el jugador ya cambió de juego, esta respuesta llega tarde: se ignora
        // para que el panel no muestre la división de otro título.
        if (vigente) setLobbyData(data);
      })
      .catch((err) => {
        console.warn('[Lobby] No se pudo cargar la división:', err.message);
        if (vigente) setLobbyData(null);
      })
      .finally(() => {
        if (vigente) setCargandoLobby(false);
      });
    return () => {
      vigente = false;
    };
  }, [selectedGameId, refreshKey]);

  const handleMatchComplete = () => {
    fetchSession();
    setRefreshKey((k) => k + 1);
  };

  const fetchSession = async () => {
    try {
      const res = await fetch('/api/auth/me');
      // Si el servidor devuelve algo que no es JSON (un 502 de un proxy, una
      // página de error), `res.json()` revienta. Se comprueba antes para que el
      // panel siga cargando en modo invitado en lugar de romperse entero.
      const tipo = res.headers.get('content-type') || '';
      if (!res.ok || !tipo.includes('application/json')) {
        console.warn('[Session] Respuesta no válida:', res.status, tipo);
        setUser(null);
        setPassports([]);
        return;
      }
      const data = await res.json();
      if (data.authenticated) {
        setUser(data.user);
        setPassports(data.passports || []);
      } else {
        setUser(null);
        setPassports([]);
      }
    } catch (err) {
      console.error('[Session fetch error]', err);
      setUser(null);
      setPassports([]);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'POST' });
    setUser(null);
    setPassports([]);
  };

  const getPassportForGame = (gameId: string) => passports.find((p) => p.game_id === gameId);

  const totalSeasonPoints = passports.reduce((sum, p) => sum + (p.season_points || 0), 0);
  const totalWins = passports.reduce((sum, p) => sum + (p.wins || 0), 0);

  /**
   * Abre la partida. Ya NO pasa por el modal de la sala: el detalle se ve en el
   * panel, así que este botón lleva directo al duelo.
   */
  const handleLaunchGame = (gameId: string) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }
    setActiveGameId(gameId);
    try {
      sessionStorage.setItem('playwin_active_game_id', gameId);
    } catch (_) {}
  };

  /** Cierra la partida y olvida la arena guardada. */
  const cerrarPartida = () => {
    setActiveGameId(null);
    try {
      sessionStorage.removeItem('playwin_active_game_id');
      sessionStorage.removeItem('playwin_active_arena');
    } catch (_) {}
  };

  const juegoSeleccionado = GAMES.find((g) => g.id === selectedGameId) ?? GAMES[0];

  return (
    <div className="os-shell">
      <div className="os-frame" aria-hidden="true" />

      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
      />

      <div className="os-viewport">
        <span className="os-watermark" aria-hidden="true">
          {WATERMARKS[activeTab] ?? 'ARENA'}
        </span>

        {/* Juegos: ficha del título + detalle de la división, todo en pantalla. */}
        {activeTab === 'games' && (
          <GameFocus
            game={juegoSeleccionado}
            user={user}
            lobbyData={lobbyData}
            cargando={cargandoLobby}
            onLaunch={handleLaunchGame}
            onOpenAuth={() => setIsAuthOpen(true)}
          />
        )}

        {/* Las demás vistas van dentro del panel desplazable del armazón. */}
        {activeTab !== 'games' && (
          <div className="os-panel">
            {activeTab === 'leagues' && (
              <LeagueStandings
                currentUserId={user?.id}
                onLaunchGame={(gId) => handleLaunchGame(gId)}
                refreshKey={refreshKey}
              />
            )}

            {activeTab === 'passport' && (
              <PassportView
                user={user}
                passports={passports}
                onOpenAuth={() => setIsAuthOpen(true)}
                onLaunchGame={(gId) => handleLaunchGame(gId)}
              />
            )}

            {/* La billetera es la única vista que se estira a todo el alto: tiene
                una tabla que aprovecha cualquier espacio extra. */}
            {activeTab === 'wallet' && (
              <div className="llena">
                <WalletView user={user} onOpenAuth={() => setIsAuthOpen(true)} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* El carril sólo tiene sentido en la pestaña de juegos. */}
      {activeTab === 'games' ? (
        <GameRail
          games={GAMES}
          selectedId={selectedGameId}
          onSelect={setSelectedGameId}
          onLaunch={handleLaunchGame}
        />
      ) : (
        <div className="os-rail" aria-hidden="true" />
      )}

      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onSuccess={() => fetchSession()} />

      <GameLauncherModal
        gameId={activeGameId}
        onClose={cerrarPartida}
        onMatchComplete={() => {
          handleMatchComplete();
          cerrarPartida();
        }}
        onRequireAuth={() => setIsAuthOpen(true)}
      />
    </div>
  );
}
