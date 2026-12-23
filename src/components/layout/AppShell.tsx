import React from 'react';
import { useApp } from '../../context/AppContext';
import { ScreenId } from '../../types';
import { Icon } from '../ui/Icons';
import { AdminModeDock } from '../admin/AdminModeDock';

const NAV_ITEMS: { id: ScreenId; label: string; icon: string }[] = [
  { id: 'home', label: 'Inicio', icon: 'home' },
  { id: 'explore', label: 'Explorar', icon: 'explore' },
  { id: 'rankings', label: 'Ranking', icon: 'emoji_events' },
  { id: 'club', label: 'Club', icon: 'groups' },
  { id: 'profile', label: 'Perfil', icon: 'person' },
];

export function ToastBanner() {
  const { toast, clearToast } = useApp();
  if (!toast) return null;

  const toneClass =
    toast.tone === 'success'
      ? 'bg-cg-secondary-container text-cg-on-secondary-container border-cg-secondary/20'
      : toast.tone === 'error'
        ? 'bg-cg-error-container text-cg-on-error-container border-cg-error/20'
        : 'bg-cg-inverse-surface text-cg-inverse-on-surface border-transparent';

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-[110] w-[calc(100%-2rem)] max-w-[398px] pointer-events-auto"
    >
      <div
        key={toast.id}
        className={`cg-toast-enter rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-sm font-semibold shadow-sm ${toneClass}`}
      >
        <span className="flex items-center gap-2 min-w-0">
          <Icon
            name={
              toast.tone === 'success'
                ? 'check_circle'
                : toast.tone === 'error'
                  ? 'error'
                  : 'info'
            }
            size={18}
            filled={toast.tone !== 'info'}
          />
          <span className="truncate">{toast.text}</span>
        </span>
        <button
          type="button"
          onClick={clearToast}
          aria-label="Cerrar notificación"
          className="shrink-0 opacity-75 hover:opacity-100 cursor-pointer"
        >
          <Icon name="close" size={16} />
        </button>
      </div>
    </div>
  );
}

export function AppShell({
  children,
  showNav = true,
  activeTab,
  noBottomPadding = false,
}: {
  children: React.ReactNode;
  showNav?: boolean;
  activeTab?: ScreenId;
  noBottomPadding?: boolean;
}) {
  const { screen, navDirection, navigate, adminMode } = useApp();
  const rawTab = activeTab ?? screen;
  const currentTab: ScreenId =
    rawTab === 'tournaments' || rawTab === 'tournament-detail'
      ? 'rankings'
      : rawTab === 'teams' || rawTab === 'create-team' || rawTab === 'team-chat'
        ? 'club'
        : rawTab;
  const dockVisible = adminMode && showNav && screen !== 'admin';
  const enterClass =
    navDirection === 'forward'
      ? 'cg-screen-enter-forward'
      : navDirection === 'back'
        ? 'cg-screen-enter-back'
        : 'cg-screen-enter';

  return (
    <div className="min-h-screen bg-cg-surface-container/70 dark:bg-[#050A07] text-cg-on-surface flex justify-center">
      <div className="w-full max-w-[430px] min-h-screen bg-cg-surface relative flex flex-col overflow-x-clip sm:border-x sm:border-cg-outline-variant/60 sm:shadow-sm">
        {/* Main Mobile Content */}
        <main
          key={screen}
          className={`flex-1 min-w-0 ${enterClass} ${
            showNav && !noBottomPadding
              ? dockVisible
                ? 'pb-36'
                : 'pb-24'
              : noBottomPadding
                ? dockVisible
                  ? 'pb-32'
                  : 'pb-20'
                : 'pb-6'
          }`}
        >
          {children}
        </main>

        {/* Contextual Floating Admin Mode Dock */}
        {showNav && <AdminModeDock />}

        {/* Fixed Mobile Bottom Navigation Bar (5 tabs) */}
        {showNav && (
          <nav
            aria-label="Navegación principal"
            className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] z-30 bg-cg-surface-lowest border-t border-cg-outline-variant px-1.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:border-x sm:border-x-cg-outline-variant/60"
          >
            <ul className="grid grid-cols-5 items-center">
              {NAV_ITEMS.map((item) => {
                const isActive = currentTab === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => navigate(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex flex-col items-center gap-1 py-1 transition-colors cursor-pointer ${
                        isActive
                          ? 'text-cg-on-surface'
                          : 'text-cg-on-surface-variant hover:text-cg-on-surface'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center rounded-full px-3.5 py-1 transition-colors ${
                          isActive
                            ? 'cg-nav-pill-active bg-cg-secondary-container text-cg-on-secondary-container'
                            : ''
                        }`}
                      >
                        <Icon name={item.icon} size={20} filled={isActive} />
                      </span>
                      <span className="text-[12px] font-semibold leading-4 truncate max-w-full">
                        {item.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
