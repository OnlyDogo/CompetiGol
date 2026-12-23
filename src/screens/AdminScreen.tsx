import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import {
  AdminConfirmModal,
  AdminMatchModal,
  AdminPlayerModal,
  AdminTeamModal,
  AdminTournamentModal,
} from '../components/admin/AdminModals';
import { CustomTeamCrest, Icon } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { formatClp, MODALITY_LABELS } from '../data/seedData';
import { Match, PublicProfile, ScreenId, Team, Tournament } from '../types';

type AdminTab = 'overview' | 'matches' | 'teams' | 'tournaments' | 'players' | 'reports';

type PendingConfirm =
  | { type: 'delete-match'; match: Match }
  | { type: 'delete-team'; team: Team }
  | { type: 'delete-tournament'; tournament: Tournament }
  | { type: 'delete-player'; player: PublicProfile }
  | { type: 'clear-matches' }
  | { type: 'clear-teams' }
  | { type: 'clear-tournaments' }
  | { type: 'clear-players' };

const MATCH_STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  open: {
    label: 'Abierto',
    cls: 'bg-cg-secondary-container text-cg-on-secondary-container',
  },
  confirmed: {
    label: 'Confirmado',
    cls: 'bg-cg-primary text-cg-on-primary',
  },
  completed: {
    label: 'Finalizado',
    cls: 'bg-cg-surface-low text-cg-on-surface-variant',
  },
};

const TOURNEY_STATUS_LABELS: Record<string, { label: string; cls: string }> = {
  abierto: {
    label: 'Abierto',
    cls: 'bg-cg-secondary-container text-cg-on-secondary-container',
  },
  'en-curso': {
    label: 'En curso',
    cls: 'bg-cg-tertiary-container text-cg-on-tertiary-container',
  },
  finalizado: {
    label: 'Finalizado',
    cls: 'bg-cg-surface-low text-cg-on-surface-variant',
  },
};

const LIVE_ROUTES: { screen: ScreenId; label: string; desc: string; icon: string }[] = [
  { screen: 'home', label: 'Inicio', desc: 'Hero y resultados', icon: 'home' },
  { screen: 'explore', label: 'Explorar', desc: 'Partidos en vivo', icon: 'explore' },
  { screen: 'rankings', label: 'Ranking', desc: 'Tabla y torneos', icon: 'emoji_events' },
  { screen: 'teams', label: 'Equipos', desc: 'Clubes y planteles', icon: 'shield' },
  { screen: 'profile', label: 'Perfil', desc: 'Cuenta y ajustes', icon: 'person' },
];

export function AdminScreen() {
  const {
    isAdmin,
    adminMode,
    setAdminMode,
    setAdminInspectTeamId,
    user,
    navigate,
    goBack,
    matches,
    teams,
    tournaments,
    profiles,
    reports,
    refreshCloudData,
    adminUpdateMatch,
    adminDeleteMatch,
    adminClearAllMatches,
    adminCreateTeam,
    adminUpdateTeam,
    adminDeleteTeam,
    adminClearAllTeams,
    adminCreateTournament,
    adminUpdateTournament,
    adminDeleteTournament,
    adminClearAllTournaments,
    adminUpdatePlayer,
    adminDeletePlayer,
    adminClearExamplePlayers,
    adminUpdateReportStatus,
    adminDeleteReport,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Modal states
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [editingTeam, setEditingTeam] = useState<Team | null>(null);
  const [creatingTeam, setCreatingTeam] = useState(false);
  const [editingTournament, setEditingTournament] = useState<Tournament | null>(null);
  const [creatingTournament, setCreatingTournament] = useState(false);
  const [editingPlayer, setEditingPlayer] = useState<PublicProfile | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  useEffect(() => {
    if (!isAdmin) {
      navigate('home');
    }
  }, [isAdmin, navigate]);

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status === 'open').length,
    [reports],
  );

  const q = search.trim().toLowerCase();

  const filteredMatches = useMemo(() => {
    return matches
      .filter((m) => (statusFilter === 'all' ? true : m.status === statusFilter))
      .filter(
        (m) =>
          !q ||
          m.title.toLowerCase().includes(q) ||
          m.location.toLowerCase().includes(q) ||
          m.city.toLowerCase().includes(q) ||
          m.homeTeamName.toLowerCase().includes(q),
      );
  }, [matches, statusFilter, q]);

  const filteredTeams = useMemo(() => {
    return teams
      .filter((t) => (statusFilter === 'all' ? true : t.modality === statusFilter))
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.acronym.toLowerCase().includes(q) ||
          t.city.toLowerCase().includes(q) ||
          t.league.toLowerCase().includes(q),
      )
      .sort((a, b) => b.points - a.points);
  }, [teams, statusFilter, q]);

  const filteredTournaments = useMemo(() => {
    return tournaments
      .filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter))
      .filter(
        (t) =>
          !q ||
          t.name.toLowerCase().includes(q) ||
          t.cupName.toLowerCase().includes(q) ||
          t.venue.toLowerCase().includes(q),
      );
  }, [tournaments, statusFilter, q]);

  const filteredPlayers = useMemo(() => {
    return profiles
      .filter((p) => {
        if (statusFilter === 'verified') return p.verified;
        if (statusFilter === 'unverified') return !p.verified;
        return true;
      })
      .filter(
        (p) =>
          !q ||
          p.username.toLowerCase().includes(q) ||
          p.city.toLowerCase().includes(q) ||
          p.league.toLowerCase().includes(q),
      )
      .sort((a, b) => b.points - a.points);
  }, [profiles, statusFilter, q]);

  const filteredReports = useMemo(() => {
    return reports
      .filter((r) => (statusFilter === 'all' ? true : r.status === statusFilter))
      .filter(
        (r) =>
          !q ||
          r.reason.toLowerCase().includes(q) ||
          r.targetType.toLowerCase().includes(q) ||
          r.targetId.toLowerCase().includes(q),
      );
  }, [reports, statusFilter, q]);

  const hasExtraPlayers = useMemo(
    () =>
      profiles.some((p) => {
        const n = p.username.trim().replace(/^@+/, '').toLowerCase();
        return (
          p.uid !== user?.uid &&
          n !== 'diego' &&
          n !== 'olivia' &&
          !n.startsWith('diego ') &&
          !n.startsWith('olivia ')
        );
      }),
    [profiles, user?.uid],
  );

  if (!isAdmin) {
    return null;
  }

  const switchTab = (next: AdminTab) => {
    setTab(next);
    setSearch('');
    setStatusFilter('all');
  };

  const handleRefreshCloud = async () => {
    setSyncing(true);
    try {
      await refreshCloudData();
    } finally {
      setSyncing(false);
    }
  };

  const jumpToLiveScreen = (screen: ScreenId, options?: { matchId?: string; tournamentId?: string; playerUid?: string; inspectTeamId?: string }) => {
    if (!adminMode) {
      setAdminMode(true);
    }
    if (options?.inspectTeamId !== undefined) {
      setAdminInspectTeamId(options.inspectTeamId);
    }
    navigate(screen, {
      matchId: options?.matchId,
      tournamentId: options?.tournamentId,
      playerUid: options?.playerUid,
    });
  };

  const executeConfirm = async () => {
    if (!pendingConfirm || confirmBusy) return;
    setConfirmBusy(true);
    try {
      switch (pendingConfirm.type) {
        case 'delete-match':
          await adminDeleteMatch(pendingConfirm.match.id);
          setEditingMatch(null);
          break;
        case 'delete-team':
          await adminDeleteTeam(pendingConfirm.team.id);
          setEditingTeam(null);
          break;
        case 'delete-tournament':
          await adminDeleteTournament(pendingConfirm.tournament.id);
          setEditingTournament(null);
          break;
        case 'delete-player':
          await adminDeletePlayer(pendingConfirm.player.uid);
          setEditingPlayer(null);
          break;
        case 'clear-matches':
          await adminClearAllMatches();
          break;
        case 'clear-teams':
          await adminClearAllTeams();
          break;
        case 'clear-tournaments':
          await adminClearAllTournaments();
          break;
        case 'clear-players':
          await adminClearExamplePlayers();
          break;
      }
      setPendingConfirm(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  const confirmCopy = (() => {
    if (!pendingConfirm) return null;
    switch (pendingConfirm.type) {
      case 'delete-match':
        return {
          title: '¿Eliminar partido?',
          message: (
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">
                {pendingConfirm.match.title}
              </strong>{' '}
              de Firestore de forma permanente.
            </>
          ),
        };
      case 'delete-team':
        return {
          title: '¿Eliminar equipo?',
          message: (
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">
                {pendingConfirm.team.name}
              </strong>{' '}
              junto con sus datos del ranking.
            </>
          ),
        };
      case 'delete-tournament':
        return {
          title: '¿Eliminar torneo?',
          message: (
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">
                {pendingConfirm.tournament.name}
              </strong>{' '}
              del calendario oficial.
            </>
          ),
        };
      case 'delete-player':
        return {
          title: '¿Eliminar perfil?',
          message: (
            <>
              Se eliminará el perfil público de{' '}
              <strong className="text-cg-on-surface font-semibold">
                {pendingConfirm.player.username}
              </strong>
              .
            </>
          ),
        };
      case 'clear-matches':
        return {
          title: '¿Borrar todos los partidos?',
          message: `Se eliminarán permanentemente los ${matches.length} partidos publicados en Firestore.`,
          label: 'Borrar todos',
        };
      case 'clear-teams':
        return {
          title: '¿Borrar todos los equipos?',
          message: `Se eliminarán permanentemente los ${teams.length} equipos registrados en Firestore.`,
          label: 'Borrar todos',
        };
      case 'clear-tournaments':
        return {
          title: '¿Borrar todos los torneos?',
          message: `Se eliminarán permanentemente los ${tournaments.length} torneos publicados en Firestore.`,
          label: 'Borrar todos',
        };
      case 'clear-players':
        return {
          title: '¿Limpiar perfiles adicionales?',
          message: 'Se eliminarán todos los perfiles excepto @Diego, @Olivia y tu cuenta admin.',
          label: 'Limpiar perfiles',
        };
    }
  })();

  const NAV_TABS: { id: AdminTab; label: string; badge?: number }[] = [
    { id: 'overview', label: 'Resumen' },
    { id: 'matches', label: 'Partidos', badge: matches.length },
    { id: 'teams', label: 'Equipos', badge: teams.length },
    { id: 'tournaments', label: 'Torneos', badge: tournaments.length },
    { id: 'players', label: 'Jugadores', badge: profiles.length },
    { id: 'reports', label: 'Reportes', badge: openReportsCount > 0 ? openReportsCount : undefined },
  ];

  return (
    <AppShell activeTab="profile">
      <div className="px-5 pt-5 flex flex-col gap-5">
        {/* Top Header */}
        <header className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Volver"
              className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="min-w-0">
              <span className="font-mono text-[11px] font-medium uppercase tracking-wider text-cg-secondary block">
                00 / Administración
              </span>
              <h1 className="font-headline text-[24px] leading-[30px] font-bold tracking-[-0.3px] text-cg-on-surface truncate">
                Panel Admin
              </h1>
            </div>
          </div>

          <button
            type="button"
            disabled={syncing}
            onClick={() => void handleRefreshCloud()}
            aria-label="Recargar datos desde Firestore"
            title="Recargar datos desde Firestore"
            className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low disabled:opacity-50 shrink-0 cursor-pointer"
          >
            <Icon name="sync" size={18} className={syncing ? 'animate-spin' : ''} />
          </button>
        </header>

        {/* Scrollable Pill Tabs */}
        <div
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
          role="tablist"
          aria-label="Secciones de administración"
        >
          {NAV_TABS.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => switchTab(t.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[12px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active
                    ? 'bg-cg-primary text-cg-on-primary'
                    : 'bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface-variant hover:text-cg-on-surface'
                }`}
              >
                <span>{t.label}</span>
                {typeof t.badge === 'number' && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums leading-none ${
                      active
                        ? 'bg-cg-hero-accent text-[#131F18]'
                        : t.id === 'reports' && openReportsCount > 0
                          ? 'bg-cg-error-container text-cg-on-error-container'
                          : 'bg-cg-surface-low text-cg-on-surface-variant'
                    }`}
                  >
                    {t.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* === OVERVIEW TAB === */}
        {tab === 'overview' && (
          <div className="cg-toast-enter flex flex-col gap-5">
            {/* Dark Forest KPI Hero */}
            <section className="rounded-[22px] bg-cg-hero-bg text-white border border-white/10 p-5 flex flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 rounded-full bg-cg-hero-accent text-[#131F18] px-2.5 py-0.5 text-[11px] font-bold">
                    <Icon name="shield_person" size={13} filled />
                    <span>Firestore en vivo</span>
                  </span>
                  <p className="text-[12px] text-white/75 mt-2 truncate">{user?.email}</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {(
                  [
                    { target: 'matches' as AdminTab, value: matches.length, label: 'Partidos' },
                    { target: 'teams' as AdminTab, value: teams.length, label: 'Equipos' },
                    { target: 'tournaments' as AdminTab, value: tournaments.length, label: 'Torneos' },
                    { target: 'reports' as AdminTab, value: openReportsCount, label: 'Reportes' },
                  ]
                ).map((kpi) => (
                  <button
                    key={kpi.target}
                    type="button"
                    onClick={() => switchTab(kpi.target)}
                    className="rounded-[14px] bg-white/10 hover:bg-white/18 py-2.5 px-1 text-center transition-colors cursor-pointer"
                  >
                    <span className="font-mono text-[20px] leading-6 font-bold tabular-nums text-cg-hero-accent block">
                      {kpi.value}
                    </span>
                    <span className="text-[10px] font-semibold text-white/80 block mt-0.5">
                      {kpi.label}
                    </span>
                  </button>
                ))}
              </div>

              {/* Live Admin Mode Switch */}
              <button
                type="button"
                role="switch"
                aria-checked={adminMode}
                onClick={() => setAdminMode(!adminMode)}
                className="w-full rounded-[14px] bg-white/10 hover:bg-white/15 px-3.5 py-3 flex items-center justify-between gap-3 cursor-pointer transition-colors"
              >
                <div className="text-left min-w-0">
                  <span className="text-[13px] font-semibold text-white block">
                    Modo edición en la app
                  </span>
                  <span className="text-[11px] text-white/70 block">
                    {adminMode
                      ? 'Controles de edición visibles al navegar'
                      : 'Vista previa limpia como jugador normal'}
                  </span>
                </div>
                <span
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center shrink-0 ${
                    adminMode ? 'bg-cg-hero-accent justify-end' : 'bg-white/25 justify-start'
                  }`}
                >
                  <span
                    className={`w-5 h-5 rounded-full shadow-sm block transition-colors ${
                      adminMode ? 'bg-[#131F18]' : 'bg-white'
                    }`}
                  />
                </span>
              </button>
            </section>

            {/* Open Reports Alert */}
            {openReportsCount > 0 && (
              <button
                type="button"
                onClick={() => switchTab('reports')}
                className="w-full rounded-[16px] bg-cg-error-container text-cg-on-error-container p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-cg-error text-cg-on-error flex items-center justify-center shrink-0">
                    <Icon name="flag" size={18} filled />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[14px] font-bold block">
                      {openReportsCount} {openReportsCount === 1 ? 'reporte abierto' : 'reportes abiertos'}
                    </span>
                    <span className="text-[11px] opacity-85 block">
                      Toca para revisar y moderar ahora
                    </span>
                  </div>
                </div>
                <Icon name="chevron_right" size={20} className="shrink-0" />
              </button>
            )}

            {/* Quick Create Grid */}
            <section className="flex flex-col gap-3">
              <h2 className="font-headline text-[18px] font-bold text-cg-on-surface">
                Crear rápido
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('create-match')}
                  className="rounded-[18px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-center gap-3 text-left hover:bg-cg-surface-low transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-cg-secondary-container text-cg-on-secondary-container flex items-center justify-center shrink-0">
                    <Icon name="sports_soccer" size={20} filled />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[13px] font-bold text-cg-on-surface block">+ Partido</span>
                    <span className="text-[11px] text-cg-on-surface-variant block truncate">
                      Publicar fecha
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCreatingTeam(true)}
                  className="rounded-[18px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-center gap-3 text-left hover:bg-cg-surface-low transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-cg-secondary-container text-cg-on-secondary-container flex items-center justify-center shrink-0">
                    <Icon name="shield" size={20} filled />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[13px] font-bold text-cg-on-surface block">+ Equipo</span>
                    <span className="text-[11px] text-cg-on-surface-variant block truncate">
                      Nuevo club
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setCreatingTournament(true)}
                  className="rounded-[18px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-center gap-3 text-left hover:bg-cg-surface-low transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-cg-secondary-container text-cg-on-secondary-container flex items-center justify-center shrink-0">
                    <Icon name="emoji_events" size={20} filled />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[13px] font-bold text-cg-on-surface block">+ Torneo</span>
                    <span className="text-[11px] text-cg-on-surface-variant block truncate">
                      Nueva copa
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => switchTab('players')}
                  className="rounded-[18px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-center gap-3 text-left hover:bg-cg-surface-low transition-colors cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-full bg-cg-surface-low text-cg-primary flex items-center justify-center shrink-0">
                    <Icon name="group" size={20} filled />
                  </div>
                  <div className="min-w-0">
                    <span className="text-[13px] font-bold text-cg-on-surface block">Jugadores</span>
                    <span className="text-[11px] text-cg-on-surface-variant block truncate">
                      {profiles.length} perfiles
                    </span>
                  </div>
                </button>
              </div>
            </section>

            {/* Navigate & Edit Live App */}
            <section className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h2 className="font-headline text-[18px] font-bold text-cg-on-surface">
                  Navegar y editar la app
                </h2>
                <span className="text-[11px] font-semibold text-cg-secondary">
                  En vivo
                </span>
              </div>

              <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant divide-y divide-cg-surface-low overflow-hidden">
                {LIVE_ROUTES.map((r) => (
                  <button
                    key={r.screen}
                    type="button"
                    onClick={() => jumpToLiveScreen(r.screen)}
                    className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-cg-surface-low transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-cg-surface-low text-cg-primary flex items-center justify-center shrink-0">
                        <Icon name={r.icon} size={18} />
                      </div>
                      <div className="min-w-0">
                        <span className="text-[14px] font-semibold text-cg-on-surface block">
                          {r.label}
                        </span>
                        <span className="text-[11px] text-cg-on-surface-variant block">
                          {r.desc}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-cg-surface-low border border-cg-outline-variant px-2.5 py-1 text-[11px] font-semibold text-cg-on-surface shrink-0">
                      <span>Abrir</span>
                      <Icon name="arrow_forward" size={13} />
                    </span>
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* === MATCHES TAB === */}
        {tab === 'matches' && (
          <div className="cg-toast-enter flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Icon
                  name="search"
                  size={17}
                  className="text-cg-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar partido o cancha..."
                  className="w-full rounded-full bg-cg-surface-lowest border border-cg-outline-variant pl-9 pr-3 py-2 text-[13px] text-cg-on-surface focus:outline-none focus:border-cg-primary"
                />
              </div>
              <button
                type="button"
                onClick={() => navigate('create-match')}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-4 py-2 text-[12px] font-bold cursor-pointer"
              >
                <Icon name="add" size={17} />
                <span>Nuevo</span>
              </button>
            </div>

            <FilterChips
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { id: 'all', label: 'Todos' },
                { id: 'open', label: 'Abiertos' },
                { id: 'confirmed', label: 'Confirmados' },
                { id: 'completed', label: 'Finalizados' },
              ]}
            />

            {filteredMatches.length === 0 ? (
              <EmptyCard icon="sports_soccer" text="No hay partidos que coincidan." />
            ) : (
              filteredMatches.map((m) => {
                const badge = MATCH_STATUS_LABELS[m.status] || MATCH_STATUS_LABELS.open;
                return (
                  <article
                    key={m.id}
                    className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <h2 className="font-headline text-[16px] font-bold text-cg-on-surface truncate mt-1">
                          {m.title}
                        </h2>
                        <p className="text-[12px] text-cg-on-surface-variant truncate">
                          {m.dateLabel} · {m.timeLabel} · {MODALITY_LABELS[m.modality]} ·{' '}
                          {formatClp(m.feeClp)}
                        </p>
                      </div>
                      <span className="font-mono text-[13px] font-bold tabular-nums text-cg-secondary shrink-0">
                        {m.homeScore ?? 0}:{m.awayScore ?? 0}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-cg-on-surface-variant">
                      <span>Cupos: {m.filledSpots}/{m.totalSpots}</span>
                      <span>{m.city}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-2.5 border-t border-cg-surface-low">
                      <button
                        type="button"
                        onClick={() => jumpToLiveScreen('match-detail', { matchId: m.id })}
                        className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-3 py-2 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Icon name="visibility" size={14} />
                        <span>Ver</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingMatch(m)}
                        className="flex-1 rounded-full bg-cg-primary text-cg-on-primary py-2 text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Icon name="edit" size={14} />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingConfirm({ type: 'delete-match', match: m })}
                        aria-label={`Eliminar ${m.title}`}
                        className="w-9 h-9 rounded-full bg-cg-error-container/70 text-cg-on-error-container flex items-center justify-center shrink-0 hover:bg-cg-error-container cursor-pointer"
                      >
                        <Icon name="delete" size={16} />
                      </button>
                    </div>
                  </article>
                );
              })
            )}

            {matches.length > 0 && (
              <DangerBulkButton
                label={`Limpiar todos los partidos (${matches.length})`}
                onClick={() => setPendingConfirm({ type: 'clear-matches' })}
              />
            )}
          </div>
        )}

        {/* === TEAMS TAB === */}
        {tab === 'teams' && (
          <div className="cg-toast-enter flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Icon
                  name="search"
                  size={17}
                  className="text-cg-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar equipo o sigla..."
                  className="w-full rounded-full bg-cg-surface-lowest border border-cg-outline-variant pl-9 pr-3 py-2 text-[13px] text-cg-on-surface focus:outline-none focus:border-cg-primary"
                />
              </div>
              <button
                type="button"
                onClick={() => setCreatingTeam(true)}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-4 py-2 text-[12px] font-bold cursor-pointer"
              >
                <Icon name="add" size={17} />
                <span>Nuevo</span>
              </button>
            </div>

            <FilterChips
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { id: 'all', label: 'Todos' },
                { id: 'baby', label: 'Baby' },
                { id: 'f7', label: 'Fútbol 7' },
                { id: 'f11', label: 'Fútbol 11' },
              ]}
            />

            {filteredTeams.length === 0 ? (
              <EmptyCard icon="shield" text="No hay equipos que coincidan." />
            ) : (
              filteredTeams.map((t) => (
                <article
                  key={t.id}
                  className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3">
                    <CustomTeamCrest acronym={t.acronym} color={t.color} size="sm" />
                    <div className="min-w-0 flex-1">
                      <h2 className="font-headline text-[16px] font-bold text-cg-on-surface truncate">
                        {t.name}
                      </h2>
                      <p className="text-[12px] text-cg-on-surface-variant truncate">
                        {t.league} · {MODALITY_LABELS[t.modality]} · {t.city}
                      </p>
                    </div>
                    <span className="font-mono text-[13px] font-bold tabular-nums text-cg-secondary shrink-0">
                      {t.points.toLocaleString('es-CL')} pts
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-2.5 border-t border-cg-surface-low">
                    <button
                      type="button"
                      onClick={() => jumpToLiveScreen('teams', { inspectTeamId: t.id })}
                      className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-3 py-2 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Icon name="visibility" size={14} />
                      <span>Ver</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingTeam(t)}
                      className="flex-1 rounded-full bg-cg-primary text-cg-on-primary py-2 text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Icon name="edit" size={14} />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingConfirm({ type: 'delete-team', team: t })}
                      aria-label={`Eliminar ${t.name}`}
                      className="w-9 h-9 rounded-full bg-cg-error-container/70 text-cg-on-error-container flex items-center justify-center shrink-0 hover:bg-cg-error-container cursor-pointer"
                    >
                      <Icon name="delete" size={16} />
                    </button>
                  </div>
                </article>
              ))
            )}

            {teams.length > 0 && (
              <DangerBulkButton
                label={`Limpiar todos los equipos (${teams.length})`}
                onClick={() => setPendingConfirm({ type: 'clear-teams' })}
              />
            )}
          </div>
        )}

        {/* === TOURNAMENTS TAB === */}
        {tab === 'tournaments' && (
          <div className="cg-toast-enter flex flex-col gap-3.5">
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Icon
                  name="search"
                  size={17}
                  className="text-cg-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Buscar torneo o sede..."
                  className="w-full rounded-full bg-cg-surface-lowest border border-cg-outline-variant pl-9 pr-3 py-2 text-[13px] text-cg-on-surface focus:outline-none focus:border-cg-primary"
                />
              </div>
              <button
                type="button"
                onClick={() => setCreatingTournament(true)}
                className="shrink-0 inline-flex items-center gap-1 rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-4 py-2 text-[12px] font-bold cursor-pointer"
              >
                <Icon name="add" size={17} />
                <span>Nuevo</span>
              </button>
            </div>

            <FilterChips
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { id: 'all', label: 'Todos' },
                { id: 'abierto', label: 'Abiertos' },
                { id: 'en-curso', label: 'En curso' },
                { id: 'finalizado', label: 'Finalizados' },
              ]}
            />

            {filteredTournaments.length === 0 ? (
              <EmptyCard icon="emoji_events" text="No hay torneos que coincidan." />
            ) : (
              filteredTournaments.map((tr) => {
                const badge = TOURNEY_STATUS_LABELS[tr.status] || TOURNEY_STATUS_LABELS.abierto;
                return (
                  <article
                    key={tr.id}
                    className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold ${badge.cls}`}
                          >
                            {badge.label}
                          </span>
                          <span className="font-mono text-[11px] font-semibold text-cg-secondary">
                            x{tr.pointsMultiplier} pts
                          </span>
                        </div>
                        <h2 className="font-headline text-[16px] font-bold text-cg-on-surface truncate mt-1">
                          {tr.name}
                        </h2>
                        <p className="text-[12px] text-cg-on-surface-variant truncate">
                          {tr.venue} · {tr.dateLabel} · {tr.enrolledCount}/{tr.totalTeams} eqs
                        </p>
                      </div>
                    </div>

                    {tr.champion && (
                      <div className="rounded-[10px] bg-cg-secondary-container/40 px-3 py-1.5 text-[12px] font-semibold text-cg-on-secondary-container inline-flex items-center gap-1.5 self-start">
                        <Icon name="military_tech" size={15} filled />
                        <span>Campeón: {tr.champion}</span>
                      </div>
                    )}

                    <div className="flex items-center gap-2 pt-2.5 border-t border-cg-surface-low">
                      <button
                        type="button"
                        onClick={() =>
                          jumpToLiveScreen('tournament-detail', { tournamentId: tr.id })
                        }
                        className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-3 py-2 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Icon name="visibility" size={14} />
                        <span>Ver</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingTournament(tr)}
                        className="flex-1 rounded-full bg-cg-primary text-cg-on-primary py-2 text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Icon name="edit" size={14} />
                        <span>Editar</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingConfirm({ type: 'delete-tournament', tournament: tr })
                        }
                        aria-label={`Eliminar ${tr.name}`}
                        className="w-9 h-9 rounded-full bg-cg-error-container/70 text-cg-on-error-container flex items-center justify-center shrink-0 hover:bg-cg-error-container cursor-pointer"
                      >
                        <Icon name="delete" size={16} />
                      </button>
                    </div>
                  </article>
                );
              })
            )}

            {tournaments.length > 0 && (
              <DangerBulkButton
                label={`Limpiar todos los torneos (${tournaments.length})`}
                onClick={() => setPendingConfirm({ type: 'clear-tournaments' })}
              />
            )}
          </div>
        )}

        {/* === PLAYERS TAB === */}
        {tab === 'players' && (
          <div className="cg-toast-enter flex flex-col gap-3.5">
            <div className="relative">
              <Icon
                name="search"
                size={17}
                className="text-cg-on-surface-variant absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar jugador, liga o comuna..."
                className="w-full rounded-full bg-cg-surface-lowest border border-cg-outline-variant pl-9 pr-3 py-2 text-[13px] text-cg-on-surface focus:outline-none focus:border-cg-primary"
              />
            </div>

            <FilterChips
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { id: 'all', label: 'Todos' },
                { id: 'verified', label: 'Verificados' },
                { id: 'unverified', label: 'Sin verificar' },
              ]}
            />

            {filteredPlayers.length === 0 ? (
              <EmptyCard icon="person" text="No hay jugadores que coincidan." />
            ) : (
              filteredPlayers.map((p) => {
                const isSelfAdmin = p.uid === user?.uid;
                return (
                  <article
                    key={p.uid}
                    className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-full bg-cg-hero-bg text-cg-hero-accent font-mono text-[13px] font-bold flex items-center justify-center shrink-0">
                          {p.initials}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="text-[14px] font-bold text-cg-on-surface truncate">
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
                            {isSelfAdmin && (
                              <span className="rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-2 py-0.5 text-[10px] font-bold shrink-0">
                                Admin
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-cg-on-surface-variant font-mono block truncate">
                            {p.league} · {p.points.toLocaleString('es-CL')} pts · ★{' '}
                            {p.reputation.toFixed(1)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2.5 border-t border-cg-surface-low">
                      <button
                        type="button"
                        onClick={() =>
                          isSelfAdmin
                            ? jumpToLiveScreen('profile')
                            : jumpToLiveScreen('public-profile', { playerUid: p.uid })
                        }
                        className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-3 py-2 text-[12px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Icon name="visibility" size={14} />
                        <span>Ver</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingPlayer(p)}
                        className="flex-1 rounded-full bg-cg-primary text-cg-on-primary py-2 text-[12px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Icon name="edit" size={14} />
                        <span>Editar</span>
                      </button>
                      {!isSelfAdmin && (
                        <button
                          type="button"
                          onClick={() => setPendingConfirm({ type: 'delete-player', player: p })}
                          aria-label={`Eliminar ${p.username}`}
                          className="w-9 h-9 rounded-full bg-cg-error-container/70 text-cg-on-error-container flex items-center justify-center shrink-0 hover:bg-cg-error-container cursor-pointer"
                        >
                          <Icon name="delete" size={16} />
                        </button>
                      )}
                    </div>
                  </article>
                );
              })
            )}

            {hasExtraPlayers && (
              <DangerBulkButton
                label="Limpiar perfiles excepto @Diego, @Olivia y Admin"
                onClick={() => setPendingConfirm({ type: 'clear-players' })}
              />
            )}
          </div>
        )}

        {/* === REPORTS TAB === */}
        {tab === 'reports' && (
          <div className="cg-toast-enter flex flex-col gap-3.5">
            <FilterChips
              value={statusFilter}
              onChange={setStatusFilter}
              options={[
                { id: 'all', label: 'Todos' },
                { id: 'open', label: 'Abiertos' },
                { id: 'reviewed', label: 'Revisados' },
              ]}
            />

            {filteredReports.length === 0 ? (
              <EmptyCard icon="verified_user" text="No hay reportes en esta vista." />
            ) : (
              filteredReports.map((r) => (
                <article
                  key={r.id}
                  className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-mono uppercase text-cg-secondary font-bold">
                        {r.targetType} · {r.createdAtLabel || 'Reciente'}
                      </span>
                      <p className="text-[14px] font-bold text-cg-on-surface mt-0.5">{r.reason}</p>
                      <p className="text-[11px] font-mono text-cg-on-surface-variant truncate">
                        ID: {r.targetId}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold shrink-0 ${
                        r.status === 'open'
                          ? 'bg-cg-error-container text-cg-on-error-container'
                          : 'bg-cg-secondary-container text-cg-on-secondary-container'
                      }`}
                    >
                      {r.status === 'open' ? 'Abierto' : 'Revisado'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-2.5 border-t border-cg-surface-low">
                    <button
                      type="button"
                      onClick={() =>
                        void adminUpdateReportStatus(
                          r.id,
                          r.status === 'open' ? 'reviewed' : 'open',
                        )
                      }
                      className="flex-1 rounded-full bg-cg-primary text-cg-on-primary py-2 text-[12px] font-semibold cursor-pointer"
                    >
                      {r.status === 'open' ? 'Marcar revisado' : 'Reabrir'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void adminDeleteReport(r.id)}
                      aria-label="Eliminar reporte"
                      className="w-9 h-9 rounded-full bg-cg-error-container/70 text-cg-on-error-container flex items-center justify-center shrink-0 hover:bg-cg-error-container cursor-pointer"
                    >
                      <Icon name="delete" size={16} />
                    </button>
                  </div>
                </article>
              ))
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {editingMatch && (
        <AdminMatchModal
          match={editingMatch}
          onClose={() => setEditingMatch(null)}
          onSave={(updates) => adminUpdateMatch(editingMatch.id, updates)}
          onDeleteRequest={() =>
            setPendingConfirm({ type: 'delete-match', match: editingMatch })
          }
        />
      )}

      {creatingTeam && (
        <AdminTeamModal
          onClose={() => setCreatingTeam(false)}
          onSave={(data) => adminCreateTeam(data)}
        />
      )}

      {editingTeam && (
        <AdminTeamModal
          initial={editingTeam}
          onClose={() => setEditingTeam(null)}
          onSave={(data) => adminUpdateTeam(editingTeam.id, data)}
          onDeleteRequest={() =>
            setPendingConfirm({ type: 'delete-team', team: editingTeam })
          }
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
            setPendingConfirm({ type: 'delete-tournament', tournament: editingTournament })
          }
        />
      )}

      {editingPlayer && (
        <AdminPlayerModal
          player={editingPlayer}
          isSelfAdmin={editingPlayer.uid === user?.uid}
          onClose={() => setEditingPlayer(null)}
          onSave={(updates) => adminUpdatePlayer(editingPlayer.uid, updates)}
          onDeleteRequest={() =>
            setPendingConfirm({ type: 'delete-player', player: editingPlayer })
          }
        />
      )}

      {pendingConfirm && confirmCopy && (
        <AdminConfirmModal
          title={confirmCopy.title}
          message={confirmCopy.message}
          confirmLabel={confirmCopy.label}
          busy={confirmBusy}
          onCancel={() => setPendingConfirm(null)}
          onConfirm={executeConfirm}
        />
      )}
    </AppShell>
  );
}

function FilterChips({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (next: string) => void;
  options: { id: string; label: string }[];
}) {
  return (
    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
      {options.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`rounded-full px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              active
                ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                : 'bg-cg-surface-low text-cg-on-surface-variant hover:text-cg-on-surface'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function EmptyCard({ icon, text }: { icon: string; text: string }) {
  return (
    <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 text-center flex flex-col items-center gap-2">
      <Icon name={icon} size={28} className="text-cg-outline" />
      <p className="text-[13px] font-medium text-cg-on-surface-variant">{text}</p>
    </div>
  );
}

function DangerBulkButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full mt-1 rounded-full border border-cg-error/25 bg-cg-error-container/45 text-cg-on-error-container py-2.5 text-[12px] font-semibold flex items-center justify-center gap-1.5 hover:bg-cg-error-container transition-colors cursor-pointer"
    >
      <Icon name="delete_sweep" size={16} />
      <span>{label}</span>
    </button>
  );
}
