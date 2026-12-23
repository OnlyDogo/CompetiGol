import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppShell } from '../components/layout/AppShell';
import { CustomTeamCrest, Icon, PitchSchematic, RankingMedallion } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { formatClp, MODALITY_LABELS } from '../data/seedData';
import { AdminConfirmModal, AdminMatchModal } from '../components/admin/AdminModals';
import { Match } from '../types';

export function HomeScreen() {
  const {
    profile,
    privateUser,
    matches,
    teams,
    joinedMatchIds,
    navigate,
    notifications,
    markAllNotificationsRead,
    isAdmin,
    adminMode,
    setAdminMode,
    adminUpdateMatch,
    adminDeleteMatch,
  } = useApp();

  const [notifOpen, setNotifOpen] = useState(false);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [deletingMatch, setDeletingMatch] = useState<Match | null>(null);

  const firstName = useMemo(() => {
    const clean = privateUser.fullName.trim().split(/\s+/)[0];
    return clean || profile.username.replace('@', '');
  }, [privateUser.fullName, profile.username]);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const upcomingMatches = useMemo(
    () => matches.filter((m) => m.status !== 'completed'),
    [matches],
  );

  const nextMatch = useMemo(() => {
    return (
      upcomingMatches.find((m) => joinedMatchIds.includes(m.id)) ||
      upcomingMatches[0] ||
      null
    );
  }, [upcomingMatches, joinedMatchIds]);

  const isNextJoined = nextMatch ? joinedMatchIds.includes(nextMatch.id) : false;

  const completedMatches = useMemo(
    () => matches.filter((m) => m.status === 'completed').slice(0, 3),
    [matches],
  );

  const userTeam = useMemo(() => {
    if (profile.teamId) {
      const byId = teams.find((t) => t.id === profile.teamId);
      if (byId) return byId;
    }
    return teams.find(
      (t) =>
        (profile.uid && t.ownerId === profile.uid) ||
        (profile.username &&
          t.captainUsername.toLowerCase() === profile.username.toLowerCase()),
    );
  }, [teams, profile.teamId, profile.uid, profile.username]);

  const isCaptain = Boolean(
    userTeam &&
      (userTeam.ownerId === profile.uid ||
        userTeam.captainUsername.toLowerCase() === profile.username.toLowerCase()),
  );

  const yearLabel = new Date().getFullYear();

  return (
    <AppShell activeTab="home">
      <div className="px-5 pt-5 flex flex-col gap-6">
        {/* Top App Header */}
        <header className="flex flex-col gap-4 relative z-50">
          {/* Brand Bar */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-[8px] bg-cg-secondary-container text-cg-on-secondary-container flex items-center justify-center shrink-0">
                <Icon name="sports_soccer" size={18} filled />
              </div>
              <span className="font-headline text-[20px] leading-[26px] font-semibold tracking-tight text-cg-on-surface">
                CompetiGol.
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('explore')}
                className="inline-flex items-center gap-1 rounded-full bg-cg-surface-low border border-cg-outline-variant px-3 py-1 text-[12px] font-semibold text-cg-on-surface-variant hover:text-cg-on-surface cursor-pointer whitespace-nowrap"
              >
                <Icon name="location_on" size={14} />
                <span>{profile.city}, VIII</span>
              </button>

              <div className="relative inline-flex">
                <button
                  type="button"
                  onClick={() => setNotifOpen((o) => !o)}
                  aria-label="Notificaciones"
                  aria-expanded={notifOpen}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low cursor-pointer"
                >
                  <Icon name="notifications" size={18} />
                </button>
                {unreadCount > 0 && (
                  <span
                    role="status"
                    className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-cg-primary text-cg-on-primary font-mono text-[11px] font-medium tabular-nums pointer-events-none"
                  >
                    {unreadCount}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Greeting + Verified / Tier Chip */}
          <div className="flex items-end justify-between gap-3">
            <div className="flex flex-col gap-1 min-w-0">
              <span className="font-mono text-[12px] leading-4 font-medium text-cg-on-surface-variant uppercase tracking-wider">
                01 / Jornada
              </span>
              <h1 className="font-headline text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-cg-on-surface truncate">
                Hola, {firstName}.
              </h1>
            </div>

            <button
              type="button"
              onClick={() => navigate('rankings')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-semibold shrink-0 cursor-pointer whitespace-nowrap ${
                profile.verified
                  ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                  : 'bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface-variant'
              }`}
            >
              <Icon
                name={profile.verified ? 'verified' : 'shield'}
                size={15}
                filled={profile.verified}
              />
              <span>
                {profile.verified ? `${profile.league} · Verificado` : profile.league}
              </span>
            </button>
          </div>

          {isAdmin && !adminMode && (
            <div className="flex justify-end -mt-1">
              <button
                type="button"
                onClick={() => setAdminMode(true)}
                className="inline-flex items-center gap-1.5 rounded-full bg-cg-primary text-cg-on-primary px-3 py-1 text-[12px] font-semibold cursor-pointer"
              >
                <Icon name="admin_panel_settings" size={14} />
                <span>Activar Modo Admin</span>
              </button>
            </div>
          )}

          {/* Notifications Popover (portaled above all stacking contexts) */}
          {notifOpen &&
            createPortal(
              <>
                <div
                  className="fixed inset-0 z-[80] bg-black/25 backdrop-blur-[1px]"
                  onClick={() => setNotifOpen(false)}
                  aria-hidden="true"
                />
                <div
                  role="dialog"
                  aria-label="Notificaciones"
                  className="cg-toast-enter fixed top-16 left-1/2 -translate-x-1/2 z-[90] w-[calc(100%-2rem)] max-w-[398px] rounded-2xl bg-cg-surface-lowest border border-cg-outline-variant shadow-2xl overflow-hidden"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-cg-outline-variant bg-cg-surface-lowest">
                    <h2 className="font-headline text-sm font-bold text-cg-on-surface">
                      Notificaciones
                    </h2>
                    <div className="flex items-center gap-3">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => markAllNotificationsRead()}
                          className="text-xs font-semibold text-cg-secondary hover:underline cursor-pointer"
                        >
                          Marcar leídas
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setNotifOpen(false)}
                        aria-label="Cerrar notificaciones"
                        className="w-7 h-7 rounded-full bg-cg-surface-low flex items-center justify-center text-cg-on-surface-variant cursor-pointer"
                      >
                        <Icon name="close" size={16} />
                      </button>
                    </div>
                  </div>
                  {notifications.length === 0 ? (
                    <div className="px-4 py-8 text-center text-xs text-cg-on-surface-variant bg-cg-surface-lowest">
                      No tienes notificaciones por ahora.
                    </div>
                  ) : (
                    <ul className="divide-y divide-cg-outline-variant max-h-[60vh] overflow-y-auto bg-cg-surface-lowest">
                      {notifications.map((n) => (
                        <li key={n.id}>
                          <button
                            type="button"
                            onClick={() => {
                              setNotifOpen(false);
                              if (n.targetScreen) {
                                navigate(n.targetScreen, { matchId: n.targetMatchId });
                              }
                            }}
                            className={`w-full text-left px-4 py-3.5 hover:bg-cg-surface-low transition-colors cursor-pointer ${
                              n.unread ? 'bg-cg-secondary-container/35' : 'bg-cg-surface-lowest'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="text-sm font-semibold text-cg-on-surface">
                                {n.title}
                              </span>
                              <span className="text-[11px] font-mono text-cg-on-surface-variant shrink-0">
                                {n.time}
                              </span>
                            </div>
                            <p className="text-xs text-cg-on-surface-variant mt-0.5 leading-relaxed">
                              {n.subtitle}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </>,
              document.body,
            )}
        </header>

        {/* Quick Action Bar + Next Match Hero */}
        <section aria-labelledby="next-match-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="next-match-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Tu próximo partido
            </h2>
            <button
              type="button"
              onClick={() => navigate('create-match')}
              className="inline-flex items-center justify-center gap-1 rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-[12px] font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Icon name="add" size={18} />
              <span>Crear partido</span>
            </button>
          </div>

          <article className="rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4 relative overflow-hidden">
            {nextMatch ? (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-2 min-w-0">
                    <span className="self-start inline-flex items-center rounded-full bg-cg-hero-accent text-[#131F18] px-3 py-1 text-[12px] font-semibold shrink-0">
                      {isNextJoined || nextMatch.status === 'confirmed'
                        ? 'Confirmado'
                        : 'Cupos abiertos'}
                    </span>
                    <h3 className="font-headline text-[24px] leading-[30px] font-bold tracking-[-0.3px] text-white">
                      {nextMatch.title}
                    </h3>
                    <span className="font-mono text-[12px] font-medium tabular-nums text-white/80">
                      {nextMatch.dateLabel} · {nextMatch.timeLabel} ·{' '}
                      {MODALITY_LABELS[nextMatch.modality]}
                    </span>
                  </div>
                  <PitchSchematic className="w-14 h-16 shrink-0 text-white/25" />
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/15">
                  <span className="text-[14px] text-white/85">
                    {nextMatch.filledSpots}/{nextMatch.totalSpots} cupos ·{' '}
                    <span className="font-mono text-[14px] font-semibold tabular-nums text-cg-hero-accent">
                      {formatClp(nextMatch.feeClp)}
                    </span>
                  </span>
                  <div className="flex items-center gap-2 shrink-0">
                    {adminMode && (
                      <button
                        type="button"
                        onClick={() => setEditingMatch(nextMatch)}
                        aria-label="Editar próximo partido"
                        className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-cg-hero-accent cursor-pointer"
                      >
                        <Icon name="edit" size={16} />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => navigate('match-detail', { matchId: nextMatch.id })}
                      className="inline-flex items-center gap-1 rounded-full bg-cg-hero-accent text-[#131F18] px-4 py-2 text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Gestionar</span>
                      <Icon name="arrow_forward" size={16} />
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-col gap-2 min-w-0">
                    <span className="self-start inline-flex items-center rounded-full bg-white/12 text-cg-hero-accent px-3 py-1 text-[12px] font-semibold shrink-0">
                      Sin partidos
                    </span>
                    <h3 className="font-headline text-[22px] leading-[28px] font-bold tracking-[-0.3px] text-white">
                      Organiza tu próxima pichanga
                    </h3>
                    <span className="font-mono text-[12px] font-medium text-white/75">
                      Aún no hay partidos publicados
                    </span>
                  </div>
                  <PitchSchematic className="w-14 h-16 shrink-0 text-white/25" />
                </div>

                <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/15">
                  <button
                    type="button"
                    onClick={() => navigate('explore')}
                    className="text-[13px] font-semibold text-white/80 hover:text-white cursor-pointer"
                  >
                    Explorar canchas
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('create-match')}
                    className="inline-flex items-center gap-1 rounded-full bg-cg-hero-accent text-[#131F18] px-4 py-2 text-[12px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Crear partido</span>
                    <Icon name="arrow_forward" size={16} />
                  </button>
                </div>
              </>
            )}
          </article>
        </section>

        {/* Season Snapshot Metrics */}
        <section aria-labelledby="season-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="season-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Tu temporada
            </h2>
            <span className="font-mono text-[12px] font-medium text-cg-on-surface-variant">
              Temporada {yearLabel}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 items-stretch">
            <article className="h-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-3 flex flex-col justify-between gap-1">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Partidos
              </span>
              <span className="font-mono text-[24px] leading-[30px] font-bold text-cg-on-surface tabular-nums">
                {profile.matchesPlayed}
              </span>
              <span className="font-mono text-[11px] leading-4 font-medium text-cg-secondary tabular-nums truncate">
                {profile.matchesPlayed > 0 ? 'Registrados' : 'Sin jugar'}
              </span>
            </article>

            <button
              type="button"
              onClick={() => navigate('rankings')}
              className="h-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-3 flex flex-col justify-between gap-1 text-left hover:bg-cg-surface-low transition-colors cursor-pointer"
            >
              <div className="flex items-center justify-between gap-1">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Ranking
                </span>
                <span className="w-5 h-5 rounded-[6px] bg-cg-hero-bg flex items-center justify-center shrink-0">
                  <RankingMedallion className="w-4 h-4" />
                </span>
              </div>
              <span className="font-mono text-[24px] leading-[30px] font-bold text-cg-on-surface tabular-nums">
                {profile.points.toLocaleString('es-CL')}
              </span>
              <span className="font-mono text-[11px] leading-4 font-medium text-cg-on-surface-variant truncate">
                {profile.league}
              </span>
            </button>

            <article className="h-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-3 flex flex-col justify-between gap-1">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Fair Play
              </span>
              <span className="font-mono text-[24px] leading-[30px] font-bold text-cg-on-surface tabular-nums">
                {profile.reputation > 0 ? profile.reputation.toFixed(1) : '—'}
              </span>
              <span className="font-mono text-[11px] leading-4 font-medium text-cg-secondary tabular-nums truncate">
                {profile.attendanceRate > 0 ? `${profile.attendanceRate}% puntual` : 'Sin datos'}
              </span>
            </article>
          </div>
        </section>

        {/* Club Summary */}
        <section aria-labelledby="club-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="club-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Tu club
            </h2>
            <button
              type="button"
              onClick={() => navigate('teams')}
              className="text-[12px] font-semibold text-cg-secondary hover:underline cursor-pointer"
            >
              {userTeam ? 'Ver plantel' : 'Ver equipos'}
            </button>
          </div>

          <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-center justify-between gap-3">
            {userTeam ? (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <CustomTeamCrest
                    acronym={userTeam.acronym}
                    color={userTeam.color}
                    size="sm"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h3 className="text-[16px] leading-[22px] font-semibold text-cg-on-surface truncate">
                      {userTeam.name}
                    </h3>
                    <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                      {MODALITY_LABELS[userTeam.modality]} · {userTeam.memberCount} jugadores
                    </span>
                  </div>
                </div>
                <span className="rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 font-mono text-[12px] font-medium shrink-0">
                  {isCaptain ? 'Capitán' : 'Plantel'}
                </span>
              </>
            ) : (
              <>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded-2xl bg-cg-surface-low border border-cg-outline-variant flex items-center justify-center shrink-0 text-cg-on-surface-variant">
                    <Icon name="shield" size={22} />
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <h3 className="text-[15px] leading-[20px] font-semibold text-cg-on-surface truncate">
                      Sin club asignado
                    </h3>
                    <span className="text-[12px] text-cg-on-surface-variant truncate">
                      Únete a un equipo o crea el tuyo
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('teams')}
                  className="rounded-full bg-cg-primary text-cg-on-primary px-3.5 py-1.5 text-[12px] font-semibold shrink-0 cursor-pointer"
                >
                  Equipos
                </button>
              </>
            )}
          </article>
        </section>

        {/* Recent Results */}
        <section aria-labelledby="results-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="results-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Últimos resultados
            </h2>
            <button
              type="button"
              onClick={() => navigate('rankings')}
              className="text-[12px] font-semibold text-cg-secondary hover:underline cursor-pointer"
            >
              Ver tabla
            </button>
          </div>

          <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant divide-y divide-cg-surface-low overflow-hidden">
            {completedMatches.length === 0 ? (
              <div className="p-5 flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[14px] font-semibold text-cg-on-surface">
                    Aún no hay resultados
                  </span>
                  <span className="text-[12px] text-cg-on-surface-variant">
                    Los partidos finalizados aparecerán aquí.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('explore')}
                  className="shrink-0 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-3.5 py-1.5 text-[12px] font-semibold cursor-pointer"
                >
                  Explorar
                </button>
              </div>
            ) : (
              completedMatches.map((m) => {
                const hasScore =
                  typeof m.homeScore === 'number' && typeof m.awayScore === 'number';
                const won = hasScore && (m.homeScore ?? 0) > (m.awayScore ?? 0);
                const badgeText = hasScore
                  ? won
                    ? `Victoria ${m.homeScore}-${m.awayScore}`
                    : (m.homeScore ?? 0) === (m.awayScore ?? 0)
                      ? `Empate ${m.homeScore}-${m.awayScore}`
                      : `Final ${m.homeScore}-${m.awayScore}`
                  : 'Finalizado';

                return (
                  <div
                    key={m.id}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={`rounded-full px-2.5 py-0.5 font-mono text-[12px] font-medium tabular-nums ${
                            won
                              ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                              : 'bg-cg-surface-low text-cg-on-surface'
                          }`}
                        >
                          {badgeText}
                        </span>
                      </div>
                      <span className="text-[16px] leading-[22px] font-semibold text-cg-on-surface truncate">
                        {m.title}
                      </span>
                      <span className="font-mono text-[12px] font-medium text-cg-on-surface-variant truncate">
                        {m.dateLabel} · {MODALITY_LABELS[m.modality]}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate('post-match', { matchId: m.id })}
                      className="shrink-0 rounded-full bg-cg-primary text-cg-on-primary px-3.5 py-2 text-[12px] font-semibold hover:opacity-90 cursor-pointer"
                    >
                      Calificar
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </div>

      {editingMatch && (
        <AdminMatchModal
          match={editingMatch}
          onClose={() => setEditingMatch(null)}
          onSave={(updates) => adminUpdateMatch(editingMatch.id, updates)}
          onDeleteRequest={() => setDeletingMatch(editingMatch)}
        />
      )}

      {deletingMatch && (
        <AdminConfirmModal
          title="¿Eliminar partido?"
          message={
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">{deletingMatch.title}</strong>{' '}
              de Firestore.
            </>
          }
          onCancel={() => setDeletingMatch(null)}
          onConfirm={async () => {
            await adminDeleteMatch(deletingMatch.id);
            setDeletingMatch(null);
            setEditingMatch(null);
          }}
        />
      )}
    </AppShell>
  );
}
