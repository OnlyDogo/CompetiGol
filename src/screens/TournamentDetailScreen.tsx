import React, { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, LaurelArcWatermark, PuertoCupSvg } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import { AdminConfirmModal, AdminTournamentModal } from '../components/admin/AdminModals';

type RoundTab = 'cuartos' | 'semis' | 'final';

const QUARTERFINALS = [
  {
    id: 'q1',
    label: 'Llave 1 · Sáb 28 Dic · 18:00',
    court: 'Cancha 1',
    home: { acronym: 'CAP', name: 'Atlético CAP', tier: 'Oro II', badgeClass: 'bg-cg-hero-bg text-white' },
    away: { acronym: 'UDC', name: 'Club Deportivo UDEC', tier: 'Oro I', badgeClass: 'bg-cg-tertiary text-cg-on-tertiary' },
  },
  {
    id: 'q2',
    label: 'Llave 2 · Sáb 28 Dic · 18:00',
    court: 'Cancha 2',
    home: { acronym: 'PSU', name: 'Puerto Sur FC', tier: 'Platino', badgeClass: 'bg-cg-secondary text-cg-on-secondary' },
    away: { acronym: 'BRI', name: 'Brisa del Sol', tier: 'Plata I', badgeClass: 'bg-cg-surface-container text-cg-on-surface' },
  },
  {
    id: 'q3',
    label: 'Llave 3 · Sáb 28 Dic · 19:15',
    court: 'Cancha 1',
    home: { acronym: 'HUA', name: 'Huachipato Norte', tier: 'Oro II', badgeClass: 'bg-cg-tertiary-container text-cg-on-tertiary-container' },
    away: { acronym: 'TUM', name: 'Tumbes United', tier: 'Plata II', badgeClass: 'bg-cg-error-container text-cg-on-error-container' },
  },
  {
    id: 'q4',
    label: 'Llave 4 · Sáb 28 Dic · 19:15',
    court: 'Cancha 2',
    home: { acronym: 'SVF', name: 'San Vicente FC', tier: 'Oro III', badgeClass: 'bg-cg-primary-container text-cg-on-primary-container' },
    away: { acronym: 'LEO', name: 'Los Leones', tier: 'Platino', badgeClass: 'bg-cg-surface-container text-cg-on-surface' },
  },
];

const SEMIFINALS = [
  {
    id: 's1',
    label: 'Semifinal 1 · Dom 29 Dic · 17:00',
    court: 'Cancha 1',
    home: 'Ganador Llave 1',
    away: 'Ganador Llave 2',
  },
  {
    id: 's2',
    label: 'Semifinal 2 · Dom 29 Dic · 18:15',
    court: 'Cancha 1',
    home: 'Ganador Llave 3',
    away: 'Ganador Llave 4',
  },
];

export function TournamentDetailScreen() {
  const {
    tournaments,
    selectedTournamentId,
    enrolledTournamentIds,
    toggleTournamentEnrollment,
    myTeam,
    navigate,
    goBack,
    adminMode,
    adminUpdateTournament,
    adminDeleteTournament,
  } = useApp();

  const tournament = tournaments.find((t) => t.id === selectedTournamentId) || tournaments[0];
  const [round, setRound] = useState<RoundTab>('cuartos');
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!tournament) {
    return (
      <AppShell activeTab="rankings">
        <div className="px-5 pt-6 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 flex flex-col items-center gap-3">
            <Icon name="trophy" size={32} className="text-cg-outline" />
            <p className="font-headline text-[16px] font-bold text-cg-on-surface">
              No hay torneo seleccionado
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

  const enrolled = enrolledTournamentIds.includes(tournament.id);
  const shortDate = tournament.dateLabel.split('·')[0]?.trim() || tournament.dateLabel;

  return (
    <AppShell activeTab="rankings">
      <div className="px-5 pt-5 flex flex-col gap-6">
        {/* Contextual Detail Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Volver a Torneos"
              className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                Torneo oficial · {MODALITY_LABELS[tournament.modality]}
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface truncate">
                {tournament.name}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {adminMode && (
              <>
                <button
                  type="button"
                  onClick={() => setEditOpen(true)}
                  aria-label="Editar torneo"
                  className="w-9 h-9 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low cursor-pointer"
                >
                  <Icon name="edit" size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteOpen(true)}
                  aria-label="Eliminar torneo"
                  className="w-9 h-9 rounded-full bg-cg-error-container/70 text-cg-on-error-container flex items-center justify-center hover:bg-cg-error-container cursor-pointer"
                >
                  <Icon name="delete" size={16} />
                </button>
              </>
            )}
            <span
              role="status"
              className="inline-flex items-center gap-1 rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 font-mono text-[12px] font-medium shrink-0"
            >
              <Icon name="bolt" size={15} filled />
              <span>x{tournament.pointsMultiplier} pts</span>
            </span>
          </div>
        </header>

        {/* Thematic Cup Hero Card */}
        <section aria-label="Trofeo temático del torneo">
          <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
            <LaurelArcWatermark />

            <div className="relative z-10 flex items-center gap-4">
              <div className="w-20 h-20 rounded-xl bg-[#EDF3E7] border border-cg-hero-accent/30 flex items-center justify-center shrink-0">
                <PuertoCupSvg className="w-16 h-16" />
              </div>
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-cg-hero-accent">
                  Copa temática oficial
                </span>
                <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-white">
                  Copa {tournament.cupName}
                </h2>
                <p className="text-[13px] leading-[19px] text-white/80">
                  El campeón suma el trofeo a su vitrina y duplica puntos de clasificatoria por victoria.
                </p>
              </div>
            </div>

            {/* Key Tournament Info Strip */}
            <div className="relative z-10 grid grid-cols-3 gap-2 rounded-[8px] bg-cg-hero-track/90 border border-cg-hero-accent/20 p-3">
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[11px] font-semibold text-white/70">Equipos</span>
                <span className="font-mono text-[12px] font-medium tabular-nums text-cg-hero-accent truncate">
                  {tournament.enrolledCount}/{tournament.totalTeams} clubes
                </span>
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[11px] font-semibold text-white/70">Sede</span>
                <span className="text-[12px] font-semibold text-white truncate">
                  {tournament.venue}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[11px] font-semibold text-white/70">Fecha</span>
                <span className="font-mono text-[12px] font-medium tabular-nums text-white truncate">
                  {shortDate}
                </span>
              </div>
            </div>

            {tournament.status === 'abierto' && (
              <button
                type="button"
                onClick={() =>
                  myTeam.id
                    ? void toggleTournamentEnrollment(tournament.id)
                    : navigate('create-team')
                }
                className={`relative z-10 w-full rounded-full py-3 px-5 text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  enrolled
                    ? 'bg-white/15 text-white hover:bg-white/25'
                    : 'bg-cg-hero-accent text-[#131F18] hover:opacity-95'
                }`}
              >
                <Icon name={enrolled ? 'check_circle' : 'shield'} size={18} filled={enrolled} />
                <span>
                  {!myTeam.id
                    ? 'Crea tu equipo para inscribirte'
                    : enrolled
                      ? 'Equipo inscrito'
                      : `Inscribir a ${myTeam.name}`}
                </span>
              </button>
            )}
          </article>
        </section>

        {/* Bracket Section */}
        <section aria-labelledby="bracket-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="bracket-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Llaves del torneo
            </h2>
            <span className="text-[12px] font-semibold text-cg-on-surface-variant">
              Eliminación directa
            </span>
          </div>

          {/* Round Switcher */}
          <div
            className="grid grid-cols-3 gap-1 rounded-full bg-cg-surface-low p-1"
            role="group"
            aria-label="Rondas del torneo"
          >
            {(
              [
                { id: 'cuartos', label: 'Cuartos' },
                { id: 'semis', label: 'Semifinales' },
                { id: 'final', label: 'Final' },
              ] as { id: RoundTab; label: string }[]
            ).map((tab) => {
              const active = round === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setRound(tab.id)}
                  className={`rounded-full py-2 px-2 text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-cg-surface-lowest text-cg-on-surface shadow-xs'
                      : 'text-cg-on-surface-variant hover:text-cg-on-surface'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {round === 'cuartos' && (
            <div className="flex flex-col gap-3">
              {QUARTERFINALS.map((m) => (
                <article
                  key={m.id}
                  className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
                      {m.label}
                    </span>
                    <span className="rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                      {m.court}
                    </span>
                  </div>

                  <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between gap-3 rounded-[8px] bg-cg-surface-low px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 ${m.home.badgeClass}`}
                        >
                          {m.home.acronym}
                        </span>
                        <span className="text-[14px] font-semibold text-cg-on-surface truncate">
                          {m.home.name}
                        </span>
                      </div>
                      <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface-variant shrink-0">
                        {m.home.tier}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-3 rounded-[8px] bg-cg-surface-low px-3 py-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`w-7 h-7 rounded-full font-mono text-[10px] font-semibold flex items-center justify-center shrink-0 ${m.away.badgeClass}`}
                        >
                          {m.away.acronym}
                        </span>
                        <span className="text-[14px] font-semibold text-cg-on-surface truncate">
                          {m.away.name}
                        </span>
                      </div>
                      <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface-variant shrink-0">
                        {m.away.tier}
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {round === 'semis' && (
            <div className="flex flex-col gap-3">
              {SEMIFINALS.map((m) => (
                <article
                  key={m.id}
                  className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
                      {m.label}
                    </span>
                    <span className="rounded-full bg-cg-surface-low text-cg-on-surface-variant px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                      {m.court}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <div className="rounded-[8px] bg-cg-surface-low px-3 py-2 flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-cg-on-surface-variant">
                        {m.home}
                      </span>
                      <span className="font-mono text-[12px] text-cg-on-surface-variant">
                        Por definir
                      </span>
                    </div>
                    <div className="rounded-[8px] bg-cg-surface-low px-3 py-2 flex items-center justify-between gap-2">
                      <span className="text-[14px] font-semibold text-cg-on-surface-variant">
                        {m.away}
                      </span>
                      <span className="font-mono text-[12px] text-cg-on-surface-variant">
                        Por definir
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {round === 'final' && (
            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-primary p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
                  Gran Final · Dom 29 Dic · 20:00
                </span>
                <span className="rounded-full bg-cg-error-container text-cg-on-error-container px-2.5 py-0.5 text-[11px] font-semibold shrink-0">
                  {tournament.venue}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                <div className="rounded-[8px] bg-cg-surface-low px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-cg-on-surface-variant">
                    Ganador Semifinal 1
                  </span>
                  <span className="font-mono text-[12px] text-cg-on-surface-variant">
                    Por definir
                  </span>
                </div>
                <div className="rounded-[8px] bg-cg-surface-low px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[14px] font-semibold text-cg-on-surface-variant">
                    Ganador Semifinal 2
                  </span>
                  <span className="font-mono text-[12px] text-cg-on-surface-variant">
                    Por definir
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 text-cg-on-surface-variant pt-1">
                <Icon
                  name="workspace_premium"
                  size={16}
                  filled
                  className="text-cg-secondary shrink-0"
                />
                <span className="text-[12px] font-semibold">
                  Premio: Copa {tournament.cupName} + x{tournament.pointsMultiplier} pts por victoria
                </span>
              </div>
            </article>
          )}
        </section>
      </div>

      {editOpen && (
        <AdminTournamentModal
          initial={tournament}
          onClose={() => setEditOpen(false)}
          onSave={(data) => adminUpdateTournament(tournament.id, data)}
          onDeleteRequest={() => setDeleteOpen(true)}
        />
      )}

      {deleteOpen && (
        <AdminConfirmModal
          title="¿Eliminar torneo?"
          message={
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">{tournament.name}</strong> de
              Firestore.
            </>
          }
          onCancel={() => setDeleteOpen(false)}
          onConfirm={async () => {
            await adminDeleteTournament(tournament.id);
            setDeleteOpen(false);
            setEditOpen(false);
            goBack();
          }}
        />
      )}
    </AppShell>
  );
}
