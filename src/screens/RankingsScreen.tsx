import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { CustomTeamCrest, Icon, LeagueEmblem, PitchCenterWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { getLeagueInfo, LEAGUES, MODALITY_LABELS } from '../data/seedData';
import {
  AdminConfirmModal,
  AdminPlayerModal,
  AdminTeamModal,
  AdminTournamentModal,
} from '../components/admin/AdminModals';
import { PublicProfile, Team, Tournament, TournamentStatus } from '../types';

type RankScope = 'jugadores' | 'equipos';
type TourneyFilter = 'todos' | TournamentStatus;

export function RankingsScreen() {
  const {
    profile,
    profiles,
    teams,
    myTeam,
    tournaments,
    enrolledTournamentIds,
    toggleTournamentEnrollment,
    navigate,
    user,
    adminMode,
    adminUpdatePlayer,
    adminDeletePlayer,
    adminUpdateTeam,
    adminDeleteTeam,
    adminCreateTournament,
    adminUpdateTournament,
    adminDeleteTournament,
  } = useApp();

  const [scope, setScope] = useState<RankScope>('jugadores');
  const [torneosOpen, setTorneosOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [tourneyFilter, setTourneyFilter] = useState<TourneyFilter>('todos');
  const [editingPlayer, setEditingPlayer] = useState<PublicProfile | null>(null);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [creatingTournament, setCreatingTournament] = useState(false);
  const [deletingTarget, setDeletingTarget] = useState<
    | { kind: 'player'; item: PublicProfile }
    | { kind: 'team'; item: Team }
    | { kind: 'tournament'; item: Tournament }
    | null
  >(null);

  const leagueInfo = getLeagueInfo(profile.points, profile.league);
  const isUnranked = leagueInfo.name === 'Sin liga';

  const sortedPlayers = useMemo(
    () => [...profiles].sort((a, b) => b.points - a.points),
    [profiles],
  );
  const sortedTeams = useMemo(
    () => [...teams].sort((a, b) => b.points - a.points),
    [teams],
  );

  const filteredTournaments = useMemo(() => {
    if (tourneyFilter === 'todos') return tournaments;
    return tournaments.filter((t) => t.status === tourneyFilter);
  }, [tournaments, tourneyFilter]);

  const featuredTournament = useMemo(() => {
    if (tourneyFilter !== 'todos' && tourneyFilter !== 'abierto') return null;
    return filteredTournaments.find((t) => t.status === 'abierto') || null;
  }, [filteredTournaments, tourneyFilter]);

  const calendarTournaments = useMemo(() => {
    if (!featuredTournament) return filteredTournaments;
    return filteredTournaments.filter((t) => t.id !== featuredTournament.id);
  }, [filteredTournaments, featuredTournament]);

  const activateScope = (next: RankScope) => {
    setTorneosOpen(false);
    setScope(next);
  };

  return (
    <AppShell activeTab="rankings">
      <div className="px-5 pt-5 flex flex-col gap-6">
        {/* Top App Header */}
        <header className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <h1 className="font-headline text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-cg-on-surface">
              Ranking Competitivo
            </h1>
            <p className="text-[12px] font-semibold text-cg-on-surface-variant">
              Tabla oficial y progreso de divisiones · Temporada {new Date().getFullYear()}
            </p>
          </div>

          <button
            type="button"
            aria-pressed={torneosOpen}
            onClick={() => setTorneosOpen((v) => !v)}
            className={`shrink-0 inline-flex items-center gap-1 rounded-full border px-3 py-2 text-[12px] font-semibold transition-colors cursor-pointer ${
              torneosOpen
                ? 'bg-cg-secondary-container border-cg-secondary-container text-cg-on-secondary-container'
                : 'bg-cg-surface-lowest border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low'
            }`}
          >
            <Icon
              name="trophy"
              size={16}
              filled={torneosOpen}
              className={torneosOpen ? 'text-cg-on-secondary-container' : 'text-cg-secondary'}
            />
            <span>Torneos</span>
          </button>
        </header>

        {/* Current Rank Summary Hero */}
        <section aria-label="Tu liga actual">
          <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
            <PitchCenterWatermark className="w-44 h-44" />
            <div className="relative z-10 flex items-start justify-between gap-3">
              <div className="flex flex-col gap-1 min-w-0">
                <span className="text-[12px] font-semibold uppercase tracking-wider text-cg-hero-accent">
                  Tu liga actual
                </span>
                <h2 className="font-headline text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-white">
                  {isUnranked ? 'Sin liga' : `Liga ${leagueInfo.name}`}
                </h2>
                <span className="text-[12px] font-semibold text-white/80">
                  {isUnranked
                    ? 'Juega tu primer partido para sumar puntos'
                    : leagueInfo.remaining > 0
                      ? `Te faltan ${leagueInfo.remaining.toLocaleString('es-CL')} pts para ascender`
                      : 'Estás en el máximo rango de la temporada'}
                </span>
              </div>

              <div className="flex flex-col items-end gap-0.5 shrink-0">
                <span className="font-mono text-[28px] leading-[34px] font-bold tabular-nums text-cg-hero-accent">
                  {profile.points.toLocaleString('es-CL')}
                </span>
                <span className="text-[12px] font-semibold uppercase tracking-wider text-white/80">
                  Puntos
                </span>
              </div>
            </div>

            <div className="relative z-10 flex flex-col gap-1.5">
              <div className="w-full h-2 rounded-full bg-cg-hero-track overflow-hidden">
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
                <span className="text-[12px] font-semibold text-white/80">
                  {isUnranked ? 'Sin liga' : `Liga ${leagueInfo.name}`}
                </span>
                <span className="font-mono text-[12px] font-medium tabular-nums text-white/90">
                  Meta: {leagueInfo.nextTarget.toLocaleString('es-CL')} pts
                </span>
              </div>
            </div>
          </article>
        </section>

        {/* Ranking Mode Switch (Jugadores vs Equipos) */}
        <div
          className="grid grid-cols-2 gap-1 rounded-full bg-cg-surface-low p-1"
          role="tablist"
          aria-label="Tipo de clasificación"
        >
          <button
            type="button"
            role="tab"
            aria-selected={!torneosOpen && scope === 'jugadores'}
            onClick={() => activateScope('jugadores')}
            className={`rounded-full py-2 px-2 text-[12px] font-semibold transition-colors cursor-pointer ${
              !torneosOpen && scope === 'jugadores'
                ? 'bg-cg-surface-lowest text-cg-on-surface shadow-xs'
                : 'text-cg-on-surface-variant hover:text-cg-on-surface'
            }`}
          >
            Jugadores
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!torneosOpen && scope === 'equipos'}
            onClick={() => activateScope('equipos')}
            className={`rounded-full py-2 px-2 text-[12px] font-semibold transition-colors cursor-pointer ${
              !torneosOpen && scope === 'equipos'
                ? 'bg-cg-surface-lowest text-cg-on-surface shadow-xs'
                : 'text-cg-on-surface-variant hover:text-cg-on-surface'
            }`}
          >
            Equipos
          </button>
        </div>

        {/* --- RANKING & DIVISIONS PANEL --- */}
        {!torneosOpen ? (
          <div className="flex flex-col gap-6">
            {/* Leaderboard Card: Jugadores */}
            {scope === 'jugadores' ? (
              <section
                aria-label="Tabla de jugadores"
                className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant overflow-hidden divide-y divide-cg-outline-variant"
              >
                {sortedPlayers.length === 0 ? (
                  <div className="p-8 text-center text-[13px] text-cg-on-surface-variant">
                    Aún no hay jugadores registrados en la tabla.
                  </div>
                ) : (
                  sortedPlayers.map((p, idx) => {
                    const isMe = p.uid === profile.uid;
                    const rank = idx + 1;
                    return (
                      <div
                        key={p.uid}
                        className={`p-4 flex items-center justify-between gap-2 transition-colors ${
                          isMe
                            ? 'bg-cg-secondary-container/70'
                            : 'hover:bg-cg-surface-low'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            isMe
                              ? navigate('profile')
                              : navigate('public-profile', { playerUid: p.uid })
                          }
                          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <span
                            className={`w-5 text-center font-mono text-[14px] font-semibold tabular-nums shrink-0 ${
                              isMe
                                ? 'text-cg-primary'
                                : rank === 1
                                  ? 'text-cg-secondary'
                                  : 'text-cg-on-surface-variant'
                            }`}
                          >
                            {rank}
                          </span>
                          <div className="w-10 h-10 rounded-full flex items-center justify-center shrink-0 text-[14px] font-semibold bg-cg-surface-low text-cg-on-surface">
                            {p.initials}
                          </div>
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <div className="flex items-center gap-1 min-w-0">
                              <span className="text-[16px] leading-[22px] font-semibold text-cg-on-surface truncate">
                                {p.username}
                              </span>
                              {p.verified && (
                                <Icon
                                  name="verified"
                                  size={16}
                                  filled
                                  className="text-cg-secondary shrink-0"
                                />
                              )}
                              {isMe && (
                                <span className="rounded-full bg-cg-primary/15 text-cg-primary px-2 py-0.5 text-[11px] font-semibold shrink-0">
                                  Tú
                                </span>
                              )}
                            </div>
                            <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                              {p.league} · {p.city}
                            </span>
                          </div>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex flex-col items-end gap-0.5">
                            <span className="font-mono text-[14px] font-semibold tabular-nums text-cg-on-surface">
                              {p.points.toLocaleString('es-CL')}
                            </span>
                            <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                              PTS
                            </span>
                          </div>
                          {adminMode && (
                            <button
                              type="button"
                              onClick={() => setEditingPlayer(p)}
                              aria-label={`Editar ${p.username}`}
                              className="w-8 h-8 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface flex items-center justify-center hover:bg-cg-surface-container cursor-pointer shrink-0"
                            >
                              <Icon name="edit" size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </section>
            ) : (
              /* Leaderboard Card: Equipos */
              <section
                aria-label="Tabla de equipos"
                className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant overflow-hidden divide-y divide-cg-outline-variant"
              >
                {sortedTeams.length === 0 ? (
                  <div className="p-8 text-center flex flex-col items-center gap-2">
                    <Icon name="shield" size={28} className="text-cg-outline" />
                    <span className="text-[13px] text-cg-on-surface-variant">
                      Aún no hay equipos registrados en el ranking.
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('create-team')}
                      className="mt-1 rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-[12px] font-semibold cursor-pointer"
                    >
                      Crear equipo
                    </button>
                  </div>
                ) : (
                  sortedTeams.map((t, idx) => {
                    const isMine = Boolean(myTeam.id && myTeam.id === t.id);
                    const rank = idx + 1;
                    return (
                      <div
                        key={t.id}
                        className={`p-4 flex items-center justify-between gap-2 transition-colors ${
                          isMine
                            ? 'bg-cg-secondary-container/70'
                            : 'hover:bg-cg-surface-low'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => navigate('teams')}
                          className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <span
                            className={`w-5 text-center font-mono text-[14px] font-semibold tabular-nums shrink-0 ${
                              isMine
                                ? 'text-cg-primary'
                                : rank === 1
                                  ? 'text-cg-secondary'
                                  : 'text-cg-on-surface-variant'
                            }`}
                          >
                            {rank}
                          </span>
                          <CustomTeamCrest
                            acronym={t.acronym}
                            color={t.color}
                            size="sm"
                          />
                          <div className="flex flex-col gap-0.5 min-w-0">
                            <div className="flex items-center gap-1.5 min-w-0">
                              <span className="text-[16px] leading-[22px] font-semibold text-cg-on-surface truncate">
                                {t.name}
                              </span>
                              {isMine && (
                                <span className="rounded-full bg-cg-primary/15 text-cg-primary px-2 py-0.5 text-[11px] font-semibold shrink-0">
                                  Tu club
                                </span>
                              )}
                            </div>
                            <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                              {MODALITY_LABELS[t.modality]} · {t.city}
                            </span>
                          </div>
                        </button>

                        <div className="flex items-center gap-2 shrink-0">
                          <div className="flex flex-col items-end gap-0.5">
                            <span className="font-mono text-[14px] font-semibold tabular-nums text-cg-on-surface">
                              {t.points.toLocaleString('es-CL')}
                            </span>
                            <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                              PTS
                            </span>
                          </div>
                          {adminMode && (
                            <button
                              type="button"
                              onClick={() => setEditingTeam(t)}
                              aria-label={`Editar ${t.name}`}
                              className="w-8 h-8 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface flex items-center justify-center hover:bg-cg-surface-container cursor-pointer shrink-0"
                            >
                              <Icon name="edit" size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </section>
            )}

            {/* Divisiones oficiales (Unified Grouped Card) */}
            <section
              aria-labelledby="leagues-heading"
              className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant overflow-hidden"
            >
              <div className="p-4 border-b border-cg-outline-variant flex flex-col gap-0.5">
                <h2
                  id="leagues-heading"
                  className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
                >
                  Divisiones oficiales
                </h2>
                <p className="text-[12px] font-semibold text-cg-on-surface-variant">
                  7 ligas desde Novato hasta Champion
                </p>
              </div>

              <div className="divide-y divide-cg-outline-variant">
                {LEAGUES.map((l) => {
                  const isCurrent = !isUnranked && leagueInfo.tier === l.name;
                  const isCleared =
                    !isUnranked && l.max !== null && profile.points > l.max;
                  const rightLabel =
                    l.max === null
                      ? 'Máximo rango'
                      : isCleared
                        ? 'Superado'
                        : `Asciende: ${(l.max + 1).toLocaleString('es-CL')}`;

                  return (
                    <div
                      key={l.name}
                      className={`p-4 flex items-center justify-between gap-3 ${
                        isCurrent ? 'bg-cg-secondary-container/70' : ''
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-[12px] flex items-center justify-center shrink-0 ${
                            isCurrent || l.name === 'Champion'
                              ? 'bg-cg-hero-bg'
                              : 'bg-cg-surface-low'
                          }`}
                        >
                          <LeagueEmblem tier={l.name} className="w-7 h-7" />
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-[16px] leading-[22px] font-semibold text-cg-on-surface">
                              {l.name}
                            </h3>
                            {isCurrent && (
                              <span className="rounded-full bg-cg-primary/15 text-cg-primary px-2 py-0.5 text-[11px] font-semibold">
                                Actual
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface-variant">
                            {l.range}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`shrink-0 text-[12px] font-semibold tabular-nums ${
                          isCurrent
                            ? 'font-mono text-cg-primary'
                            : isCleared
                              ? 'text-cg-secondary'
                              : 'font-mono text-cg-on-surface-variant'
                        }`}
                      >
                        {rightLabel}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        ) : (
          /* --- INTEGRATED TORNEOS PANEL --- */
          <div className="cg-toast-enter flex flex-col gap-6">
            {/* Collapsible Governance Notice */}
            <section aria-label="Reglas de convocatoria" className="flex flex-col gap-2">
              <button
                type="button"
                aria-expanded={rulesOpen}
                onClick={() => setRulesOpen((v) => !v)}
                className="w-full rounded-full bg-cg-surface-low border border-cg-outline-variant px-4 py-2.5 flex items-center justify-between gap-3 transition-colors hover:bg-cg-surface-container cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Icon
                    name="verified_user"
                    size={18}
                    filled
                    className="text-cg-secondary"
                  />
                  <span className="text-[12px] font-semibold text-cg-on-surface">
                    ¿Cómo se abren los torneos?
                  </span>
                </span>
                <Icon
                  name="expand_more"
                  size={18}
                  className={`text-cg-on-surface-variant transition-transform ${
                    rulesOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {rulesOpen && (
                <div className="rounded-[16px] bg-cg-surface-low border border-cg-outline-variant p-4 flex flex-col gap-1">
                  <h2 className="text-[14px] font-semibold text-cg-on-surface">
                    Convocatoria exclusiva oficial
                  </h2>
                  <p className="text-[13px] leading-[19px] text-cg-on-surface-variant">
                    Solo la administración y moderadores abren torneos. El campeón obtiene una copa
                    temática y el doble de puntos de clasificación por cada victoria.
                  </p>
                </div>
              )}
            </section>

            {adminMode && (
              <button
                type="button"
                onClick={() => setCreatingTournament(true)}
                className="w-full rounded-full bg-cg-secondary-container text-cg-on-secondary-container py-2.5 text-[13px] font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Icon name="add" size={18} />
                <span>Crear nuevo torneo</span>
              </button>
            )}

            {/* Filter Chips */}
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
              role="group"
              aria-label="Filtrar torneos por estado"
            >
              {(
                [
                  { id: 'todos', label: 'Todos' },
                  { id: 'abierto', label: 'Abiertos' },
                  { id: 'en-curso', label: 'En curso' },
                  { id: 'finalizado', label: 'Finalizados' },
                ] as { id: TourneyFilter; label: string }[]
              ).map((tab) => {
                const active = tourneyFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setTourneyFilter(tab.id)}
                    className={`rounded-full px-3.5 py-1.5 text-[12px] font-semibold shrink-0 transition-colors cursor-pointer ${
                      active
                        ? 'bg-cg-primary text-cg-on-primary'
                        : 'bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface-variant hover:text-cg-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {filteredTournaments.length === 0 ? (
              <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-8 text-center flex flex-col items-center gap-2">
                <Icon name="trophy" size={30} className="text-cg-outline" />
                <p className="text-[14px] font-semibold text-cg-on-surface">
                  Aún no hay torneos publicados
                </p>
                <p className="text-[12px] text-cg-on-surface-variant">
                  Los torneos oficiales de la temporada aparecerán aquí.
                </p>
              </div>
            ) : (
              <>
                {/* Featured Open Tournament */}
                {featuredTournament && (() => {
                  const enrolled = enrolledTournamentIds.includes(featuredTournament.id);
                  const teamLabel = myTeam.id ? myTeam.name : 'mi equipo';
                  return (
                    <section aria-labelledby="featured-heading" className="flex flex-col gap-3">
                      <div className="flex items-baseline justify-between gap-3">
                        <h2
                          id="featured-heading"
                          className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
                        >
                          Torneo destacado
                        </h2>
                        <span className="font-mono text-[12px] font-medium text-cg-secondary">
                          x{featuredTournament.pointsMultiplier} pts Ranking
                        </span>
                      </div>

                      <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex flex-col gap-1 min-w-0">
                            <span className="self-start rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-2.5 py-0.5 text-[12px] font-semibold">
                              Cupos abiertos
                            </span>
                            <h3 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface">
                              {featuredTournament.name}
                            </h3>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {adminMode && (
                              <button
                                type="button"
                                onClick={() => setEditingTournament(featuredTournament)}
                                aria-label="Editar torneo"
                                className="w-9 h-9 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface flex items-center justify-center hover:bg-cg-surface-container cursor-pointer"
                              >
                                <Icon name="edit" size={16} />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                navigate('tournament-detail', {
                                  tournamentId: featuredTournament.id,
                                })
                              }
                              aria-label="Ver detalle del torneo"
                              className="w-10 h-10 rounded-full bg-cg-surface-low text-cg-primary flex items-center justify-center shrink-0 hover:bg-cg-surface-container cursor-pointer"
                            >
                              <Icon name="arrow_forward" size={20} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 rounded-[10px] bg-cg-surface-low p-3">
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                              Modalidad
                            </span>
                            <span className="text-[13px] font-semibold text-cg-on-surface">
                              {MODALITY_LABELS[featuredTournament.modality]}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                              Fecha
                            </span>
                            <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface truncate">
                              {featuredTournament.dateLabel}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                              Sede
                            </span>
                            <span className="text-[13px] font-semibold text-cg-on-surface truncate">
                              {featuredTournament.venue}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <span className="text-[11px] font-semibold text-cg-on-surface-variant">
                              Equipos
                            </span>
                            <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
                              {featuredTournament.enrolledCount} / {featuredTournament.totalTeams} inscritos
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            myTeam.id
                              ? void toggleTournamentEnrollment(featuredTournament.id)
                              : navigate('create-team')
                          }
                          className={`w-full rounded-full py-3 px-4 text-[14px] font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                            enrolled
                              ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                              : 'bg-cg-primary text-cg-on-primary hover:opacity-90'
                          }`}
                        >
                          <Icon name={enrolled ? 'check_circle' : 'shield'} size={18} filled={enrolled} />
                          <span>
                            {!myTeam.id
                              ? 'Crea tu equipo para inscribirte'
                              : enrolled
                                ? `${teamLabel} inscrito`
                                : `Inscribir a ${teamLabel}`}
                          </span>
                        </button>
                      </article>
                    </section>
                  );
                })()}

                {/* Calendar Tournaments */}
                {calendarTournaments.length > 0 && (
                  <section aria-labelledby="all-tourneys-heading" className="flex flex-col gap-3">
                    <div className="flex items-baseline justify-between gap-3">
                      <h2
                        id="all-tourneys-heading"
                        className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
                      >
                        Calendario oficial
                      </h2>
                      <span className="text-[12px] font-semibold text-cg-on-surface-variant tabular-nums">
                        {filteredTournaments.length}{' '}
                        {filteredTournaments.length === 1 ? 'torneo' : 'torneos'}
                      </span>
                    </div>

                    <div className="flex flex-col gap-3">
                      {calendarTournaments.map((t) => {
                        const isLive = t.status === 'en-curso';
                        const isDone = t.status === 'finalizado';
                        return (
                          <article
                            key={t.id}
                            className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-start justify-between gap-3"
                          >
                            <div className="flex flex-col gap-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                                    isLive
                                      ? 'bg-cg-tertiary-container text-cg-on-tertiary-container'
                                      : isDone
                                        ? 'bg-cg-surface-low text-cg-on-surface-variant'
                                        : 'bg-cg-secondary-container text-cg-on-secondary-container'
                                  }`}
                                >
                                  {isLive
                                    ? 'En curso'
                                    : isDone
                                      ? 'Finalizado'
                                      : 'Abierto'}
                                </span>
                                <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
                                  x{t.pointsMultiplier} pts
                                </span>
                              </div>
                              <h3 className="text-[16px] leading-[22px] font-semibold text-cg-on-surface truncate">
                                {t.name}
                              </h3>
                              <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                                {MODALITY_LABELS[t.modality]} · {t.totalTeams} equipos ·{' '}
                                {isDone && t.champion ? `Campeón: ${t.champion}` : t.venue}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              {adminMode && (
                                <button
                                  type="button"
                                  onClick={() => setEditingTournament(t)}
                                  aria-label={`Editar ${t.name}`}
                                  className="w-8 h-8 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface flex items-center justify-center hover:bg-cg-surface-container cursor-pointer"
                                >
                                  <Icon name="edit" size={14} />
                                </button>
                              )}
                              {isDone ? (
                                <div className="w-9 h-9 rounded-full bg-cg-secondary-container text-cg-on-secondary-container flex items-center justify-center shrink-0">
                                  <Icon name="military_tech" size={18} filled />
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate('tournament-detail', { tournamentId: t.id })
                                  }
                                  className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-3 py-1 text-[12px] font-semibold shrink-0 hover:bg-cg-surface-container cursor-pointer"
                                >
                                  Ver llaves
                                </button>
                              )}
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {editingPlayer && (
        <AdminPlayerModal
          player={editingPlayer}
          isSelfAdmin={editingPlayer.uid === user?.uid}
          onClose={() => setEditingPlayer(null)}
          onSave={(updates) => adminUpdatePlayer(editingPlayer.uid, updates)}
          onDeleteRequest={() => setDeletingTarget({ kind: 'player', item: editingPlayer })}
        />
      )}

      {editingTeam && (
        <AdminTeamModal
          initial={editingTeam}
          onClose={() => setEditingTeam(null)}
          onSave={(data) => adminUpdateTeam(editingTeam.id, data)}
          onDeleteRequest={() => setDeletingTarget({ kind: 'team', item: editingTeam })}
        />
      )}

      {creatingTournament && (
        <AdminTournamentModal
          onClose={() => setCreatingTournament(false)}
          onSave={(data) => adminCreateTournament(data)}
        />
      )}

      {editingTournament && (
        <AdminTournamentModal
          initial={editingTournament}
          onClose={() => setEditingTournament(null)}
          onSave={(data) => adminUpdateTournament(editingTournament.id, data)}
          onDeleteRequest={() =>
            setDeletingTarget({ kind: 'tournament', item: editingTournament })
          }
        />
      )}

      {deletingTarget && (
        <AdminConfirmModal
          title={
            deletingTarget.kind === 'player'
              ? '¿Eliminar perfil?'
              : deletingTarget.kind === 'team'
                ? '¿Eliminar equipo?'
                : '¿Eliminar torneo?'
          }
          message={
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">
                {deletingTarget.kind === 'player'
                  ? deletingTarget.item.username
                  : deletingTarget.item.name}
              </strong>{' '}
              de Firestore.
            </>
          }
          onCancel={() => setDeletingTarget(null)}
          onConfirm={async () => {
            if (deletingTarget.kind === 'player') {
              await adminDeletePlayer(deletingTarget.item.uid);
              setEditingPlayer(null);
            } else if (deletingTarget.kind === 'team') {
              await adminDeleteTeam(deletingTarget.item.id);
              setEditingTeam(null);
            } else {
              await adminDeleteTournament(deletingTarget.item.id);
              setEditingTournament(null);
            }
            setDeletingTarget(null);
          }}
        />
      )}
    </AppShell>
  );
}
