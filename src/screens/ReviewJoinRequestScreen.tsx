import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, RivalryWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import { MatchParticipant } from '../types';

export function ReviewJoinRequestScreen() {
  const {
    matches,
    selectedMatchId,
    selectedPlayerUid,
    participantsByMatch,
    profiles,
    joinRequestNotes,
    decideJoinRequest,
    navigate,
    goBack,
  } = useApp();

  const match = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const participants = match ? participantsByMatch[match.id] || [] : [];

  const initialApplicant = useMemo<MatchParticipant | undefined>(() => {
    if (!match) return undefined;
    if (selectedPlayerUid) {
      const exact = participants.find((p) => p.uid === selectedPlayerUid);
      if (exact) return exact;
    }
    return participants.find((p) => p.status === 'pending') || participants[0];
  }, [match, participants, selectedPlayerUid]);

  const [snapshot] = useState<MatchParticipant | undefined>(initialApplicant);
  const [decision, setDecision] = useState<'none' | 'accept' | 'reject'>('none');
  const [busy, setBusy] = useState(false);

  const applicant = initialApplicant || snapshot;
  const applicantProfile = applicant
    ? profiles.find((p) => p.uid === applicant.uid || p.username === applicant.username)
    : undefined;
  const requestNote =
    match && applicant ? joinRequestNotes[`${match.id}:${applicant.uid}`] || '' : '';

  if (!match || !applicant) {
    return (
      <AppShell activeTab="home" showNav={false}>
        <div className="px-5 pt-6 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 space-y-3">
            <Icon name="person_search" size={32} className="text-cg-outline mx-auto" />
            <p className="font-headline text-base font-bold text-cg-on-surface">
              No hay solicitudes pendientes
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

  const handleDecision = async (next: 'accept' | 'reject') => {
    setBusy(true);
    try {
      await decideJoinRequest(match.id, applicant.uid, next, applicant.status, applicant);
      setDecision(next);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } finally {
      setBusy(false);
    }
  };

  const handleUndo = async () => {
    setBusy(true);
    try {
      await decideJoinRequest(
        match.id,
        applicant.uid,
        'undo',
        decision === 'accept' ? 'confirmed' : 'rejected',
        applicant,
      );
      setDecision('none');
    } finally {
      setBusy(false);
    }
  };

  return (
    <AppShell activeTab="home" showNav={false}>
      <div className="min-h-screen flex flex-col pb-24">
        {/* Contextual Header */}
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
                Vista de organizador
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                Revisar solicitud
              </h1>
            </div>
          </div>

          <span
            role="status"
            className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-[12px] font-medium tabular-nums shrink-0 whitespace-nowrap ${
              decision === 'reject'
                ? 'bg-cg-error-container text-cg-on-error-container'
                : 'bg-cg-secondary-container text-cg-on-secondary-container'
            }`}
          >
            {decision === 'accept'
              ? `${match.filledSpots}/${match.totalSpots}`
              : decision === 'reject'
                ? 'Rechazada'
                : `${match.openSpots} ${match.openSpots === 1 ? 'cupo libre' : 'cupos libres'}`}
          </span>
        </header>

        <main className="px-5 pt-2 flex flex-col gap-6">
          {/* Resolution Feedback Banner */}
          {decision !== 'none' && (
            <section
              aria-live="polite"
              className={`rounded-[16px] border p-5 flex flex-col gap-3 ${
                decision === 'accept'
                  ? 'bg-cg-secondary-container/60 border-cg-secondary/30'
                  : 'bg-cg-error-container/60 border-cg-error/30'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                    decision === 'accept'
                      ? 'bg-cg-secondary text-cg-on-secondary'
                      : 'bg-cg-error text-cg-on-error'
                  }`}
                >
                  <Icon name={decision === 'accept' ? 'check' : 'close'} size={20} />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-cg-on-surface">
                    {decision === 'accept' ? 'Jugador aceptado' : 'Solicitud rechazada'}
                  </h2>
                  <p className="text-[13px] leading-[19px] text-cg-on-surface-variant">
                    {decision === 'accept'
                      ? `${applicant.username} quedó confirmado en el partido (${match.filledSpots} / ${match.totalSpots}).`
                      : `La solicitud de ${applicant.username} fue rechazada y el cupo sigue abierto.`}
                  </p>
                </div>
              </div>
              <div className="flex justify-end border-t border-cg-outline-variant/60 pt-3">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleUndo()}
                  className="text-[12px] font-semibold text-cg-secondary hover:underline cursor-pointer disabled:opacity-50"
                >
                  Deshacer decisión
                </button>
              </div>
            </section>
          )}

          {/* 1. Compact Match Context Strip */}
          <section aria-label="Partido seleccionado">
            <div className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 px-4 py-3.5 flex items-center justify-between gap-3">
              <RivalryWatermark />
              <div className="relative z-10 flex flex-col gap-0.5 min-w-0">
                <span className="text-[14px] font-semibold text-white truncate">
                  {match.title}
                </span>
                <span className="font-mono text-[12px] tabular-nums text-white/75 truncate">
                  {MODALITY_LABELS[match.modality]} · {match.dateLabel} {match.timeLabel}
                </span>
              </div>
              <span className="relative z-10 font-mono text-[12px] font-semibold tabular-nums text-cg-hero-accent shrink-0">
                {match.filledSpots} / {match.totalSpots}
              </span>
            </div>
          </section>

          {/* 2. Applicant Profile Card */}
          <section aria-labelledby="applicant-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="applicant-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                Jugador solicitante
              </h2>
              <button
                type="button"
                onClick={() => navigate('public-profile', { playerUid: applicant.uid })}
                className="text-[12px] font-semibold text-cg-secondary hover:underline cursor-pointer"
              >
                Ver perfil
              </button>
            </div>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-cg-hero-bg text-cg-hero-accent border border-cg-hero-accent/30 font-headline text-[20px] font-bold flex items-center justify-center shrink-0">
                  {applicant.initials}
                </div>

                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="flex items-center gap-1 min-w-0">
                    <h3 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                      {applicant.username}
                    </h3>
                    {applicant.verified && (
                      <Icon
                        name="verified"
                        size={18}
                        filled
                        className="text-cg-secondary shrink-0"
                      />
                    )}
                  </div>
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    {applicantProfile?.city || match.city} · {applicant.position}
                  </span>
                </div>
              </div>

              {/* Key Player Metrics */}
              <div className="grid grid-cols-3 gap-2 rounded-[10px] bg-cg-surface-low p-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                    Liga
                  </span>
                  <span className="font-mono text-[12px] font-medium text-cg-on-surface truncate">
                    {applicantProfile?.league || 'Sin liga'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                    Reputación
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono text-[12px] font-medium tabular-nums text-cg-on-surface">
                    <Icon name="star" size={14} filled className="text-amber-500" />
                    {applicantProfile && applicantProfile.reputation > 0
                      ? applicantProfile.reputation.toFixed(1)
                      : '—'}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                    Asistencia
                  </span>
                  <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
                    {applicantProfile && applicantProfile.attendanceRate > 0
                      ? `${applicantProfile.attendanceRate}%`
                      : '—'}
                  </span>
                </div>
              </div>
            </article>
          </section>

          {/* 3. Selected Position */}
          <section aria-labelledby="selected-position-heading" className="flex flex-col gap-3">
            <h2
              id="selected-position-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
            >
              Posición seleccionada
            </h2>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-cg-primary text-cg-on-primary flex items-center justify-center shrink-0">
                  <Icon name="sports_soccer" size={20} />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[15px] font-semibold text-cg-on-surface">
                    {applicant.position}
                  </span>
                  <span className="text-[12px] text-cg-on-surface-variant">
                    Encaja con el cupo disponible
                  </span>
                </div>
              </div>

              <span className="rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 text-[12px] font-semibold shrink-0">
                Disponible
              </span>
            </article>
          </section>

          {/* 4. Applicant Message */}
          <section aria-labelledby="applicant-message-heading" className="flex flex-col gap-3">
            <h2
              id="applicant-message-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
            >
              Mensaje del jugador
            </h2>

            <article className="rounded-[16px] bg-cg-surface-low border border-cg-outline-variant p-4">
              <p className="text-[14px] leading-[20px] text-cg-on-surface">
                {requestNote
                  ? `“${requestNote}”`
                  : 'El jugador no adjuntó un mensaje adicional en esta solicitud.'}
              </p>
            </article>
          </section>
        </main>

        {/* Sticky Bottom Action Bar */}
        <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-cg-surface-lowest/95 backdrop-blur-sm border-t border-cg-outline-variant px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:border-x sm:border-x-cg-outline-variant/60">
          {decision === 'none' ? (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDecision('reject')}
                className="rounded-full bg-cg-surface-lowest border border-cg-outline-variant py-3 px-4 text-[14px] font-semibold text-cg-error flex items-center justify-center gap-1.5 hover:bg-cg-error-container/40 transition-colors cursor-pointer disabled:opacity-50"
              >
                <Icon name="close" size={18} />
                <span>Rechazar</span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleDecision('accept')}
                className="rounded-full bg-cg-primary text-cg-on-primary py-3 px-4 text-[14px] font-semibold flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50"
              >
                <Icon name="check" size={18} />
                <span>Aceptar</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => navigate('match-detail', { matchId: match.id })}
                className="rounded-full bg-cg-surface-low border border-cg-outline-variant py-3 px-4 text-[14px] font-semibold text-cg-on-surface hover:bg-cg-surface-container cursor-pointer"
              >
                Ver partido
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="rounded-full bg-cg-primary text-cg-on-primary py-3 px-4 text-[14px] font-semibold hover:opacity-90 cursor-pointer"
              >
                Inicio
              </button>
            </div>
          )}
        </footer>
      </div>
    </AppShell>
  );
}
