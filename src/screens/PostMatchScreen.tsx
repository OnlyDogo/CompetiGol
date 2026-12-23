import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, RivalryWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';

const HONOR_TAGS = ['Juego limpio', 'Puntualidad', 'Buen ambiente'];
const REPORT_REASONS = ['Resultado falso', 'Conducta antideportiva', 'Ausencia'];

export function PostMatchScreen() {
  const {
    matches,
    selectedMatchId,
    participantsByMatch,
    submitPostMatch,
    submitReport,
    goBack,
  } = useApp();

  const match = matches.find((m) => m.id === selectedMatchId) || matches[0];

  const [roleView, setRoleView] = useState<'captain' | 'player'>('captain');
  const [honoredRival, setHonoredRival] = useState(false);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [mvpPlayer, setMvpPlayer] = useState('');
  const [homeScore, setHomeScore] = useState(match?.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(match?.awayScore ?? 0);
  const [scoreSubmitted, setScoreSubmitted] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState(REPORT_REASONS[0]);
  const [saving, setSaving] = useState(false);

  const isCaptain = roleView === 'captain';

  const rivalPlayers = useMemo(() => {
    if (!match) return [];
    const list = participantsByMatch[match.id] || [];
    const away = list.filter((p) => p.teamSide === 'away');
    if (away.length > 0) return away;
    return list;
  }, [match, participantsByMatch]);

  if (!match) {
    return (
      <AppShell activeTab="home" showNav={false}>
        <div className="px-5 pt-6 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 space-y-3">
            <Icon name="sports_soccer" size={32} className="text-cg-outline mx-auto" />
            <p className="font-headline text-base font-bold text-cg-on-surface">
              No hay partido para calificar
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

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async () => {
    if (!isCaptain) return;
    setSaving(true);
    try {
      await submitPostMatch({
        matchId: match.id,
        honoredRival,
        honorTags: selectedTags,
        mvpPlayer,
        homeScore,
        awayScore,
      });
      setScoreSubmitted(true);
    } finally {
      setSaving(false);
    }
  };

  const handleSendReport = async () => {
    await submitReport('match', match.id, reportReason);
    setReportOpen(false);
  };

  const awayAcronym = match.awayTeamAcronym || 'RIV';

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
                {match.title} · {MODALITY_LABELS[match.modality]}
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                Post-partido
              </h1>
            </div>
          </div>

          <span
            role="status"
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-mono text-[12px] font-medium shrink-0 ${
              isCaptain
                ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                : 'bg-cg-surface-container text-cg-on-surface-variant'
            }`}
          >
            {isCaptain && <Icon name="verified" size={15} filled />}
            <span>{isCaptain ? 'Capitán' : 'Jugador'}</span>
          </span>
        </header>

        <main className="px-5 pt-2 flex flex-col gap-6">
          {/* Match Summary & Role Switcher Hero */}
          <section aria-label="Resumen del encuentro">
            <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-4 flex flex-col gap-3.5">
              <RivalryWatermark />

              <div className="relative z-10 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-8 h-8 rounded-full bg-cg-hero-track border border-cg-hero-accent/30 text-cg-hero-accent font-mono text-[11px] font-semibold flex items-center justify-center shrink-0">
                    {match.homeTeamAcronym}
                  </span>
                  <span className="text-[13px] font-semibold text-white truncate">
                    {match.homeTeamName}
                  </span>
                </div>
                <span className="font-mono text-[11px] text-white/70 shrink-0">vs</span>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[13px] font-semibold text-white truncate text-right">
                    {match.awayTeamName || 'Rival'}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-cg-hero-accent text-[#131F18] font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {awayAcronym}
                  </span>
                </div>
              </div>

              <div
                className="relative z-10 grid grid-cols-2 gap-1 rounded-full bg-white/10 border border-white/15 p-1"
                role="group"
                aria-label="Vista según rol"
              >
                <button
                  type="button"
                  aria-pressed={isCaptain}
                  onClick={() => setRoleView('captain')}
                  className={`rounded-full py-1.5 px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
                    isCaptain
                      ? 'bg-cg-hero-accent text-[#131F18]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Vista Capitán
                </button>
                <button
                  type="button"
                  aria-pressed={!isCaptain}
                  onClick={() => setRoleView('player')}
                  className={`rounded-full py-1.5 px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
                    !isCaptain
                      ? 'bg-cg-hero-accent text-[#131F18]'
                      : 'text-white/75 hover:text-white'
                  }`}
                >
                  Vista Jugador
                </button>
              </div>
            </article>
          </section>

          {/* 1. Honor al equipo rival */}
          <section aria-labelledby="honor-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="honor-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                Honor al rival
              </h2>
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Para todos
              </span>
            </div>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[15px] font-semibold text-cg-on-surface truncate">
                    {match.awayTeamName || 'Equipo rival'}
                  </span>
                  <span className="text-[12px] text-cg-on-surface-variant">
                    Reconoce su juego limpio y respeto
                  </span>
                </div>
                <button
                  type="button"
                  aria-pressed={honoredRival}
                  onClick={() => setHonoredRival((v) => !v)}
                  className={`rounded-full px-3 py-2 text-[12px] font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                    honoredRival
                      ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                      : 'bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface hover:bg-cg-secondary-container hover:text-cg-on-secondary-container'
                  }`}
                >
                  <Icon name="thumb_up" size={16} filled={honoredRival} />
                  <span>{honoredRival ? 'Honor enviado' : 'Dar honor'}</span>
                </button>
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                {HONOR_TAGS.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleTag(tag)}
                      className={`rounded-full px-3 py-1 text-[12px] font-semibold transition-colors cursor-pointer ${
                        active
                          ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                          : 'bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface-variant hover:text-cg-on-surface'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </article>
          </section>

          {/* 2. Estrella del rival (Solo Capitán) */}
          <section aria-labelledby="mvp-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="mvp-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                Estrella del rival
              </h2>
              <span className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-2.5 py-0.5 text-[11px] font-semibold">
                Solo Capitán
              </span>
            </div>

            {rivalPlayers.length === 0 ? (
              <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 text-[13px] text-cg-on-surface-variant">
                Aún no hay jugadores inscritos en este partido para nominar como estrella.
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {rivalPlayers.map((player) => {
                  const selected = mvpPlayer === player.username && isCaptain;
                  return (
                    <button
                      key={`${player.uid}-${player.teamSide}`}
                      type="button"
                      disabled={!isCaptain}
                      aria-pressed={selected}
                      onClick={() => setMvpPlayer(player.username)}
                      className={`w-full rounded-[16px] border p-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed ${
                        selected
                          ? 'bg-cg-surface-low border-cg-primary'
                          : 'bg-cg-surface-lowest border-cg-outline-variant hover:bg-cg-surface-low'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-9 h-9 rounded-full font-mono text-[12px] font-semibold flex items-center justify-center shrink-0 ${
                            selected
                              ? 'bg-cg-tertiary text-cg-on-tertiary'
                              : 'bg-cg-surface-container text-cg-on-surface'
                          }`}
                        >
                          {player.initials}
                        </span>
                        <div className="flex flex-col items-start gap-0.5 min-w-0">
                          <span className="text-[14px] font-semibold text-cg-on-surface truncate">
                            {player.username}
                          </span>
                          <span className="text-[12px] text-cg-on-surface-variant">
                            {player.position}
                          </span>
                        </div>
                      </div>
                      <Icon
                        name="star"
                        size={22}
                        filled={selected}
                        className={selected ? 'text-cg-primary' : 'text-cg-on-surface-variant'}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            {!isCaptain && (
              <p className="text-[12px] text-cg-on-surface-variant">
                Solo el capitán de tu equipo puede elegir al jugador estrella del rival.
              </p>
            )}
          </section>

          {/* 3. Marcador oficial (Solo Capitán) */}
          <section aria-labelledby="score-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="score-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                Marcador oficial
              </h2>
              <span className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-2.5 py-0.5 text-[11px] font-semibold">
                Solo Capitán
              </span>
            </div>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                {/* Local Score */}
                <div className="rounded-[10px] bg-cg-surface-low p-3 flex flex-col items-center gap-2">
                  <span className="font-mono text-[12px] font-medium text-cg-on-surface-variant">
                    {match.homeTeamAcronym}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={!isCaptain}
                      onClick={() => setHomeScore((s) => Math.max(0, s - 1))}
                      aria-label={`Restar gol a ${match.homeTeamName}`}
                      className="w-8 h-8 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface disabled:opacity-45 cursor-pointer"
                    >
                      <Icon name="remove" size={18} />
                    </button>
                    <span className="font-headline text-[28px] leading-[34px] font-bold tabular-nums text-cg-on-surface min-w-7 text-center">
                      {homeScore}
                    </span>
                    <button
                      type="button"
                      disabled={!isCaptain}
                      onClick={() => setHomeScore((s) => Math.min(99, s + 1))}
                      aria-label={`Sumar gol a ${match.homeTeamName}`}
                      className="w-8 h-8 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface disabled:opacity-45 cursor-pointer"
                    >
                      <Icon name="add" size={18} />
                    </button>
                  </div>
                </div>

                {/* Away Score */}
                <div className="rounded-[10px] bg-cg-surface-low p-3 flex flex-col items-center gap-2">
                  <span className="font-mono text-[12px] font-medium text-cg-on-surface-variant">
                    {awayAcronym}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      disabled={!isCaptain}
                      onClick={() => setAwayScore((s) => Math.max(0, s - 1))}
                      aria-label="Restar gol al rival"
                      className="w-8 h-8 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface disabled:opacity-45 cursor-pointer"
                    >
                      <Icon name="remove" size={18} />
                    </button>
                    <span className="font-headline text-[28px] leading-[34px] font-bold tabular-nums text-cg-on-surface min-w-7 text-center">
                      {awayScore}
                    </span>
                    <button
                      type="button"
                      disabled={!isCaptain}
                      onClick={() => setAwayScore((s) => Math.min(99, s + 1))}
                      aria-label="Sumar gol al rival"
                      className="w-8 h-8 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface disabled:opacity-45 cursor-pointer"
                    >
                      <Icon name="add" size={18} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Verification & Anti-fraud Notice */}
              <div className="rounded-[10px] bg-cg-surface-low border border-cg-outline-variant p-3 flex items-start gap-2.5">
                <Icon name="gavel" size={18} className="text-cg-secondary shrink-0 mt-0.5" />
                <p className="text-[12px] leading-relaxed text-cg-on-surface-variant">
                  Ambos equipos deben registrar el mismo resultado. Si no coinciden, se convoca a un
                  segundo registro; falsificar el marcador conlleva penalización.
                </p>
              </div>

              {scoreSubmitted && (
                <div
                  role="status"
                  className="rounded-[10px] bg-cg-secondary-container text-cg-on-secondary-container p-3 flex items-center gap-2"
                >
                  <Icon name="check_circle" size={18} filled />
                  <span className="text-[12px] font-semibold">
                    Marcador {match.homeTeamAcronym} {homeScore} – {awayScore} {awayAcronym}{' '}
                    registrado. Esperando confirmación rival.
                  </span>
                </div>
              )}
            </article>
          </section>

          {/* 4. Reportar jugador o equipo */}
          <section aria-label="Reportar conducta" className="flex flex-col gap-2">
            <button
              type="button"
              aria-expanded={reportOpen}
              onClick={() => setReportOpen((o) => !o)}
              className="w-full rounded-full bg-cg-surface-lowest border border-cg-outline-variant text-cg-error py-3 px-4 text-[14px] font-semibold flex items-center justify-center gap-2 hover:bg-cg-error-container hover:text-cg-on-error-container transition-colors cursor-pointer"
            >
              <Icon name="flag" size={18} />
              <span>Reportar jugador o equipo</span>
            </button>

            {reportOpen && (
              <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-semibold text-cg-on-surface">
                    Enviar reporte a moderación
                  </span>
                  <span className="text-[12px] text-cg-on-surface-variant">
                    Selecciona el motivo del incidente
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {REPORT_REASONS.map((reason) => {
                    const active = reportReason === reason;
                    return (
                      <button
                        key={reason}
                        type="button"
                        onClick={() => setReportReason(reason)}
                        className={`rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-cg-error-container text-cg-on-error-container'
                            : 'bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface-variant'
                        }`}
                      >
                        {reason}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => void handleSendReport()}
                  className="w-full rounded-full bg-cg-error text-cg-on-error py-2.5 px-4 text-[12px] font-semibold cursor-pointer"
                >
                  Confirmar reporte
                </button>
              </div>
            )}
          </section>
        </main>

        {/* Sticky Bottom Action Footer */}
        <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-cg-surface-lowest/95 backdrop-blur-sm border-t border-cg-outline-variant px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:border-x sm:border-x-cg-outline-variant/60">
          <button
            type="button"
            disabled={!isCaptain || saving}
            onClick={() => void handleSubmit()}
            className={`w-full rounded-full py-3 px-4 text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors ${
              isCaptain
                ? 'bg-cg-primary text-cg-on-primary hover:opacity-90 cursor-pointer disabled:opacity-60'
                : 'bg-cg-surface-container text-cg-on-surface-variant cursor-not-allowed'
            }`}
          >
            <Icon name="scoreboard" size={18} />
            <span>
              {!isCaptain
                ? 'Solo habilitado para el capitán'
                : saving
                  ? 'Guardando...'
                  : 'Registrar resultado del partido'}
            </span>
          </button>
        </footer>
      </div>
    </AppShell>
  );
}
