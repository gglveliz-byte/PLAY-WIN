'use client';

import React, { useState, useEffect } from 'react';
import { Navigation } from '@/components/Navigation';
import { GameRail, type RailGame } from '@/components/GameRail';
import { GameFocus } from '@/components/GameFocus';
import { MobileTopBar } from '@/components/MobileTopBar';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { MobileGameView } from '@/components/MobileGameView';
import { AuthModal } from '@/components/AuthModal';
import { LeagueStandings } from '@/components/LeagueStandings';
import { GameLauncherModal } from '@/components/GameLauncherModal';
import { WalletView } from '@/components/WalletView';
import { PassportView } from '@/components/PassportView';
import '@/app/os-rail.css';
import '@/app/os-focus.css';
import '@/app/os-icons.css';
import '@/app/os-detail.css';
import '@/app/os-views.css';
import '@/app/os-passport.css';
import '@/app/os-wallet.css';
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

  // Sincroniza el estado inicial desde la URL y el caché de sesión local al montar
  useEffect(() => {
    try {
      const cachedUser = localStorage.getItem('playwin_user_cache');
      if (cachedUser) {
        setUser(JSON.parse(cachedUser));
      }
      const cachedPassports = localStorage.getItem('playwin_passports_cache');
      if (cachedPassports) {
        setPassports(JSON.parse(cachedPassports));
      }
    } catch (_) {}

    fetchSession();
    try {
      const savedGame = sessionStorage.getItem('playwin_active_game_id');
      if (savedGame) setActiveGameId(savedGame);
    } catch (_) {}

    const leerRutaUrl = () => {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab');
      if (tabParam && ['games', 'leagues', 'passport', 'wallet'].includes(tabParam)) {
        setActiveTab(tabParam);
      }
      const gameParam = params.get('game');
      if (gameParam && GAMES.some((g) => g.id === gameParam)) {
        setSelectedGameId(gameParam);
      }
      const arenaParam = params.get('arena');
      if (arenaParam && GAMES.some((g) => g.id === arenaParam)) {
        setActiveGameId(arenaParam);
      }
    };

    leerRutaUrl();
    window.addEventListener('popstate', leerRutaUrl);
    return () => window.removeEventListener('popstate', leerRutaUrl);
  }, []);

  // Cambia la pestaña y actualiza la URL en la barra de navegación del navegador
  const handleTabChange = (nuevaTab: string) => {
    setActiveTab(nuevaTab);
    try {
      const params = new URLSearchParams(window.location.search);
      if (nuevaTab === 'games') {
        params.delete('tab');
      } else {
        params.set('tab', nuevaTab);
      }
      const nuevoQuery = params.toString();
      const nuevaUrl = nuevoQuery ? `${window.location.pathname}?${nuevoQuery}` : window.location.pathname;
      window.history.pushState({ tab: nuevaTab }, '', nuevaUrl);
    } catch (_) {}
  };

  // Cambia el juego seleccionado y refleja el parámetro en la URL
  const handleSelectGame = (nuevoGameId: string) => {
    setSelectedGameId(nuevoGameId);
    try {
      const params = new URLSearchParams(window.location.search);
      if (nuevoGameId === GAMES[0].id) {
        params.delete('game');
      } else {
        params.set('game', nuevoGameId);
      }
      const nuevoQuery = params.toString();
      const nuevaUrl = nuevoQuery ? `${window.location.pathname}?${nuevoQuery}` : window.location.pathname;
      window.history.pushState({ game: nuevoGameId }, '', nuevaUrl);
    } catch (_) {}
  };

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
        return;
      }
      const data = await res.json();
      if (data.authenticated) {
        setUser(data.user);
        setPassports(data.passports || []);
        try {
          localStorage.setItem('playwin_user_cache', JSON.stringify(data.user));
          localStorage.setItem('playwin_passports_cache', JSON.stringify(data.passports || []));
        } catch (_) {}
      } else {
        setUser(null);
        setPassports([]);
        try {
          localStorage.removeItem('playwin_user_cache');
          localStorage.removeItem('playwin_passports_cache');
        } catch (_) {}
      }
    } catch (err) {
      console.error('[Session fetch error]', err);
    }
  };

  const handleLogout = async () => {
    await fetch('/api/auth/me', { method: 'POST' });
    setUser(null);
    setPassports([]);
    try {
      localStorage.removeItem('playwin_user_cache');
      localStorage.removeItem('playwin_passports_cache');
      sessionStorage.removeItem('playwin_active_game_id');
      sessionStorage.removeItem('playwin_active_arena');
    } catch (_) {}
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
      const params = new URLSearchParams(window.location.search);
      params.set('arena', gameId);
      window.history.pushState({ arena: gameId }, '', `${window.location.pathname}?${params.toString()}`);
    } catch (_) {}
  };

  /** Cierra la partida y olvida la arena guardada. */
  const cerrarPartida = () => {
    setActiveGameId(null);
    try {
      sessionStorage.removeItem('playwin_active_game_id');
      sessionStorage.removeItem('playwin_active_arena');
      const params = new URLSearchParams(window.location.search);
      params.delete('arena');
      const nuevoQuery = params.toString();
      const nuevaUrl = nuevoQuery ? `${window.location.pathname}?${nuevoQuery}` : window.location.pathname;
      window.history.pushState({}, '', nuevaUrl);
    } catch (_) {}
  };

  const juegoSeleccionado = GAMES.find((g) => g.id === selectedGameId) ?? GAMES[0];

  return (
    <>
      {/* ══════════════════════════════════════════════════════════════════════
          VISTA DESKTOP (PC): Consola eSports completa de pantalla ancha (hidden md:grid)
          ══════════════════════════════════════════════════════════════════════ */}
      <div className={`hidden md:grid os-shell ${activeTab === 'games' ? 'has-rail' : 'no-rail'}`}>
        <div className="os-frame" aria-hidden="true" />

        <Navigation
          activeTab={activeTab}
          setActiveTab={handleTabChange}
          user={user}
          onOpenAuth={() => setIsAuthOpen(true)}
          onLogout={handleLogout}
        />

        <div className="os-viewport">
          <span className="os-watermark" aria-hidden="true">
            {WATERMARKS[activeTab] ?? 'ARENA'}
          </span>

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

          {activeTab !== 'games' && (
            <div className="os-panel">
              {activeTab === 'leagues' && (
                <LeagueStandings
                  currentUserId={user?.id}
                  onLaunchGame={(gId) => handleLaunchGame(gId)}
                  refreshKey={refreshKey}
                  selectedGameId={selectedGameId}
                  onSelectGame={handleSelectGame}
                />
              )}

              {activeTab === 'passport' && (
                <div className="llena">
                  <PassportView
                    user={user}
                    passports={passports}
                    onOpenAuth={() => setIsAuthOpen(true)}
                    onLaunchGame={(gId) => handleLaunchGame(gId)}
                    selectedGameId={selectedGameId}
                    onSelectGame={handleSelectGame}
                  />
                </div>
              )}

              {activeTab === 'wallet' && (
                <div className="llena">
                  <WalletView user={user} onOpenAuth={() => setIsAuthOpen(true)} />
                </div>
              )}
            </div>
          )}
        </div>

        {activeTab === 'games' && (
          <GameRail
            games={GAMES}
            selectedId={selectedGameId}
            onSelect={handleSelectGame}
            onLaunch={handleLaunchGame}
          />
        )}
      </div>

      {/* ══════════════════════════════════════════════════════════════════════
          VISTA MÓVIL (Celular): Experiencia táctil tipo App (block md:hidden)
          ══════════════════════════════════════════════════════════════════════ */}
      <div className="block md:hidden w-full min-h-screen bg-[#f7f3ec] flex flex-col pb-24 relative">
        <MobileTopBar
          user={user}
          onOpenAuth={() => setIsAuthOpen(true)}
          onLogout={handleLogout}
          onLogoClick={() => handleTabChange('games')}
        />

        <main className="flex-1 px-3.5 pt-3 pb-6 space-y-3.5">
          {activeTab === 'games' && (
            <MobileGameView
              games={GAMES}
              selectedGame={juegoSeleccionado}
              onSelectGame={handleSelectGame}
              user={user}
              lobbyData={lobbyData}
              cargandoLobby={cargandoLobby}
              onLaunchGame={handleLaunchGame}
              onOpenAuth={() => setIsAuthOpen(true)}
            />
          )}

          {activeTab === 'leagues' && (
            <LeagueStandings
              currentUserId={user?.id}
              onLaunchGame={(gId) => handleLaunchGame(gId)}
              refreshKey={refreshKey}
              selectedGameId={selectedGameId}
              onSelectGame={handleSelectGame}
            />
          )}

          {activeTab === 'passport' && (
            <PassportView
              user={user}
              passports={passports}
              onOpenAuth={() => setIsAuthOpen(true)}
              onLaunchGame={(gId) => handleLaunchGame(gId)}
              selectedGameId={selectedGameId}
              onSelectGame={handleSelectGame}
            />
          )}

          {activeTab === 'wallet' && (
            <WalletView user={user} onOpenAuth={() => setIsAuthOpen(true)} />
          )}
        </main>

        <MobileBottomNav
          activeTab={activeTab}
          onTabChange={handleTabChange}
        />
      </div>

      {/* Modales Compartidos */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onSuccess={() => fetchSession()} />

      <GameLauncherModal
        gameId={activeGameId}
        onClose={cerrarPartida}
        onMatchComplete={handleMatchComplete}
        onRequireAuth={() => setIsAuthOpen(true)}
      />
    </>
  );
}


