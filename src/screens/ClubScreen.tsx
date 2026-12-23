import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { CustomTeamCrest, Icon, StarsWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import { Team } from '../types';

export function ClubScreen() {
  const {
    profile,
    user,
    myTeam,
    teams,
    friends,
    incomingFriendRequests,
    outgoingFriendRequests,
    addFriend,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
    joinTeamByCode,
    incomingTeamInvites,
    acceptTeamInvite,
    rejectTeamInvite,
    adminMode,
    setAdminInspectTeamId,
    navigate,
  } = useApp();

  const [addFriendOpen, setAddFriendOpen] = useState(false);
  const [friendHandle, setFriendHandle] = useState('');
  const [searchingFriend, setSearchingFriend] = useState(false);
  const [friendFeedback, setFriendFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyFriendshipId, setBusyFriendshipId] = useState<string | null>(null);

  const [inviteCode, setInviteCode] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [joining, setJoining] = useState(false);
  const [busyTeamInviteId, setBusyTeamInviteId] = useState<string | null>(null);

  const currentUid = user?.uid || profile.uid;
  const hasMyTeam = Boolean(myTeam.id);

  // List the user's primary club plus any other real teams they belong to / own (or all in Admin Mode)
  const clubTeams = useMemo<Team[]>(() => {
    const result: Team[] = [];
    const seen = new Set<string>();
    if (myTeam.id) {
      result.push(myTeam);
      seen.add(myTeam.id);
    }
    const ownedOrMember = teams.filter(
      (t) =>
        !seen.has(t.id) &&
        (t.ownerId === currentUid ||
          t.captainUsername.toLowerCase() === profile.username.toLowerCase()),
    );
    ownedOrMember.forEach((t) => {
      result.push(t);
      seen.add(t.id);
    });
    if (adminMode) {
      teams.forEach((t) => {
        if (!seen.has(t.id)) {
          result.push(t);
          seen.add(t.id);
        }
      });
    }
    return result;
  }, [myTeam, teams, currentUid, profile.username, adminMode]);

  const handleOpenTeam = (team: Team) => {
    if (adminMode) {
      setAdminInspectTeamId(team.id === myTeam.id ? null : team.id);
    } else {
      setAdminInspectTeamId(null);
    }
    navigate('teams');
  };

  const handleJoinByCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (joining) return;
    setJoining(true);
    const res = await joinTeamByCode(inviteCode);
    setJoining(false);
    setCodeFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setInviteCode('');
    }
  };

  const handleAddFriendSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchingFriend) return;
    setSearchingFriend(true);
    setFriendFeedback(null);
    const res = await addFriend(friendHandle);
    setSearchingFriend(false);
    setFriendFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setFriendHandle('');
    }
  };

  const handleAcceptRequest = async (friendshipId: string) => {
    if (busyFriendshipId) return;
    setBusyFriendshipId(friendshipId);
    await acceptFriendRequest(friendshipId);
    setBusyFriendshipId(null);
  };

  const handleRejectRequest = async (friendshipId: string) => {
    if (busyFriendshipId) return;
    setBusyFriendshipId(friendshipId);
    await rejectFriendRequest(friendshipId);
    setBusyFriendshipId(null);
  };

  const handleRemoveFriend = async (friendshipId: string) => {
    if (busyFriendshipId) return;
    setBusyFriendshipId(friendshipId);
    await removeFriend(friendshipId);
    setBusyFriendshipId(null);
  };

  const handleAcceptTeamInvite = async (inviteId: string) => {
    if (busyTeamInviteId) return;
    setBusyTeamInviteId(inviteId);
    await acceptTeamInvite(inviteId);
    setBusyTeamInviteId(null);
  };

  const handleRejectTeamInvite = async (inviteId: string) => {
    if (busyTeamInviteId) return;
    setBusyTeamInviteId(inviteId);
    await rejectTeamInvite(inviteId);
    setBusyTeamInviteId(null);
  };

  return (
    <AppShell activeTab="club">
      <div className="px-5 pt-5 flex flex-col gap-6">
        {/* Top App Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[12px] font-semibold text-cg-on-surface-variant">
              Red y equipos
            </span>
            <h1 className="font-headline text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-cg-on-surface">
              Tu club
            </h1>
          </div>

          <button
            type="button"
            onClick={() => navigate('create-team')}
            className="inline-flex items-center justify-center gap-1 rounded-full bg-cg-primary text-cg-on-primary px-3.5 py-2 text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer shrink-0 whitespace-nowrap"
          >
            <Icon name="add" size={18} />
            <span>Crear equipo</span>
          </button>
        </header>

        {/* Tus equipos */}
        <section aria-labelledby="club-teams-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="club-teams-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Tus equipos
            </h2>
            <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface-variant">
              {clubTeams.length} {clubTeams.length === 1 ? 'activo' : 'activos'}
            </span>
          </div>

          {!hasMyTeam ? (
            <>
              {/* Empty State Hero Card (Tu club — Nuevo Usuario) */}
              <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
                <StarsWatermark />
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <div className="w-12 h-12 rounded-full bg-cg-hero-track border border-cg-hero-accent/40 flex items-center justify-center shrink-0">
                    <Icon name="shield" size={24} filled className="text-cg-hero-accent" />
                  </div>
                  <span className="rounded-full bg-cg-hero-track text-cg-hero-accent px-3 py-1 font-mono text-[12px] font-medium">
                    Sin club activo
                  </span>
                </div>

                <div className="relative z-10 flex flex-col gap-1">
                  <h3 className="font-headline text-[20px] leading-[26px] font-semibold text-white">
                    Aún no tienes equipo
                  </h3>
                  <p className="text-[14px] leading-[20px] text-white/80">
                    Funda tu club desde cero o únete a uno de tu comuna para competir en la liga y
                    en copas.
                  </p>
                </div>

                <div className="relative z-10 flex items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => navigate('create-team')}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-cg-hero-accent text-[#131F18] py-2.5 px-4 text-[14px] font-semibold hover:opacity-95 transition-opacity cursor-pointer"
                  >
                    <Icon name="add" size={18} />
                    <span>Crear equipo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('explore')}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white/10 border border-white/25 text-white py-2.5 px-4 text-[12px] font-semibold hover:bg-white/20 transition-colors cursor-pointer"
                  >
                    <Icon name="explore" size={18} />
                    <span>Explorar</span>
                  </button>
                </div>
              </article>

              {/* Código de invitación */}
              <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-2.5">
                <form onSubmit={(e) => void handleJoinByCode(e)} className="flex flex-col gap-2">
                  <label
                    htmlFor="club-invite-code-input"
                    className="text-[12px] font-semibold text-cg-on-surface"
                  >
                    ¿Ya te invitaron? Ingresa el código
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="club-invite-code-input"
                      type="text"
                      maxLength={16}
                      value={inviteCode}
                      onChange={(e) => {
                        setInviteCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''));
                        if (codeFeedback) setCodeFeedback(null);
                      }}
                      placeholder="Ej: ATC-2026"
                      className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 font-mono text-[13px] font-semibold uppercase tracking-wider text-cg-on-surface focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary"
                    />
                    <button
                      type="submit"
                      disabled={joining}
                      className="shrink-0 rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-[12px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                    >
                      {joining ? '...' : 'Unirse'}
                    </button>
                  </div>
                </form>

                {codeFeedback && (
                  <div
                    role="status"
                    className={`rounded-[8px] px-3 py-2 flex items-center gap-2 text-[12px] font-semibold ${
                      codeFeedback.ok
                        ? 'bg-cg-secondary-container/70 text-cg-on-secondary-container'
                        : 'bg-cg-error-container/70 text-cg-on-error-container'
                    }`}
                  >
                    <Icon name={codeFeedback.ok ? 'check_circle' : 'info'} size={18} />
                    <span>{codeFeedback.text}</span>
                  </div>
                )}
              </article>
            </>
          ) : null}

          {clubTeams.length > 0 && (
            <div className="flex flex-col gap-3">
              {clubTeams.map((team, idx) => {
                const isPrimary = idx === 0 && team.id === myTeam.id;
                const isCaptain =
                  team.ownerId === currentUid ||
                  team.captainUsername.toLowerCase() === profile.username.toLowerCase();

                if (isPrimary) {
                  return (
                    <button
                      key={team.id}
                      type="button"
                      onClick={() => handleOpenTeam(team)}
                      className="w-full text-left relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-4 flex items-center justify-between gap-3 hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      <StarsWatermark />
                      <div className="relative z-10 flex items-center gap-3 min-w-0">
                        <CustomTeamCrest
                          acronym={team.acronym}
                          color={team.color}
                          size="sm"
                        />
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="font-headline text-[16px] leading-[22px] font-semibold text-white truncate">
                              {team.name}
                            </h3>
                            <span className="rounded-full bg-cg-hero-accent text-[#131F18] px-2 py-0.5 font-mono text-[11px] font-semibold shrink-0">
                              {isCaptain ? 'Capitán' : 'Titular'}
                            </span>
                          </div>
                          <span className="text-[12px] font-semibold text-white/80 truncate">
                            {MODALITY_LABELS[team.modality]} · {team.city}
                          </span>
                          <span className="font-mono text-[12px] font-medium text-cg-hero-accent tabular-nums">
                            {team.league} · {team.points.toLocaleString('es-CL')} pts
                          </span>
                        </div>
                      </div>
                      <Icon
                        name="chevron_right"
                        size={20}
                        className="relative z-10 text-white/70 shrink-0"
                      />
                    </button>
                  );
                }

                return (
                  <button
                    key={team.id}
                    type="button"
                    onClick={() => handleOpenTeam(team)}
                    className="w-full text-left rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-center justify-between gap-3 hover:bg-cg-surface-low transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <CustomTeamCrest
                        acronym={team.acronym}
                        color={team.color}
                        size="sm"
                      />
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-headline text-[16px] leading-[22px] font-semibold text-cg-on-surface truncate">
                            {team.name}
                          </h3>
                          <span className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface-variant px-2 py-0.5 font-mono text-[11px] font-medium shrink-0">
                            {isCaptain ? 'Capitán' : adminMode ? 'Club' : 'Titular'}
                          </span>
                        </div>
                        <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                          {MODALITY_LABELS[team.modality]} · {team.city}
                        </span>
                        <span className="font-mono text-[12px] font-medium text-cg-secondary tabular-nums">
                          {team.league} · {team.points.toLocaleString('es-CL')} pts
                        </span>
                      </div>
                    </div>
                    <Icon
                      name="chevron_right"
                      size={20}
                      className="text-cg-on-surface-variant shrink-0"
                    />
                  </button>
                );
              })}
            </div>
          )}

          {/* Invitaciones de equipo recibidas */}
          {incomingTeamInvites.length > 0 && (
            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-secondary/40 overflow-hidden">
              <div className="px-4 py-2.5 bg-cg-secondary-container/40 border-b border-cg-outline-variant/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Icon name="shield" size={16} className="text-cg-secondary shrink-0" />
                  <span className="text-[12px] font-semibold text-cg-on-surface truncate">
                    Invitaciones a equipos
                  </span>
                </div>
                <span className="rounded-full bg-cg-primary text-cg-on-primary px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums shrink-0">
                  {incomingTeamInvites.length}
                </span>
              </div>
              <div className="divide-y divide-cg-outline-variant/60">
                {incomingTeamInvites.map((inv) => {
                  const isBusy = busyTeamInviteId === inv.id;
                  return (
                    <div key={inv.id} className="p-4 flex flex-col gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <CustomTeamCrest acronym={inv.teamAcronym} color={inv.teamColor} size="sm" />
                        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                          <span className="font-headline text-[15px] font-semibold text-cg-on-surface truncate">
                            {inv.teamName}
                          </span>
                          <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                            {inv.inviterUsername} te invitó · {MODALITY_LABELS[inv.teamModality]} · {inv.teamCity}
                          </span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRejectTeamInvite(inv.id)}
                          className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-2 px-3 text-[12px] font-semibold hover:bg-cg-error-container hover:text-cg-on-error-container disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          Rechazar
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleAcceptTeamInvite(inv.id)}
                          className="rounded-full bg-cg-primary text-cg-on-primary py-2 px-3 text-[12px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                        >
                          {isBusy ? 'Uniéndote...' : 'Aceptar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Lista de Amigos */}
        <section aria-labelledby="club-friends-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h2
                id="club-friends-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
              >
                Amigos
              </h2>
              <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface-variant">
                {friends.length}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                setAddFriendOpen((v) => !v);
                setFriendFeedback(null);
              }}
              className="inline-flex items-center justify-center gap-1 rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-[12px] font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <Icon name={addFriendOpen ? 'close' : 'person_add'} size={18} />
              <span>{addFriendOpen ? 'Cerrar' : 'Agregar amigo'}</span>
            </button>
          </div>

          {addFriendOpen && (
            <form
              onSubmit={(e) => void handleAddFriendSubmit(e)}
              className="cg-toast-enter rounded-[16px] bg-cg-surface-low border border-cg-outline-variant p-4 flex flex-col gap-2.5"
            >
              <label
                htmlFor="club-friend-input"
                className="text-[12px] font-semibold text-cg-on-surface"
              >
                Buscar usuario registrado por @apodo
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="club-friend-input"
                  type="text"
                  value={friendHandle}
                  onChange={(e) => {
                    setFriendHandle(e.target.value);
                    if (friendFeedback) setFriendFeedback(null);
                  }}
                  placeholder="@apodo"
                  autoFocus
                  className="w-full rounded-[8px] bg-cg-surface-lowest border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary"
                />
                <button
                  type="submit"
                  disabled={searchingFriend}
                  className="shrink-0 rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-[12px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {searchingFriend ? 'Buscando...' : 'Enviar'}
                </button>
              </div>
              {friendFeedback && (
                <div
                  role="status"
                  className={`rounded-[8px] px-3 py-2 flex items-center gap-2 text-[12px] font-semibold ${
                    friendFeedback.ok
                      ? 'bg-cg-secondary-container/70 text-cg-on-secondary-container'
                      : 'bg-cg-error-container/70 text-cg-on-error-container'
                  }`}
                >
                  <Icon
                    name={friendFeedback.ok ? 'check_circle' : 'error'}
                    size={16}
                    filled
                  />
                  <span>{friendFeedback.text}</span>
                </div>
              )}
            </form>
          )}

          {/* Solicitudes recibidas */}
          {incomingFriendRequests.length > 0 && (
            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-secondary/40 overflow-hidden">
              <div className="px-4 py-2.5 bg-cg-secondary-container/40 border-b border-cg-outline-variant/60 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <Icon name="person_add" size={16} className="text-cg-secondary shrink-0" />
                  <span className="text-[12px] font-semibold text-cg-on-surface truncate">
                    Solicitudes recibidas
                  </span>
                </div>
                <span className="rounded-full bg-cg-primary text-cg-on-primary px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums shrink-0">
                  {incomingFriendRequests.length}
                </span>
              </div>

              <div className="divide-y divide-cg-outline-variant/60">
                {incomingFriendRequests.map((req) => {
                  const isBusy = busyFriendshipId === req.friendshipId;
                  return (
                    <div
                      key={req.friendshipId}
                      className="p-4 flex flex-col gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => navigate('public-profile', { playerUid: req.uid })}
                        className="flex items-center gap-3 min-w-0 text-left cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-cg-secondary-container text-cg-on-secondary-container flex items-center justify-center font-headline text-[14px] font-semibold shrink-0">
                          {req.initials}
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0 flex-1">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="font-headline text-[15px] font-semibold text-cg-on-surface truncate">
                              {req.username}
                            </span>
                            {req.verified && (
                              <Icon
                                name="verified"
                                size={16}
                                filled
                                className="text-cg-secondary shrink-0"
                              />
                            )}
                          </div>
                          <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                            {req.position ? `${req.position}${req.city ? ` · ${req.city}` : ''}` : 'Quiere agregarte como amigo'}
                          </span>
                        </div>
                        <Icon name="chevron_right" size={18} className="text-cg-on-surface-variant shrink-0" />
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRejectRequest(req.friendshipId)}
                          className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-2 px-3 text-[12px] font-semibold hover:bg-cg-error-container hover:text-cg-on-error-container disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          Rechazar
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleAcceptRequest(req.friendshipId)}
                          className="rounded-full bg-cg-primary text-cg-on-primary py-2 px-3 text-[12px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                        >
                          {isBusy ? 'Procesando...' : 'Aceptar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Solicitudes enviadas pendientes */}
          {outgoingFriendRequests.length > 0 && (
            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant overflow-hidden">
              <div className="px-4 py-2.5 bg-cg-surface-low border-b border-cg-outline-variant/60 flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Solicitudes enviadas
                </span>
                <span className="font-mono text-[11px] font-medium text-cg-on-surface-variant tabular-nums">
                  {outgoingFriendRequests.length}
                </span>
              </div>
              <div className="divide-y divide-cg-outline-variant/60">
                {outgoingFriendRequests.map((req) => {
                  const isBusy = busyFriendshipId === req.friendshipId;
                  return (
                    <div
                      key={req.friendshipId}
                      className="p-4 flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => navigate('public-profile', { playerUid: req.uid })}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface flex items-center justify-center font-headline text-[14px] font-semibold shrink-0">
                          {req.initials}
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-1 min-w-0">
                            <span className="font-headline text-[15px] font-semibold text-cg-on-surface truncate">
                              {req.username}
                            </span>
                            {req.verified && (
                              <Icon
                                name="verified"
                                size={16}
                                filled
                                className="text-cg-secondary shrink-0"
                              />
                            )}
                          </div>
                          <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                            Esperando confirmación
                          </span>
                        </div>
                      </button>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRejectRequest(req.friendshipId)}
                        aria-label={`Cancelar solicitud a ${req.username}`}
                        className="shrink-0 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface-variant px-3 py-1.5 text-[11px] font-semibold hover:bg-cg-error-container hover:text-cg-on-error-container disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Lista de amigos aceptados */}
          {friends.length === 0 ? (
            incomingFriendRequests.length === 0 && outgoingFriendRequests.length === 0 ? (
              <article className="rounded-[16px] bg-cg-surface-lowest border border-dashed border-cg-outline-variant p-5 flex flex-col items-center text-center gap-3">
                <div className="w-12 h-12 rounded-full bg-cg-surface-low text-cg-on-surface-variant flex items-center justify-center">
                  <Icon name="group_add" size={24} />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="font-headline text-[16px] leading-[22px] font-semibold text-cg-on-surface">
                    Tu lista de amigos está vacía
                  </h3>
                  <p className="text-[13px] leading-[19px] text-cg-on-surface-variant">
                    Envía una solicitud a tus compañeros registrados por su @apodo para invitarlos a
                    partidos y equipos.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAddFriendOpen(true);
                    setFriendFeedback(null);
                  }}
                  className="inline-flex items-center justify-center gap-1.5 rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-4 py-2 text-[12px] font-semibold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Icon name="person_add" size={18} />
                  <span>Agregar primer amigo</span>
                </button>
              </article>
            ) : null
          ) : (
            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant divide-y divide-cg-outline-variant/60 overflow-hidden">
              {friends.map((friend) => {
                const isBusy = busyFriendshipId === friend.friendshipId;
                return (
                  <div
                    key={friend.friendshipId}
                    className="p-4 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => navigate('public-profile', { playerUid: friend.uid })}
                      className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <div className="relative w-10 h-10 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface flex items-center justify-center font-headline text-[14px] font-semibold shrink-0">
                        {friend.initials}
                        <span
                          className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-cg-secondary ring-2 ring-cg-surface-lowest"
                          aria-hidden="true"
                        />
                      </div>
                      <div className="flex flex-col gap-0.5 min-w-0">
                        <div className="flex items-center gap-1 min-w-0">
                          <span className="font-headline text-[15px] font-semibold text-cg-on-surface truncate">
                            {friend.username}
                          </span>
                          {friend.verified && (
                            <Icon
                              name="verified"
                              size={16}
                              filled
                              className="text-cg-secondary shrink-0"
                            />
                          )}
                        </div>
                        <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                          {friend.position
                            ? `${friend.position}${friend.city ? ` · ${friend.city}` : ''}`
                            : 'Amigo conectado'}
                        </span>
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRemoveFriend(friend.friendshipId)}
                        aria-label={`Eliminar a ${friend.username}`}
                        className="inline-flex items-center justify-center w-8 h-8 rounded-full text-cg-on-surface-variant hover:bg-cg-error-container hover:text-cg-on-error-container disabled:opacity-60 transition-colors cursor-pointer"
                      >
                        <Icon name="person_remove" size={16} />
                      </button>
                      <Icon
                        name="chevron_right"
                        size={20}
                        className="text-cg-on-surface-variant"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
