import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { AppShell } from '../components/layout/AppShell';
import { GoogleLogo, Icon } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import { Modality, Position } from '../types';

type SectionKey =
  | 'cuenta'
  | 'apariencia'
  | 'privacidad'
  | 'notificaciones'
  | 'ubicacion'
  | 'preferencias'
  | 'pagos'
  | 'ayuda'
  | null;

const POSITIONS: Position[] = ['Arquero', 'Defensa', 'Mediocampista', 'Delantero'];

export function SettingsScreen() {
  const {
    user,
    isAdmin,
    adminMode,
    setAdminMode,
    theme,
    setTheme,
    profile,
    privateUser,
    updateProfileData,
    signInWithGoogle,
    signOutUser,
    deleteMyProfile,
    seedInitialCloudData,
    goBack,
    navigate,
  } = useApp();

  const [openSection, setOpenSection] = useState<SectionKey>('apariencia');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const toggleSection = (key: SectionKey) => {
    setOpenSection((curr) => (curr === key ? null : key));
  };

  const handleConfirmDeleteProfile = async () => {
    if (deleting) return;
    setDeleting(true);
    const ok = await deleteMyProfile();
    setDeleting(false);
    if (ok) {
      setDeleteModalOpen(false);
    }
  };

  return (
    <AppShell activeTab="profile">
      <div className="px-4 pt-4 space-y-5">
        {/* Back Header */}
        <header className="flex items-center gap-3">
          <button
            type="button"
            onClick={goBack}
            aria-label="Volver"
            className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low shrink-0 cursor-pointer"
          >
            <Icon name="arrow_back" size={20} />
          </button>
          <div>
            <h1 className="font-headline text-2xl font-bold tracking-tight text-cg-on-surface">
              Configuración
            </h1>
            <p className="text-xs text-cg-on-surface-variant">
              Cuenta, apariencia y preferencias de partidos.
            </p>
          </div>
        </header>

        <div className="space-y-3">
          {/* Cuenta */}
          <SettingsGroup
            icon="account_circle"
            title="Cuenta"
            subtitle={user ? user.email || 'Conectado con Google' : 'Modo vista previa'}
            open={openSection === 'cuenta'}
            onToggle={() => toggleSection('cuenta')}
          >
            <div className="space-y-3">
              <p className="text-xs text-cg-on-surface-variant leading-relaxed">
                {user
                  ? 'Tu perfil y tus partidos se guardan en tiempo real en la nube con tu cuenta de Google.'
                  : 'Inicia sesión con Google para sincronizar tu perfil, equipo y partidos en cualquier dispositivo.'}
              </p>
              {user ? (
                <button
                  type="button"
                  onClick={() => void signOutUser()}
                  className="inline-flex items-center gap-2 rounded-full bg-cg-error-container text-cg-on-error-container px-5 py-2.5 text-xs font-bold cursor-pointer"
                >
                  <Icon name="logout" size={16} />
                  <span>Cerrar sesión</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  className="inline-flex items-center gap-2.5 rounded-full bg-cg-surface-lowest border border-cg-outline-variant px-5 py-2.5 text-xs font-bold text-cg-on-surface hover:bg-cg-surface-low cursor-pointer"
                >
                  <GoogleLogo className="w-4 h-4" />
                  <span>Continuar con Google</span>
                </button>
              )}

              {isAdmin && (
                <div className="pt-3 border-t border-cg-outline-variant flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('admin')}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-cg-primary text-cg-on-primary px-4 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    <Icon name="admin_panel_settings" size={16} />
                    <span>Abrir panel de administración</span>
                  </button>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={adminMode}
                    onClick={() => setAdminMode(!adminMode)}
                    className="w-full rounded-2xl bg-cg-surface-low border border-cg-outline-variant px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs font-semibold text-cg-on-surface cursor-pointer"
                  >
                    <span>Modo edición en vivo</span>
                    <span
                      className={`w-10 h-5 rounded-full p-0.5 flex items-center transition-colors ${
                        adminMode ? 'bg-cg-secondary justify-end' : 'bg-cg-outline/40 justify-start'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full shadow-sm block transition-colors ${
                          adminMode ? 'bg-cg-on-secondary' : 'bg-white'
                        }`}
                      />
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void seedInitialCloudData()}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-4 py-2.5 text-xs font-bold cursor-pointer"
                  >
                    <Icon name="refresh" size={16} />
                    <span>Recargar datos desde Firestore</span>
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-cg-outline-variant">
                <button
                  type="button"
                  onClick={() => setDeleteModalOpen(true)}
                  className="w-full rounded-full border border-cg-error/30 bg-cg-error-container/50 text-cg-on-error-container py-2.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-cg-error-container transition-colors cursor-pointer"
                >
                  <Icon name="delete" size={16} />
                  <span>Eliminar perfil</span>
                </button>
              </div>
            </div>
          </SettingsGroup>

          {/* Apariencia */}
          <SettingsGroup
            icon="palette"
            title="Apariencia"
            subtitle={theme === 'dark' ? 'Tema oscuro' : 'Tema claro'}
            open={openSection === 'apariencia'}
            onToggle={() => toggleSection('apariencia')}
          >
            <div className="grid grid-cols-2 gap-2.5">
              {(
                [
                  { id: 'light', label: 'Claro', icon: 'light_mode' },
                  { id: 'dark', label: 'Oscuro', icon: 'dark_mode' },
                ] as const
              ).map((opt) => {
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={`rounded-2xl border py-3 px-4 flex items-center justify-center gap-2 text-xs font-bold transition-colors cursor-pointer ${
                      active
                        ? 'bg-cg-primary text-cg-on-primary border-cg-primary'
                        : 'bg-cg-surface-low text-cg-on-surface border-transparent hover:bg-cg-surface-container'
                    }`}
                  >
                    <Icon name={opt.icon} size={18} />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </SettingsGroup>

          {/* Privacidad y seguridad */}
          <SettingsGroup
            icon="lock"
            title="Privacidad y seguridad"
            subtitle="Datos personales protegidos"
            open={openSection === 'privacidad'}
            onToggle={() => toggleSection('privacidad')}
          >
            <p className="text-xs text-cg-on-surface-variant leading-relaxed">
              Tu RUT, correo electrónico y teléfono se almacenan de forma privada y nunca se
              comparten en tu perfil público ni en listas de partidos. Solo tu nombre de usuario,
              liga y reputación son visibles para otros jugadores.
            </p>
          </SettingsGroup>

          {/* Notificaciones */}
          <SettingsGroup
            icon="notifications"
            title="Notificaciones"
            subtitle={privateUser.notificationsEnabled ? 'Activadas' : 'Desactivadas'}
            open={openSection === 'notificaciones'}
            onToggle={() => toggleSection('notificaciones')}
          >
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-cg-on-surface">
                  Avisos de partidos y cupos
                </div>
                <div className="text-xs text-cg-on-surface-variant">
                  Recibe alertas de confirmaciones, chat y torneos abiertos.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={privateUser.notificationsEnabled}
                onClick={() =>
                  void updateProfileData({
                    notificationsEnabled: !privateUser.notificationsEnabled,
                  })
                }
                className={`w-12 h-7 rounded-full transition-colors p-0.5 flex items-center shrink-0 cursor-pointer ${
                  privateUser.notificationsEnabled
                    ? 'bg-cg-secondary justify-end'
                    : 'bg-cg-surface-container justify-start'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full shadow-sm block transition-colors ${
                    privateUser.notificationsEnabled ? 'bg-cg-on-secondary' : 'bg-white'
                  }`}
                />
              </button>
            </div>
          </SettingsGroup>

          {/* Ubicación */}
          <SettingsGroup
            icon="location_on"
            title="Ubicación"
            subtitle={`Radio de búsqueda: ${privateUser.searchRadiusKm} km`}
            open={openSection === 'ubicacion'}
            onToggle={() => toggleSection('ubicacion')}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-cg-on-surface-variant">Distancia máxima</span>
                <span className="font-mono font-bold text-cg-on-surface tabular-nums">
                  {privateUser.searchRadiusKm} km
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={50}
                value={privateUser.searchRadiusKm}
                onChange={(e) =>
                  void updateProfileData({ searchRadiusKm: Number(e.target.value) })
                }
                className="w-full accent-[#186A42] cursor-pointer"
              />
              <div className="flex justify-between text-[11px] font-mono text-cg-on-surface-variant">
                <span>1 km</span>
                <span>50 km</span>
              </div>
            </div>
          </SettingsGroup>

          {/* Preferencias */}
          <SettingsGroup
            icon="tune"
            title="Preferencias de juego"
            subtitle={`${MODALITY_LABELS[privateUser.preferredModality]} · ${profile.position}`}
            open={openSection === 'preferencias'}
            onToggle={() => toggleSection('preferencias')}
          >
            <div className="grid grid-cols-1 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-cg-on-surface-variant">
                  Modalidad favorita
                </span>
                <select
                  value={privateUser.preferredModality}
                  onChange={(e) =>
                    void updateProfileData({ preferredModality: e.target.value as Modality })
                  }
                  className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-sm text-cg-on-surface"
                >
                  <option value="baby">Baby fútbol</option>
                  <option value="f7">Fútbol 7</option>
                  <option value="f11">Fútbol 11</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-cg-on-surface-variant">
                  Posición principal
                </span>
                <select
                  value={profile.position}
                  onChange={(e) =>
                    void updateProfileData({ position: e.target.value as Position })
                  }
                  className="w-full rounded-xl bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-sm text-cg-on-surface"
                >
                  {POSITIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </SettingsGroup>

          {/* Pagos */}
          <SettingsGroup
            icon="payments"
            title="Pagos y suscripciones"
            subtitle="Plan Jugador · Gratis"
            open={openSection === 'pagos'}
            onToggle={() => toggleSection('pagos')}
          >
            <p className="text-xs text-cg-on-surface-variant leading-relaxed">
              CompetiGol es gratuito para jugadores y equipos. Las cuotas de cancha se pagan
              directamente en el complejo o al organizador del partido.
            </p>
          </SettingsGroup>

          {/* Ayuda */}
          <SettingsGroup
            icon="help"
            title="Ayuda y reglamento"
            subtitle="Preguntas frecuentes"
            open={openSection === 'ayuda'}
            onToggle={() => toggleSection('ayuda')}
          >
            <ul className="text-xs text-cg-on-surface-variant space-y-2 list-disc pl-4 leading-relaxed">
              <li>
                Los partidos clasificatorios requieren confirmación de ambos capitanes para sumar
                puntos al ranking.
              </li>
              <li>
                Si un jugador acumula reportes verificados por inasistencia, su reputación
                desciende automáticamente.
              </li>
            </ul>
          </SettingsGroup>
        </div>

        <footer className="text-center pt-4 pb-6 text-xs font-mono text-cg-on-surface-variant">
          CompetiGol · Versión 1.4.2
        </footer>
      </div>

      {/* Confirm Delete Profile Modal */}
      {deleteModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-center justify-center px-5">
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
              onClick={() => {
                if (!deleting) setDeleteModalOpen(false);
              }}
              aria-hidden="true"
            />
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-profile-title"
              aria-describedby="delete-profile-desc"
              className="cg-toast-enter relative z-10 w-full max-w-[360px] rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-5 shadow-2xl flex flex-col gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-cg-error-container text-cg-on-error-container flex items-center justify-center shrink-0">
                  <Icon name="warning" size={20} filled />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <h2
                    id="delete-profile-title"
                    className="font-headline text-[18px] leading-[24px] font-semibold text-cg-on-surface"
                  >
                    ¿Eliminar perfil?
                  </h2>
                  <p
                    id="delete-profile-desc"
                    className="text-[13px] leading-[19px] text-cg-on-surface-variant"
                  >
                    ¿Estás seguro de que quieres eliminar{' '}
                    <strong className="text-cg-on-surface font-semibold">
                      {profile.username}
                    </strong>
                    ? Se borrarán tu perfil público y datos personales de forma permanente y se
                    cerrará tu sesión.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteModalOpen(false)}
                  className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-2.5 px-4 text-[13px] font-semibold hover:bg-cg-surface-container disabled:opacity-60 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleConfirmDeleteProfile()}
                  className="rounded-full bg-cg-error text-cg-on-error py-2.5 px-4 text-[13px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </AppShell>
  );
}

function SettingsGroup({
  icon,
  title,
  subtitle,
  open,
  onToggle,
  children,
}: {
  icon: string;
  title: string;
  subtitle: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-3xl bg-cg-surface-lowest border border-cg-outline-variant overflow-hidden">
      <button
        type="button"
        onClick={onToggle}
        className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-cg-surface-low transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-cg-surface-low text-cg-secondary flex items-center justify-center shrink-0">
            <Icon name={icon} size={20} />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold text-cg-on-surface truncate">{title}</div>
            <div className="text-xs text-cg-on-surface-variant truncate">{subtitle}</div>
          </div>
        </div>
        <Icon
          name={open ? 'expand_less' : 'expand_more'}
          size={20}
          className="text-cg-on-surface-variant shrink-0"
        />
      </button>
      {open && (
        <div className="px-5 pb-5 pt-3 border-t border-cg-outline-variant">{children}</div>
      )}
    </section>
  );
}
