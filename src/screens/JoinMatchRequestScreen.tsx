import React, { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, RivalryWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { formatClp, MODALITY_LABELS } from '../data/seedData';
import { Position } from '../types';

const POSITIONS: Position[] = ['Arquero', 'Defensa', 'Mediocampista', 'Delantero'];
const QUICK_MESSAGES = [
  { label: '+ Llego 15 min antes', text: 'Llego 15 min antes.' },
  { label: '+ Llevo petos', text: 'Llevo petos.' },
  { label: '+ Soy polifuncional', text: 'Puedo cubrir otra posición si hace falta.' },
];

export function JoinMatchRequestScreen() {
  const {
    matches,
    selectedMatchId,
    participantsByMatch,
    profile,
    user,
    submitJoinRequest,
    cancelJoinRequest,
    navigate,
    goBack,
  } = useApp();

  const match = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const currentUid = user?.uid || profile.uid;

  const existingSelf = match
    ? (participantsByMatch[match.id] || []).find((p) => p.uid === currentUid)
    : undefined;

  const [selectedPosition, setSelectedPosition] = useState<Position>(
    existingSelf?.position || profile.position || 'Mediocampista',
  );
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(existingSelf?.status === 'pending');
  const [submitting, setSubmitting] = useState(false);

  if (!match) {
    return (
      <AppShell activeTab="explore" showNav={false}>
        <div className="px-5 pt-6 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 space-y-3">
            <Icon name="sports_soccer" size={32} className="text-cg-outline mx-auto" />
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

  const handleQuickMessage = (snippet: string) => {
    setMessage((prev) => {
      const trimmed = prev.trim();
      const next = trimmed ? `${trimmed} ${snippet}` : snippet;
      return next.slice(0, 160);
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const ok = await submitJoinRequest(match.id, selectedPosition, message);
      if (ok) {
        setSent(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = async () => {
    await cancelJoinRequest(match.id);
    setSent(false);
  };

  return (
    <AppShell activeTab="explore" showNav={false}>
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
                Falta uno · Cupo individual
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                Solicitar unirme
              </h1>
            </div>
          </div>

          <span
            role="status"
            className={`inline-flex items-center rounded-full px-3 py-1 font-mono text-[12px] font-medium tabular-nums shrink-0 whitespace-nowrap ${
              sent
                ? 'bg-cg-surface-low text-cg-on-surface-variant border border-cg-outline-variant'
                : 'bg-cg-secondary-container text-cg-on-secondary-container'
            }`}
          >
            {sent
              ? 'Pendiente'
              : `${match.openSpots} ${match.openSpots === 1 ? 'cupo libre' : 'cupos libres'}`}
          </span>
        </header>

        <main className="px-5 pt-2 flex flex-col gap-6">
          {/* Sent Confirmation Banner */}
          {sent && (
            <section
              aria-live="polite"
              className="rounded-[16px] bg-cg-secondary-container/60 border border-cg-secondary/30 p-5 flex flex-col gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-cg-secondary text-cg-on-secondary flex items-center justify-center shrink-0">
                  <Icon name="schedule_send" size={20} />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <h2 className="font-headline text-[18px] leading-[24px] font-semibold text-cg-on-surface">
                    Solicitud enviada
                  </h2>
                  <p className="text-[13px] leading-[19px] text-cg-on-surface-variant">
                    Tu solicitud está pendiente de aprobación por{' '}
                    <strong className="font-semibold text-cg-on-surface">
                      {match.organizerName}
                    </strong>
                    . Te avisaremos apenas responda.
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-cg-secondary/20 pt-3">
                <span className="font-mono text-[12px] font-medium text-cg-on-secondary-container">
                  Posición: {selectedPosition}
                </span>
                <button
                  type="button"
                  onClick={() => void handleCancel()}
                  className="text-[12px] font-semibold text-cg-error hover:underline cursor-pointer"
                >
                  Cancelar solicitud
                </button>
              </div>
            </section>
          )}

          {/* 1. Match Summary Hero Card */}
          <section aria-label="Resumen del partido">
            <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
              <RivalryWatermark />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[12px] font-semibold text-cg-hero-accent">
                    {MODALITY_LABELS[match.modality]} ·{' '}
                    {match.matchType === 'ranked' ? 'Ranked' : 'Amistoso'}
                  </span>
                  <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-white truncate">
                    {match.title}
                  </h2>
                </div>
                <span className="font-mono text-[14px] font-semibold tabular-nums text-cg-hero-accent shrink-0">
                  {formatClp(match.feeClp)} CLP
                </span>
              </div>

              <div className="relative z-10 grid grid-cols-2 gap-3 rounded-[10px] bg-white/10 border border-white/15 p-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-white/70">Fecha y hora</span>
                  <span className="font-mono text-[12px] font-medium tabular-nums text-white">
                    {match.dateLabel} · {match.timeLabel}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[11px] font-semibold text-white/70">Ubicación</span>
                  <span className="font-mono text-[12px] font-medium text-white truncate">
                    {match.city}
                    {match.distanceKm ? ` · ${match.distanceKm} km` : ''}
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] font-semibold text-white/70">Cupos</span>
                  <span className="font-mono text-[12px] font-medium tabular-nums text-cg-hero-accent">
                    {match.filledSpots} / {match.totalSpots} confirmados
                  </span>
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[11px] font-semibold text-white/70">Organizador</span>
                  <button
                    type="button"
                    onClick={() =>
                      navigate('public-profile', { playerUid: match.organizerUid })
                    }
                    className="inline-flex items-center gap-1 text-[12px] font-semibold text-white hover:text-cg-hero-accent transition-colors text-left cursor-pointer truncate"
                  >
                    <span className="truncate">{match.organizerName}</span>
                    <Icon
                      name="verified"
                      size={14}
                      filled
                      className="text-cg-hero-accent shrink-0"
                    />
                  </button>
                </div>
              </div>
            </article>
          </section>

          {/* 2. Individual Player Preview Card */}
          <section aria-labelledby="player-preview-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="player-preview-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                Tu perfil en la solicitud
              </h2>
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Vista individual
              </span>
            </div>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-full bg-cg-hero-bg text-cg-hero-accent border border-cg-hero-accent/30 flex items-center justify-center shrink-0">
                    <span className="font-headline text-[15px] font-semibold">
                      {profile.initials}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="text-[15px] font-semibold text-cg-on-surface truncate">
                        {profile.username}
                      </span>
                      {profile.verified && (
                        <Icon
                          name="verified"
                          size={16}
                          filled
                          className="text-cg-secondary shrink-0"
                        />
                      )}
                    </div>
                    <span className="font-mono text-[12px] tabular-nums text-cg-on-surface-variant">
                      {profile.league} · {profile.points.toLocaleString('es-CL')} pts
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1 rounded-full bg-cg-surface-low border border-cg-outline-variant px-3 py-1 shrink-0">
                  <Icon name="star" size={14} filled className="text-amber-500" />
                  <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface">
                    {profile.reputation > 0 ? profile.reputation.toFixed(1) : '—'}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2 rounded-[10px] bg-cg-surface-low p-3">
                <Icon
                  name="info"
                  size={17}
                  className="text-cg-on-surface-variant shrink-0 mt-0.5"
                />
                <p className="text-[12px] leading-relaxed text-cg-on-surface-variant">
                  Al enviar la solicitud, el organizador verá tu apodo, liga, reputación y posición
                  para coordinar el cupo.
                </p>
              </div>
            </article>
          </section>

          {/* 3. Position Selector */}
          <section aria-labelledby="position-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="position-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                ¿En qué posición juegas?
              </h2>
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Requerido
              </span>
            </div>

            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="position-heading">
              {POSITIONS.map((pos) => {
                const active = selectedPosition === pos;
                return (
                  <button
                    key={pos}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={sent}
                    onClick={() => setSelectedPosition(pos)}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-colors cursor-pointer disabled:opacity-65 ${
                      active
                        ? 'bg-cg-primary text-cg-on-primary border border-cg-primary'
                        : 'bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low'
                    }`}
                  >
                    {pos}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Optional Message to Organizer */}
          <section aria-labelledby="message-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <label
                htmlFor="organizer-message"
                id="message-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                Mensaje al organizador
              </label>
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Opcional
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_MESSAGES.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  disabled={sent}
                  onClick={() => handleQuickMessage(item.text)}
                  className="rounded-full bg-cg-surface-low border border-cg-outline-variant px-3 py-1 text-[12px] font-semibold text-cg-on-surface-variant hover:text-cg-on-surface transition-colors cursor-pointer disabled:opacity-50"
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-1.5">
              <textarea
                id="organizer-message"
                rows={3}
                maxLength={160}
                disabled={sent}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ej: Hola, juego de mediocampista y confirmo asistencia puntual..."
                className="w-full rounded-[12px] bg-cg-surface-lowest border border-cg-outline-variant p-3 text-[14px] text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary resize-none disabled:opacity-65"
              />
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-medium text-cg-on-surface-variant">
                  Pago presencial o transferencia al confirmar
                </span>
                <span className="font-mono text-[11px] tabular-nums text-cg-on-surface-variant shrink-0">
                  {message.length} / 160
                </span>
              </div>
            </div>
          </section>
        </main>

        {/* Sticky Bottom Action Bar */}
        <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-cg-surface-lowest/95 backdrop-blur-sm border-t border-cg-outline-variant px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:border-x sm:border-x-cg-outline-variant/60">
          {!sent ? (
            <div className="flex items-center gap-3">
              <div className="flex flex-col shrink-0">
                <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                  Cuota
                </span>
                <span className="font-mono text-[14px] font-semibold tabular-nums text-cg-on-surface">
                  {formatClp(match.feeClp)}
                </span>
              </div>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="flex-1 rounded-full bg-cg-primary text-cg-on-primary py-3 px-5 text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
              >
                <Icon name="send" size={18} />
                <span>{submitting ? 'Enviando...' : 'Enviar solicitud'}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate('match-detail', { matchId: match.id })}
                className="rounded-full bg-cg-surface-low border border-cg-outline-variant py-3 px-4 text-[13px] font-semibold text-cg-on-surface hover:bg-cg-surface-container cursor-pointer"
              >
                Ver partido
              </button>
              <button
                type="button"
                onClick={() => navigate('home')}
                className="rounded-full bg-cg-primary text-cg-on-primary py-3 px-4 text-[13px] font-semibold hover:opacity-90 cursor-pointer"
              >
                Volver al inicio
              </button>
            </div>
          )}
        </footer>
      </div>
    </AppShell>
  );
}
