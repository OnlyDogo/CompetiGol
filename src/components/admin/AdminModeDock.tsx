import React from 'react';
import { useApp } from '../../context/AppContext';
import { Icon } from '../ui/Icons';

const SCREEN_LABELS: Record<string, string> = {
  home: 'Inicio',
  explore: 'Explorar',
  rankings: 'Ranking',
  tournaments: 'Torneos',
  'tournament-detail': 'Torneo',
  teams: 'Equipos',
  'create-team': 'Nuevo club',
  'match-detail': 'Partido',
  'public-profile': 'Jugador',
  profile: 'Perfil',
  settings: 'Ajustes',
  'create-match': 'Crear partido',
};

export function AdminModeDock() {
  const { screen, isAdmin, adminMode, setAdminMode, navigate, showToast } = useApp();

  if (!isAdmin || !adminMode || screen === 'admin' || screen === 'login' || screen === 'register') {
    return null;
  }

  const label = SCREEN_LABELS[screen] || 'App';

  return (
    <div
      role="region"
      aria-label="Barra de modo administrador"
      className="fixed bottom-[74px] left-1/2 -translate-x-1/2 z-40 w-[calc(100%-1.5rem)] max-w-[406px] pointer-events-auto"
    >
      <div className="cg-toast-enter rounded-full bg-cg-hero-bg/95 backdrop-blur-md text-white border border-cg-hero-accent/30 shadow-lg pl-3 pr-1.5 py-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-cg-hero-accent shrink-0" />
          <span className="text-[11px] font-bold tracking-wide uppercase text-cg-hero-accent shrink-0">
            Admin
          </span>
          <span className="text-[11px] text-white/75 truncate">{label}</span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => navigate('admin')}
            className="inline-flex items-center gap-1 rounded-full bg-cg-hero-accent text-[#131F18] px-2.5 py-1 text-[11px] font-bold cursor-pointer hover:opacity-90"
          >
            <Icon name="dashboard" size={13} />
            <span>Panel</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setAdminMode(false);
              showToast('Vista de jugador activada.', 'info');
            }}
            title="Salir a vista de jugador"
            aria-label="Salir a vista de jugador"
            className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-white/12 text-white/90 hover:bg-white/20 cursor-pointer"
          >
            <Icon name="visibility_off" size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
