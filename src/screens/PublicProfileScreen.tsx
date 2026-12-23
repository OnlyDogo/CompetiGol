import React, { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, LeagueEmblem, PitchCenterWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { getLeagueInfo } from '../data/seedData';
import { AdminConfirmModal, AdminPlayerModal } from '../components/admin/AdminModals';

const REPORT_REASONS = [
  'Conducta antideportiva',
  'Suplantación de perfil',
  'Lenguaje inapropiado',
  'Inasistencia reiterada',
];

export function PublicProfileScreen() {
  const {
    profiles,
    selectedPlayerUid,
    inviteTeamMember,
    submitReport,
    goBack,
    user,
    adminMode,
    adminUpdatePlayer,
    adminDeletePlayer,
  } = useApp();

  const player = profiles.find((p) => p.uid === selectedPlayerUid) || profiles[0];
  const [invited, setInvited] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!player) {
    return (
      <AppShell activeTab="rankings" showNav={false}>
        <div className="px-5 pt-6 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 flex flex-col items-center gap-3">
            <Icon name="person" size={32} className="text-cg-outline" />
            <p className="font-headline text-[16px] font-bold text-cg-on-surface">
              Perfil no disponible
            </p>
            <button
              type="button"
              onClick={goBack}
              className="rounded-full bg-cg-primary text-cg-on-primary px-5 py-2.5 text-[12px] font-semibold cursor-pointer"
            >
              Volver
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  const leagueInfo = getLeagueInfo(player.points, player.league);
  const isUnranked = leagueInfo.name === 'Sin liga';
  const reliable = player.reputation >= 4.5;

  const handleInvite = async () => {
    if (invited) return;
    await inviteTeamMember(player.username, player.position);
    setInvited(true);
  };

  const handleReport = async () => {
    await submitReport('player', player.uid, reportReason);
    setReportOpen(false);
  };

  return (
    <AppShell activeTab="rankings" showNav={false}>
      <div className="px-5 pt-5 pb-10 flex flex-col gap-6">
        {/* Contextual Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Volver"
              className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                CompetiGol
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface truncate">
                Perfil público
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {adminMode && (
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                aria-label="Editar perfil"
                className="w-9 h-9 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low cursor-pointer"
              >
                <Icon name="edit" size={16} />
              </button>
            )}
            {player.verified && (
              <span
                role="status"
                className="inline-flex items-center gap-1 rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 text-[12px] font-semibold shrink-0"
              >
                <Icon name="verified" size={15} filled />
                <span>Verificado</span>
              </span>
            )}
          </div>
        </header>

        {/* 1. Public Player Identity Card */}
        <section aria-label="Identidad del jugador">
          <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col items-center text-center gap-3">
            <div className="w-16 h-16 rounded-full bg-cg-hero-bg text-cg-hero-accent border border-cg-hero-accent/30 flex items-center justify-center shrink-0">
              <span className="font-headline text-[24px] leading-none font-bold">
                {player.initials}
              </span>
            </div>

            <div className="flex flex-col items-center gap-1">
              <div className="flex items-center gap-1.5">
                <h2 className="font-headline text-[24px] leading-[30px] font-bold tracking-[-0.3px] text-cg-on-surface">
                  {player.username}
                </h2>
                {player.verified && (
                  <Icon
                    name="verified"
                    size={20}
                    filled
                    className="text-cg-secondary"
                    label="Jugador verificado"
                  />
                )}
              </div>
              <span className="text-[14px] text-cg-on-surface-variant">
                {player.city} · {player.position}
              </span>
            </div>

            {player.teamName && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-cg-surface-low border border-cg-outline-variant px-3 py-1">
                <Icon name="shield" size={16} filled className="text-cg-secondary" />
                <span className="text-[12px] font-semibold text-cg-on-surface">
                  {player.teamName}
                </span>
              </div>
            )}
          </article>
        </section>

        {/* 2. Liga actual */}
        <section aria-labelledby="league-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="league-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Nivel de clasificatoria
            </h2>
            <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
              Temporada {new Date().getFullYear()}
            </span>
          </div>

          <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
            <PitchCenterWatermark />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-cg-hero-track border border-cg-hero-accent/30 flex items-center justify-center shrink-0">
                  <LeagueEmblem tier={leagueInfo.tier} className="w-10 h-10" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-cg-hero-accent">
                    División competitiva
                  </span>
                  <h3 className="font-headline text-[26px] leading-[32px] font-bold text-white truncate">
                    {isUnranked ? 'Sin liga' : `Liga ${leagueInfo.name}`}
                  </h3>
                  <span className="text-[12px] font-semibold text-white/80 truncate">
                    {player.city}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-0.5 shrink-0">
                <span className="font-mono text-[24px] leading-[30px] font-bold tabular-nums text-cg-hero-accent">
                  {player.points.toLocaleString('es-CL')}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  Puntos
                </span>
              </div>
            </div>

            <div className="relative z-10 flex flex-col gap-1.5">
              <div className="w-full h-2.5 rounded-full bg-cg-hero-track overflow-hidden">
                <div
                  className="h-full rounded-full bg-cg-hero-accent transition-all duration-300"
                  style={{
                    width: `${
                      leagueInfo.progress <= 0 ? 0 : Math.min(100, Math.max(4, leagueInfo.progress))
                    }%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[12px] font-semibold text-white/85 truncate">
                  {isUnranked
                    ? 'Aún sin partidos clasificatorios'
                    : leagueInfo.remaining > 0
                      ? `Faltan ${leagueInfo.remaining.toLocaleString('es-CL')} pts para ascender`
                      : 'Máximo rango alcanzado'}
                </span>
                <span className="font-mono text-[12px] font-medium tabular-nums text-cg-hero-accent shrink-0">
                  Meta: {leagueInfo.nextTarget.toLocaleString('es-CL')} pts
                </span>
              </div>
            </div>
          </article>
        </section>

        {/* 3. Reputación y Fair Play */}
        <section aria-labelledby="reputation-heading" className="flex flex-col gap-3">
          <h2
            id="reputation-heading"
            className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
          >
            Reputación
          </h2>

          <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-cg-secondary-container text-cg-on-secondary-container flex items-center justify-center shrink-0">
                  <Icon name="star" size={22} filled />
                </div>
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-1">
                    <span className="font-mono text-[24px] leading-[28px] font-bold tabular-nums text-cg-secondary">
                      {player.reputation.toFixed(1)}
                    </span>
                    <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface-variant">
                      / 5.0
                    </span>
                  </div>
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Valoración en cancha
                  </span>
                </div>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-[12px] font-semibold shrink-0 ${
                  reliable
                    ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                    : 'bg-cg-surface-low text-cg-on-surface-variant'
                }`}
              >
                {reliable ? 'Confiable' : 'En evaluación'}
              </span>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-2 pt-3 border-t border-cg-surface-low items-stretch">
              <div className="h-full rounded-[8px] bg-cg-surface-low p-3 flex flex-col gap-0.5">
                <span className="font-mono text-[16px] font-semibold tabular-nums text-cg-on-surface">
                  {player.matchesPlayed}
                </span>
                <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                  Partidos
                </span>
              </div>
              <div className="h-full rounded-[8px] bg-cg-surface-low p-3 flex flex-col gap-0.5">
                <span className="font-mono text-[16px] font-semibold tabular-nums text-cg-secondary">
                  {player.attendanceRate}%
                </span>
                <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                  Asistencia
                </span>
              </div>
              <div className="h-full rounded-[8px] bg-cg-surface-low p-3 flex flex-col gap-0.5">
                <span className="font-mono text-[16px] font-semibold tabular-nums text-cg-on-surface">
                  {player.starsWon}
                </span>
                <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                  Estrella
                </span>
              </div>
            </div>

            {/* Fair Play Tags */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {player.tags && player.tags.length > 0 ? (
                player.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-cg-surface-low border border-cg-outline-variant px-3 py-1 text-[12px] font-semibold text-cg-on-surface"
                  >
                    {tag}
                  </span>
                ))
              ) : (
                <span className="text-[12px] text-cg-on-surface-variant">
                  Aún sin menciones de juego limpio.
                </span>
              )}
            </div>
          </article>
        </section>

        {/* 4. Actions */}
        <section aria-label="Acciones sobre el jugador" className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => void handleInvite()}
            className={`w-full rounded-full py-3 px-4 text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
              invited
                ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                : 'bg-cg-primary text-cg-on-primary hover:opacity-90'
            }`}
          >
            <Icon name={invited ? 'check' : 'group_add'} size={18} />
            <span>{invited ? 'Invitación enviada' : 'Invitar a mi equipo'}</span>
          </button>

          <button
            type="button"
            onClick={() => setReportOpen((v) => !v)}
            className="w-full rounded-full bg-cg-surface-lowest border border-cg-outline-variant py-2.5 px-4 text-[12px] font-semibold text-cg-on-surface-variant flex items-center justify-center gap-1.5 hover:text-cg-error hover:bg-cg-surface-low transition-colors cursor-pointer"
          >
            <Icon name="flag" size={16} />
            <span>{reportOpen ? 'Cerrar reporte' : 'Reportar jugador'}</span>
          </button>

          {reportOpen && (
            <div className="cg-toast-enter rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                {REPORT_REASONS.map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setReportReason(r)}
                    className={`w-full rounded-[10px] px-3.5 py-2.5 text-left text-[12px] font-semibold flex items-center justify-between cursor-pointer ${
                      reportReason === r
                        ? 'bg-cg-error-container text-cg-on-error-container'
                        : 'bg-cg-surface-low text-cg-on-surface'
                    }`}
                  >
                    <span>{r}</span>
                    {reportReason === r && <Icon name="check" size={16} />}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => void handleReport()}
                className="w-full rounded-full bg-cg-error text-cg-on-error py-2.5 text-[12px] font-semibold cursor-pointer"
              >
                Enviar reporte
              </button>
            </div>
          )}
        </section>
      </div>

      {editOpen && (
        <AdminPlayerModal
          player={player}
          isSelfAdmin={player.uid === user?.uid}
          onClose={() => setEditOpen(false)}
          onSave={(updates) => adminUpdatePlayer(player.uid, updates)}
          onDeleteRequest={() => setDeleteOpen(true)}
        />
      )}

      {deleteOpen && (
        <AdminConfirmModal
          title="¿Eliminar perfil?"
          message={
            <>
              Se eliminará el perfil público de{' '}
              <strong className="text-cg-on-surface font-semibold">{player.username}</strong>.
            </>
          }
          onCancel={() => setDeleteOpen(false)}
          onConfirm={async () => {
            await adminDeletePlayer(player.uid);
            setDeleteOpen(false);
            setEditOpen(false);
            goBack();
          }}
        />
      )}
    </AppShell>
  );
}
