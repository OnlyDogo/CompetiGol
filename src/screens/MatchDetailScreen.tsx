import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, RivalryWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { formatClp, MODALITY_LABELS } from '../data/seedData';
import { AdminConfirmModal, AdminMatchModal } from '../components/admin/AdminModals';

export function MatchDetailScreen() {
  const {
    matches,
    selectedMatchId,
    participantsByMatch,
    messagesByMatch,
    joinedMatchIds,
    attendanceByMatch,
    startedMatches,
    setPlayerAttendance,
    markTeamAllPresent,
    startLiveMatch,
    joinOrLeaveMatch,
    cancelJoinRequest,
    navigate,
    goBack,
    profiles,
    profile,
    user,
    isAdmin,
    adminMode,
    adminUpdateMatch,
    adminDeleteMatch,
  } = useApp();

  const match = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const [sideTab, setSideTab] = useState<'home' | 'away'>('home');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const participants = useMemo(() => {
    if (!match) return [];
    return participantsByMatch[match.id] || [];
  }, [participantsByMatch, match]);

  if (!match) {
    return (
      <AppShell activeTab="home" showNav={false}>
        <div className="px-5 pt-6 space-y-4 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 space-y-3">
            <Icon name="sports_soccer" size={36} className="text-cg-outline mx-auto" />
            <p className="font-headline text-base font-bold text-cg-on-surface">
              No hay partido seleccionado
            </p>
            <button
              type="button"
              onClick={goBack}
              className="rounded-full bg-cg-primary text-cg-on-primary px-5 py-2.5 text-xs font-bold cursor-pointer"
            >
              Volver
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  const currentUid = user?.uid || profile.uid;
  const isOrganizer = match.organizerUid === currentUid || isAdmin;
  const isCompleted = match.status === 'completed';
  const isMatchStarted = Boolean(startedMatches[match.id]);
  const isCaptainRollCall = isOrganizer && !isCompleted;

  const homePlayers = participants.filter((p) => p.teamSide === 'home');
  const awayPlayers = participants.filter((p) => p.teamSide === 'away');
  const homeConfirmedPlayers = homePlayers.filter((p) => p.status !== 'pending');
  const awayConfirmedPlayers = awayPlayers.filter((p) => p.status !== 'pending');
  const visiblePlayers = sideTab === 'home' ? homePlayers : awayPlayers;
  const msgCount = (messagesByMatch[match.id] || []).length;
  const myParticipant = participants.find(
    (p) => p.uid === currentUid || p.username === profile.username,
  );
  const isPendingSelf = myParticipant?.status === 'pending';
  const isJoined =
    joinedMatchIds.includes(match.id) || myParticipant?.status === 'confirmed';
  const pendingRequestsCount = participants.filter((p) => p.status === 'pending').length;

  const getAttendance = (uid: string) => attendanceByMatch[`${match.id}:${uid}`];
  const homePresentCount = homeConfirmedPlayers.filter(
    (p) => getAttendance(p.uid) === 'present',
  ).length;
  const homeMarkedCount = homeConfirmedPlayers.filter(
    (p) => getAttendance(p.uid) === 'present' || getAttendance(p.uid) === 'absent',
  ).length;
  const homeUnmarkedCount = Math.max(0, homeConfirmedPlayers.length - homeMarkedCount);
  const totalPresentForBanner = homePresentCount + awayConfirmedPlayers.length;
  const headerBadgeText =
    isCaptainRollCall && homeMarkedCount > 0
      ? `${totalPresentForBanner} / ${match.totalSpots}`
      : `${match.filledSpots} / ${match.totalSpots}`;

  const canStartMatch =
    !isMatchStarted && (homeConfirmedPlayers.length === 0 || homeUnmarkedCount === 0);

  const handleOpenPlayer = (uid: string, username: string, isPending: boolean) => {
    if (isPending && isOrganizer) {
      navigate('review-join-request', { matchId: match.id, playerUid: uid });
      return;
    }
    const matched =
      profiles.find((p) => p.uid === uid || p.username === username) || profiles[0];
    if (!matched) return;
    navigate('public-profile', { playerUid: matched.uid });
  };

  const handlePrimaryCta = () => {
    if (isCaptainRollCall) {
      if (isMatchStarted) {
        navigate('live-match', { matchId: match.id });
        return;
      }
      if (!canStartMatch) return;
      startLiveMatch(match.id, 60);
      navigate('live-match', { matchId: match.id });
      return;
    }
    if (isPendingSelf) {
      void cancelJoinRequest(match.id);
      return;
    }
    if (!isJoined && !isOrganizer && match.openToNearby && match.openSpots > 0) {
      navigate('join-match-request', { matchId: match.id });
      return;
    }
    void joinOrLeaveMatch(match.id);
  };

  return (
    <AppShell activeTab="home" showNav={false}>
      <div className="min-h-screen flex flex-col pb-28">
        {/* Contextual Detail Header */}
        <header className="px-5 pt-5 pb-3 flex items-center justify-between gap-3">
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
              <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                {MODALITY_LABELS[match.modality]} ·{' '}
                {match.matchType === 'ranked' ? 'Ranked' : 'Amistoso'}
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                Detalle del partido
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {adminMode && (
              <>
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  aria-label="Editar partido"
                  className="w-9 h-9 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low cursor-pointer"
                >
                  <Icon name="edit" size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  aria-label="Eliminar partido"
                  className="w-9 h-9 rounded-full bg-cg-error-container/70 text-cg-on-error-container flex items-center justify-center hover:bg-cg-error-container cursor-pointer"
                >
                  <Icon name="delete" size={16} />
                </button>
              </>
            )}
            <span
              role="status"
              className="inline-flex items-center rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 font-mono text-[12px] font-medium tabular-nums shrink-0 whitespace-nowrap"
            >
              {headerBadgeText}
            </span>
          </div>
        </header>

        <main className="px-5 pt-2 flex flex-col gap-6">
          {/* Live Match Started Banner */}
          {isMatchStarted && !isCompleted && (
            <section
              aria-live="polite"
              className="rounded-[16px] bg-cg-secondary-container border border-cg-secondary/30 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-full bg-cg-hero-bg text-cg-hero-accent flex items-center justify-center shrink-0">
                  <Icon name="sports_soccer" size={20} />
                </span>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="font-headline text-[15px] font-semibold text-cg-on-secondary-container truncate">
                    Partido iniciado
                  </span>
                  <span className="text-[12px] text-cg-on-secondary-container/80 truncate">
                    {totalPresentForBanner > 0
                      ? `Lista cerrada con ${totalPresentForBanner} jugadores presentes.`
                      : 'Marcador y reloj en vivo activos.'}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => navigate('live-match', { matchId: match.id })}
                className="rounded-full bg-cg-hero-bg text-cg-hero-fg px-3.5 py-1.5 text-[12px] font-semibold shrink-0 hover:opacity-90 transition-opacity cursor-pointer"
              >
                Ver en vivo
              </button>
            </section>
          )}

          {/* 1. Matchup & Important Info Hero Card */}
          <section aria-label="Información del partido" className="flex flex-col gap-3">
            <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
              <RivalryWatermark />

              {/* Teams Versus Banner */}
              <div className="relative z-10 grid grid-cols-3 items-center gap-2">
                <div className="flex flex-col items-center gap-1 text-center min-w-0">
                  <div className="w-12 h-12 rounded-full bg-cg-hero-track border border-cg-hero-accent/30 text-cg-hero-accent flex items-center justify-center shrink-0">
                    <span className="font-mono text-[14px] font-semibold">
                      {match.homeTeamAcronym}
                    </span>
                  </div>
                  <span className="text-[13px] font-semibold text-white truncate max-w-full">
                    {match.homeTeamName}
                  </span>
                  {match.homeTeamLeague && (
                    <span className="font-mono text-[11px] text-white/70 truncate">
                      {match.homeTeamLeague}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center gap-1">
                  {match.homeScore !== undefined && match.awayScore !== undefined ? (
                    <span className="rounded-full bg-white/12 border border-cg-hero-accent/30 px-3 py-1 font-mono text-[14px] font-bold tabular-nums text-cg-hero-accent">
                      {match.homeScore}:{match.awayScore}
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/12 border border-cg-hero-accent/25 px-3 py-1 font-mono text-[12px] font-semibold text-cg-hero-accent">
                      VS
                    </span>
                  )}
                  <span className="font-mono text-[11px] tabular-nums text-cg-hero-accent">
                    {match.timeLabel} hrs
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1 text-center min-w-0">
                  <div className="w-12 h-12 rounded-full bg-cg-hero-accent text-[#131F18] flex items-center justify-center shrink-0">
                    <span className="font-mono text-[14px] font-bold">
                      {match.awayTeamAcronym || 'RIV'}
                    </span>
                  </div>
                  <span className="text-[13px] font-semibold text-white truncate max-w-full">
                    {match.awayTeamName || 'Rival abierto'}
                  </span>
                  {match.awayTeamLeague && (
                    <span className="font-mono text-[11px] text-white/70 truncate">
                      {match.awayTeamLeague}
                    </span>
                  )}
                </div>
              </div>

              {/* Important Match Details Grid */}
              <div className="relative z-10 grid grid-cols-2 gap-3 rounded-[10px] bg-white/10 border border-white/15 p-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-white/70">Fecha</span>
                  <span className="font-mono text-[12px] font-medium tabular-nums text-white">
                    {match.dateLabel}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-white/70">
                    Cuota por jugador
                  </span>
                  <span className="font-mono text-[12px] font-medium tabular-nums text-white">
                    {formatClp(match.feeClp)} CLP
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[11px] font-semibold text-white/70">Sede</span>
                  <span className="text-[13px] font-semibold text-white truncate">
                    {match.title}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-white/70">
                    {isCaptainRollCall ? 'En cancha' : 'Confirmados'}
                  </span>
                  <span className="font-mono text-[12px] font-medium tabular-nums text-cg-hero-accent">
                    {isCaptainRollCall && homeMarkedCount > 0
                      ? `${totalPresentForBanner} / ${match.totalSpots}`
                      : `${match.filledSpots} / ${match.totalSpots} jugadores`}
                  </span>
                </div>
              </div>

              {/* Organizer & Tolerance */}
              <div className="relative z-10 flex items-center justify-between gap-3 border-t border-white/15 pt-3">
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-cg-hero-accent min-w-0 truncate">
                  <Icon name="verified" size={16} filled />
                  <span className="truncate">
                    Org. {match.organizerName} · {match.organizerRating.toFixed(1)}
                  </span>
                </span>
                <span className="text-[12px] font-semibold text-white/75 shrink-0">
                  Tolerancia 10 min
                </span>
              </div>
            </article>

            {/* Match Chat Entry Pill */}
            <button
              type="button"
              onClick={() => navigate('match-chat', { matchId: match.id })}
              className="w-full rounded-full bg-cg-surface-lowest border border-cg-outline-variant py-3 px-4 flex items-center justify-between gap-3 text-cg-on-surface hover:bg-cg-surface-low transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Icon name="chat" size={20} className="text-cg-secondary" />
                <span className="text-[14px] font-semibold">Chat del partido</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums">
                  {msgCount} {msgCount === 1 ? 'mensaje' : 'mensajes'}
                </span>
                <Icon name="chevron_right" size={18} className="text-cg-on-surface-variant" />
              </span>
            </button>

            {/* Post-Match Rating Entry Pill */}
            <button
              type="button"
              onClick={() => navigate('post-match', { matchId: match.id })}
              className="w-full rounded-full bg-cg-surface-low border border-cg-outline-variant py-2.5 px-4 flex items-center justify-between gap-3 text-cg-on-surface hover:bg-cg-surface-container transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <Icon name="rate_review" size={18} className="text-cg-secondary" />
                <span className="text-[13px] font-semibold">
                  Calificar post-partido y marcador
                </span>
              </span>
              <Icon name="chevron_right" size={18} className="text-cg-on-surface-variant" />
            </button>
          </section>

          {/* Pending Join Requests Alert for Organizer */}
          {isOrganizer && pendingRequestsCount > 0 && (
            <section aria-label="Solicitudes pendientes">
              <button
                type="button"
                onClick={() => {
                  const firstPending = participants.find((p) => p.status === 'pending');
                  if (firstPending) {
                    navigate('review-join-request', {
                      matchId: match.id,
                      playerUid: firstPending.uid,
                    });
                  }
                }}
                className="w-full rounded-[16px] bg-cg-secondary-container/70 border border-cg-secondary/30 p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-cg-secondary text-cg-on-secondary flex items-center justify-center shrink-0">
                    <Icon name="person_add" size={18} />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[14px] font-semibold text-cg-on-surface block">
                      {pendingRequestsCount}{' '}
                      {pendingRequestsCount === 1
                        ? 'solicitud pendiente'
                        : 'solicitudes pendientes'}
                    </span>
                    <span className="text-[12px] text-cg-on-surface-variant block truncate">
                      Toca para revisar y aceptar o rechazar
                    </span>
                  </div>
                </div>
                <Icon name="chevron_right" size={20} className="text-cg-on-surface shrink-0" />
              </button>
            </section>
          )}

          {/* 2. Planteles / Pasar lista (Captain View) */}
          <section aria-labelledby="rosters-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="rosters-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                {isCaptainRollCall ? 'Pasar lista' : 'Planteles'}
              </h2>
              {isCaptainRollCall && sideTab === 'home' && homeConfirmedPlayers.length > 0 ? (
                <button
                  type="button"
                  onClick={() => markTeamAllPresent(match.id, 'home')}
                  className="text-[12px] font-semibold text-cg-secondary hover:underline cursor-pointer"
                >
                  Marcar todos presentes
                </button>
              ) : (
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  {Math.round(match.totalSpots / 2)} por equipo
                </span>
              )}
            </div>

            {/* Team Switcher */}
            <div
              className="grid grid-cols-2 gap-1 rounded-full bg-cg-surface-low p-1 border border-cg-outline-variant/60"
              role="group"
              aria-label="Seleccionar plantel"
            >
              <button
                type="button"
                aria-pressed={sideTab === 'home'}
                onClick={() => setSideTab('home')}
                className={`rounded-full py-2 px-3 text-[12px] font-semibold transition-colors truncate cursor-pointer ${
                  sideTab === 'home'
                    ? 'bg-cg-surface-lowest text-cg-on-surface shadow-sm'
                    : 'text-cg-on-surface-variant hover:text-cg-on-surface'
                }`}
              >
                {isCaptainRollCall
                  ? `${match.homeTeamName} (${homePresentCount}/${homeConfirmedPlayers.length})`
                  : `${match.homeTeamName} (${homePlayers.length})`}
              </button>
              <button
                type="button"
                aria-pressed={sideTab === 'away'}
                onClick={() => setSideTab('away')}
                className={`rounded-full py-2 px-3 text-[12px] font-semibold transition-colors truncate cursor-pointer ${
                  sideTab === 'away'
                    ? 'bg-cg-surface-lowest text-cg-on-surface shadow-sm'
                    : 'text-cg-on-surface-variant hover:text-cg-on-surface'
                }`}
              >
                {match.awayTeamName || 'Rival'} ({awayPlayers.length})
              </button>
            </div>

            {/* Captain Roll Call Helper Row */}
            {isCaptainRollCall && (
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="text-[12px] text-cg-on-surface-variant truncate">
                  {sideTab === 'home'
                    ? 'Confirma si cada jugador llegó o está ausente'
                    : 'Lista del rival · Solo lectura'}
                </span>
                <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary shrink-0">
                  {sideTab === 'home'
                    ? `${homePresentCount} / ${homeConfirmedPlayers.length}`
                    : `${awayConfirmedPlayers.length} / ${awayPlayers.length}`}
                </span>
              </div>
            )}

            {visiblePlayers.length === 0 ? (
              <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-8 text-center text-[13px] text-cg-on-surface-variant">
                Aún no hay jugadores registrados en este lado.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {visiblePlayers.map((p) => {
                  const isPending = p.status === 'pending';
                  const isPlayerCaptain =
                    p.uid === match.organizerUid || p.username === match.organizerName;
                  const attStatus = getAttendance(p.uid);
                  const showEditableToggle =
                    isCaptainRollCall && sideTab === 'home' && !isPending;

                  if (showEditableToggle) {
                    return (
                      <div
                        key={`${p.uid}-${p.teamSide}`}
                        className="w-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-3 flex items-center justify-between gap-2.5"
                      >
                        <button
                          type="button"
                          onClick={() => handleOpenPlayer(p.uid, p.username, false)}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <span
                            className={`w-9 h-9 rounded-full font-mono text-[12px] font-semibold flex items-center justify-center shrink-0 ${
                              isPlayerCaptain
                                ? 'bg-cg-hero-bg text-cg-hero-accent'
                                : 'bg-cg-surface-container text-cg-on-surface'
                            }`}
                          >
                            {p.initials}
                          </span>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="text-[14px] font-semibold text-cg-on-surface truncate">
                                {p.username}
                              </span>
                              {p.verified && (
                                <Icon
                                  name="verified"
                                  size={14}
                                  filled
                                  className="text-cg-secondary shrink-0"
                                />
                              )}
                            </div>
                            <span className="text-[12px] text-cg-on-surface-variant truncate">
                              {isPlayerCaptain ? `Capitán · ${p.position}` : p.position}
                            </span>
                          </div>
                        </button>

                        <div
                          className="inline-flex items-center gap-1 rounded-full bg-cg-surface-low p-1 border border-cg-outline-variant/50 shrink-0"
                          role="group"
                          aria-label={`Asistencia de ${p.username}`}
                        >
                          <button
                            type="button"
                            aria-pressed={attStatus === 'present'}
                            onClick={() => setPlayerAttendance(match.id, p.uid, 'present')}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                              attStatus === 'present'
                                ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                                : 'text-cg-on-surface-variant hover:text-cg-on-surface'
                            }`}
                          >
                            Llegó
                          </button>
                          <button
                            type="button"
                            aria-pressed={attStatus === 'absent'}
                            onClick={() => setPlayerAttendance(match.id, p.uid, 'absent')}
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                              attStatus === 'absent'
                                ? 'bg-cg-error-container text-cg-on-error-container'
                                : 'text-cg-on-surface-variant hover:text-cg-on-surface'
                            }`}
                          >
                            Ausente
                          </button>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={`${p.uid}-${p.teamSide}`}
                      type="button"
                      onClick={() => handleOpenPlayer(p.uid, p.username, isPending)}
                      className={`w-full rounded-[16px] border p-3.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                        isPending
                          ? 'bg-cg-surface-low border-cg-outline-variant hover:bg-cg-surface-container'
                          : 'bg-cg-surface-lowest border-cg-outline-variant hover:bg-cg-surface-low'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-full font-mono text-[12px] font-semibold flex items-center justify-center shrink-0 ${
                            isPending
                              ? 'bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface-variant'
                              : sideTab === 'away'
                                ? 'bg-cg-tertiary text-cg-on-tertiary'
                                : 'bg-cg-surface-container text-cg-on-surface'
                          }`}
                        >
                          {p.initials}
                        </span>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-[14px] font-semibold text-cg-on-surface truncate">
                              {p.username}
                            </span>
                            {p.verified && (
                              <Icon
                                name="verified"
                                size={15}
                                filled
                                className="text-cg-secondary shrink-0"
                              />
                            )}
                          </div>
                          <span className="text-[12px] text-cg-on-surface-variant">
                            {p.position}
                            {isPending && isOrganizer ? ' · Tocar para revisar' : ''}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shrink-0 ${
                          isPending
                            ? 'bg-cg-error-container text-cg-on-error-container'
                            : 'bg-cg-secondary-container text-cg-on-secondary-container'
                        }`}
                      >
                        <Icon
                          name={isPending ? 'schedule' : 'check_circle'}
                          size={14}
                          filled={!isPending}
                        />
                        <span>
                          {isPending
                            ? 'Pendiente'
                            : isCaptainRollCall && sideTab === 'away'
                              ? 'Llegó'
                              : 'Confirmado'}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </main>

        {/* Sticky Bottom Action Footer */}
        <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-cg-surface-lowest/95 backdrop-blur-sm border-t border-cg-outline-variant px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:border-x sm:border-x-cg-outline-variant/60 flex flex-col gap-1.5">
          {isCaptainRollCall && !isMatchStarted && (
            <p className="text-center text-[12px] text-cg-on-surface-variant">
              {homeConfirmedPlayers.length === 0
                ? 'Sin jugadores confirmados aún · Puedes iniciar igual'
                : homeUnmarkedCount > 0
                  ? `Falta confirmar ${homeUnmarkedCount} ${homeUnmarkedCount === 1 ? 'jugador' : 'jugadores'} de tu equipo`
                  : 'Lista completa · Listo para iniciar el partido'}
            </p>
          )}
          <button
            type="button"
            disabled={isCaptainRollCall && !isMatchStarted && !canStartMatch}
            onClick={handlePrimaryCta}
            className={`w-full rounded-full py-3 px-4 text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors ${
              isCaptainRollCall
                ? isMatchStarted
                  ? 'bg-cg-hero-bg text-cg-hero-fg hover:opacity-90 cursor-pointer'
                  : canStartMatch
                    ? 'bg-cg-primary text-cg-on-primary hover:opacity-90 cursor-pointer'
                    : 'bg-cg-surface-container text-cg-on-surface-variant cursor-not-allowed'
                : isJoined
                  ? 'bg-cg-secondary-container text-cg-on-secondary-container hover:opacity-90 cursor-pointer'
                  : isPendingSelf
                    ? 'bg-cg-surface-container text-cg-on-surface border border-cg-outline-variant hover:bg-cg-error-container hover:text-cg-on-error-container cursor-pointer'
                    : 'bg-cg-primary text-cg-on-primary hover:opacity-90 cursor-pointer'
            }`}
          >
            <Icon
              name={
                isCaptainRollCall
                  ? isMatchStarted
                    ? 'sports_soccer'
                    : 'play_arrow'
                  : isJoined
                    ? 'check_circle'
                    : isPendingSelf
                      ? 'schedule'
                      : !isOrganizer && match.openToNearby && match.openSpots > 0
                        ? 'person_add'
                        : 'check_circle'
              }
              size={18}
              filled={!isCaptainRollCall && isJoined}
            />
            <span>
              {isCaptainRollCall
                ? isMatchStarted
                  ? 'Partido en curso · Ver marcador'
                  : 'Iniciar partido'
                : isJoined
                  ? 'Asistencia confirmada'
                  : isPendingSelf
                    ? 'Solicitud enviada · Cancelar'
                    : !isOrganizer && match.openToNearby && match.openSpots > 0
                      ? 'Solicitar unirme'
                      : 'Confirmar mi asistencia'}
            </span>
          </button>
        </footer>
      </div>

      {editOpen && (
        <AdminMatchModal
          match={match}
          onClose={() => setEditOpen(false)}
          onSave={(updates) => adminUpdateMatch(match.id, updates)}
          onDeleteRequest={() => setDeleteOpen(true)}
        />
      )}

      {deleteOpen && (
        <AdminConfirmModal
          title="¿Eliminar partido?"
          message={
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">{match.title}</strong> de
              Firestore.
            </>
          }
          onCancel={() => setDeleteOpen(false)}
          onConfirm={async () => {
            await adminDeleteMatch(match.id);
            setDeleteOpen(false);
            setEditOpen(false);
            goBack();
          }}
        />
      )}
    </AppShell>
  );
}
