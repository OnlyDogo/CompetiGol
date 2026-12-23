import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import { TournamentStatus } from '../types';

type StatusFilter = 'all' | TournamentStatus;

export function TournamentsScreen() {
  const { tournaments, enrolledTournamentIds, toggleTournamentEnrollment, navigate, goBack } = useApp();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [rulesOpen, setRulesOpen] = useState(false);
  const [bracketOpen, setBracketOpen] = useState(false);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return tournaments;
    return tournaments.filter((t) => t.status === statusFilter);
  }, [tournaments, statusFilter]);

  return (
    <AppShell activeTab="tournaments">
      <div className="px-4 pt-5 space-y-5">
        {/* Header */}
        <header className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3 min-w-0">
              <button
                type="button"
                onClick={goBack}
                aria-label="Volver a Ranking"
                className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer mt-0.5"
              >
                <Icon name="arrow_back" size={20} />
              </button>
              <div className="min-w-0">
                <h1 className="font-headline text-3xl font-bold tracking-tight text-cg-on-surface leading-tight">
                  Torneos
                </h1>
                <p className="text-sm text-cg-on-surface-variant mt-0.5">
                  Competiciones oficiales de Talcahuano y Gran Concepción.
                </p>
              </div>
            </div>
          </div>
          <span className="self-start sm:self-auto inline-flex items-center gap-1.5 rounded-full bg-cg-tertiary text-cg-on-tertiary px-4 py-2 text-xs font-bold whitespace-nowrap">
            <Icon name="bolt" size={16} filled />
            <span>x2 pts Ranking</span>
          </span>
        </header>

        {/* Collapsible Governance Rules */}
        <section className="rounded-3xl bg-cg-surface-lowest border border-cg-outline-variant overflow-hidden">
          <button
            type="button"
            onClick={() => setRulesOpen((v) => !v)}
            className="w-full px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-cg-surface-low transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-2 text-sm font-semibold text-cg-on-surface">
              <Icon name="gavel" size={18} className="text-cg-secondary" />
              <span>¿Cómo se abren los torneos?</span>
            </span>
            <Icon
              name={rulesOpen ? 'expand_less' : 'expand_more'}
              size={20}
              className="text-cg-on-surface-variant"
            />
          </button>
          {rulesOpen && (
            <div className="px-5 pb-4 pt-2 border-t border-cg-outline-variant text-xs text-cg-on-surface-variant space-y-2 leading-relaxed">
              <p>
                Solo la Administración verificada o moderadores autorizados pueden abrir torneos
                oficiales con puntaje doble en el ranking regional.
              </p>
              <p>
                Los cupos se reservan por equipo completo y los marcadores se validan con ambos
                capitanes más acta de mesa.
              </p>
            </div>
          )}
        </section>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'abierto', label: 'Abiertos' },
              { id: 'en-curso', label: 'En curso' },
              { id: 'finalizado', label: 'Finalizados' },
            ] as { id: StatusFilter; label: string }[]
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cg-primary text-cg-on-primary'
                    : 'bg-cg-surface-low text-cg-on-surface-variant hover:bg-cg-surface-container hover:text-cg-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tournament Cards */}
        <div className="flex flex-col gap-4">
          {filtered.length === 0 && (
            <div className="rounded-3xl bg-cg-surface-lowest border border-cg-outline-variant p-10 text-center space-y-2">
              <Icon name="trophy" size={34} className="text-cg-outline mx-auto" />
              <p className="font-headline text-base font-bold text-cg-on-surface">
                {tournaments.length === 0 ? 'No hay torneos publicados' : 'Sin torneos en este filtro'}
              </p>
              <p className="text-xs text-cg-on-surface-variant">
                {tournaments.length === 0
                  ? 'Cuando se abra un torneo oficial aparecerá aquí.'
                  : 'Prueba seleccionando otra categoría.'}
              </p>
            </div>
          )}
          {filtered.map((t) => {
            const enrolled = enrolledTournamentIds.includes(t.id);
            const pct = Math.min(100, Math.round((t.enrolledCount / t.totalTeams) * 100));
            const isOpen = t.status === 'abierto';
            const isActive = t.status === 'en-curso';

            return (
              <article
                key={t.id}
                className={`rounded-3xl p-5 sm:p-6 flex flex-col justify-between gap-4 border ${
                  isOpen
                    ? 'bg-cg-hero-bg text-cg-hero-fg border-white/10'
                    : 'bg-cg-surface-lowest text-cg-on-surface border-cg-outline-variant'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className={`font-semibold uppercase tracking-wider ${
                        isOpen ? 'text-cg-hero-accent' : 'text-cg-secondary'
                      }`}
                    >
                      {isOpen ? 'Inscripciones abiertas' : isActive ? 'En curso' : 'Finalizado'} ·{' '}
                      {MODALITY_LABELS[t.modality]}
                    </span>
                    <span className={`font-mono ${isOpen ? 'text-white/80' : 'text-cg-on-surface-variant'}`}>
                      x{t.pointsMultiplier} pts
                    </span>
                  </div>

                  <h2 className={`font-headline text-2xl font-bold tracking-tight ${isOpen ? 'text-white' : ''}`}>
                    {t.name}
                  </h2>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs opacity-80">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="calendar_today" size={14} />
                      {t.dateLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Icon name="stadium" size={14} />
                      {t.venue}
                    </span>
                    <span>{t.organizerLabel}</span>
                  </div>
                </div>

                {/* Progress / Bracket / Champion */}
                {isOpen && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="opacity-75">Equipos inscritos</span>
                      <span className="font-mono font-semibold tabular-nums">
                        {t.enrolledCount}/{t.totalTeams}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-cg-hero-track overflow-hidden">
                      <div
                        className="h-full rounded-full bg-cg-hero-accent transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )}

                {isActive && (
                  <div className="rounded-2xl bg-cg-surface-low p-3.5 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-cg-on-surface">
                        {t.bracketNote || 'Fase eliminatoria'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setBracketOpen((v) => !v)}
                        className="text-xs font-semibold text-cg-secondary hover:underline cursor-pointer"
                      >
                        {bracketOpen ? 'Ocultar llave' : 'Ver llave'}
                      </button>
                    </div>
                    {bracketOpen && (
                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-cg-outline-variant text-xs">
                        <div className="rounded-xl bg-cg-surface-lowest p-2.5">
                          <div className="font-semibold">Atlético CAP vs UDEC</div>
                          <div className="text-[11px] font-mono text-cg-on-surface-variant">
                            21:00 · Cancha 1
                          </div>
                        </div>
                        <div className="rounded-xl bg-cg-surface-lowest p-2.5">
                          <div className="font-semibold">Puerto Sur vs Brisa</div>
                          <div className="text-[11px] font-mono text-cg-on-surface-variant">
                            22:00 · Cancha 2
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {t.champion && (
                  <div className="rounded-2xl bg-cg-secondary-container text-cg-on-secondary-container px-4 py-3 flex items-center gap-2.5 text-xs font-semibold">
                    <Icon name="emoji_events" size={18} filled />
                    <span>Campeón oficial: {t.champion}</span>
                  </div>
                )}

                {/* Actions */}
                <div className="flex items-center gap-2.5 pt-2">
                  {isOpen && (
                    <button
                      type="button"
                      onClick={() => void toggleTournamentEnrollment(t.id)}
                      className={`flex-1 rounded-full py-2.5 px-4 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        enrolled
                          ? 'bg-white/15 text-white hover:bg-white/25'
                          : 'bg-cg-hero-accent text-[#131F18] hover:opacity-90'
                      }`}
                    >
                      {enrolled ? 'Retirar equipo' : 'Inscribir equipo'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => navigate('tournament-detail', { tournamentId: t.id })}
                    className={`rounded-full py-2.5 px-4 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                      isOpen
                        ? 'bg-white/12 text-white hover:bg-white/22'
                        : 'flex-1 bg-cg-primary text-cg-on-primary hover:opacity-90'
                    }`}
                  >
                    Ver detalle
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}
