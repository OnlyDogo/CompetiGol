import React, { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { AppShell } from '../components/layout/AppShell';
import {
  CREST_SHAPE_PATHS,
  CrestShapeId,
  CustomTeamCrest,
  encodeTeamColor,
  Icon,
  parseTeamColor,
  StarsWatermark,
} from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import { AdminConfirmModal, AdminTeamModal } from '../components/admin/AdminModals';
import { Modality, Position } from '../types';

const POSITIONS: Position[] = ['Arquero', 'Defensa', 'Mediocampista', 'Delantero'];
const FILL_SWATCHES = ['#1E3A2B', '#111827', '#991B1B', '#1E40AF'];
const STROKE_SWATCHES = ['#D6FC52', '#FFFFFF', '#F59E0B', '#38BDF8'];
const SHAPE_KEYS: CrestShapeId[] = ['classic', 'hexagon', 'crown', 'circle'];

const MAX_SQUAD_BY_MODALITY: Record<Modality, number> = {
  baby: 8,
  f7: 10,
  f11: 16,
};

export function TeamsScreen() {
  const {
    profile,
    user,
    myTeam,
    teams,
    teamMembers,
    updateTeamDetails,
    inviteTeamMember,
    removeTeamMember,
    leaveMyTeam,
    deleteMyTeam,
    joinTeamByCode,
    incomingTeamInvites,
    sentTeamInvites,
    acceptTeamInvite,
    rejectTeamInvite,
    profiles,
    teamMessagesByTeam,
    isAdmin,
    adminMode,
    adminInspectTeamId,
    setAdminInspectTeamId,
    adminUpdateTeam,
    adminDeleteTeam,
    navigate,
    showToast,
  } = useApp();

  const inspectedTeam = useMemo(() => {
    if (adminMode && adminInspectTeamId) {
      return teams.find((t) => t.id === adminInspectTeamId) || null;
    }
    return null;
  }, [adminMode, adminInspectTeamId, teams]);

  const activeTeam = inspectedTeam || myTeam;
  const isInspectingOther = Boolean(inspectedTeam && inspectedTeam.id !== myTeam.id);

  // Empty state (Sin Equipo)
  const [inviteCode, setInviteCode] = useState('');
  const [codeFeedback, setCodeFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [joining, setJoining] = useState(false);

  // Active team management state
  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(myTeam.name);
  const [acronym, setAcronym] = useState(myTeam.acronym);
  const [city, setCity] = useState(myTeam.city);
  const [modality, setModality] = useState<Modality>(myTeam.modality);
  const [editShape, setEditShape] = useState<CrestShapeId>('classic');
  const [editFill, setEditFill] = useState('#1E3A2B');
  const [editStroke, setEditStroke] = useState('#D6FC52');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteUsername, setInviteUsername] = useState('');
  const [invitePos, setInvitePos] = useState<Position>('Mediocampista');
  const [inviting, setInviting] = useState(false);
  const [inviteFeedback, setInviteFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [busyInviteId, setBusyInviteId] = useState<string | null>(null);
  const [codeCopied, setCodeCopied] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [leaveModalOpen, setLeaveModalOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [adminEditOpen, setAdminEditOpen] = useState(false);
  const [adminDeleteOpen, setAdminDeleteOpen] = useState(false);

  const activeTeamMsgCount = activeTeam.id
    ? (teamMessagesByTeam[activeTeam.id] || []).length
    : 0;

  const hasTeam = Boolean(activeTeam.id);
  const currentUid = user?.uid || profile.uid;
  const canManage =
    hasTeam &&
    (isAdmin ||
      activeTeam.ownerId === currentUid ||
      activeTeam.captainUsername.toLowerCase() === profile.username.toLowerCase());

  const teamInviteCode = useMemo(() => {
    const year = new Date().getFullYear();
    return `${(activeTeam.acronym || 'EQP').toUpperCase()}-${year}`;
  }, [activeTeam.acronym]);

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

  const openEditPanel = () => {
    if (!editOpen) {
      const parsed = parseTeamColor(myTeam.color);
      setName(myTeam.name);
      setAcronym(myTeam.acronym);
      setCity(myTeam.city);
      setModality(myTeam.modality);
      setEditShape(parsed.shape);
      setEditFill(parsed.fill);
      setEditStroke(parsed.stroke);
    }
    setEditOpen((v) => !v);
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await updateTeamDetails({
      name: name.trim(),
      acronym,
      city,
      modality,
      color: encodeTeamColor(editShape, editFill, editStroke),
    });
    setEditOpen(false);
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inviting) return;
    setInviting(true);
    setInviteFeedback(null);
    const res = await inviteTeamMember(inviteUsername, invitePos, activeTeam.id);
    setInviting(false);
    setInviteFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setInviteUsername('');
    }
  };

  const handleAcceptInvite = async (inviteId: string) => {
    if (busyInviteId) return;
    setBusyInviteId(inviteId);
    await acceptTeamInvite(inviteId);
    setBusyInviteId(null);
  };

  const handleRejectInvite = async (inviteId: string) => {
    if (busyInviteId) return;
    setBusyInviteId(inviteId);
    await rejectTeamInvite(inviteId);
    setBusyInviteId(null);
  };

  const handleConfirmLeaveTeam = async () => {
    if (leaving || !myTeam.id) return;
    setLeaving(true);
    const ok = await leaveMyTeam(myTeam.id);
    setLeaving(false);
    if (ok) {
      setLeaveModalOpen(false);
    }
  };

  const handleConfirmDeleteTeam = async () => {
    if (deleting || !myTeam.id) return;
    setDeleting(true);
    const ok = await deleteMyTeam(myTeam.id);
    setDeleting(false);
    if (ok) {
      setDeleteModalOpen(false);
      setEditOpen(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(teamInviteCode);
      setCodeCopied(true);
      window.setTimeout(() => setCodeCopied(false), 2000);
      showToast(`Código ${teamInviteCode} copiado.`, 'success');
    } catch {
      showToast(`Código del club: ${teamInviteCode}`, 'info');
    }
  };

  const openMemberProfile = (uid: string, username: string) => {
    const found = profiles.find((p) => p.uid === uid || p.username === username);
    if (!found) return;
    navigate('public-profile', { playerUid: found.uid });
  };

  // --- SIN EQUIPO VIEW (Stitch empty state) ---
  if (!hasTeam) {
    return (
      <AppShell activeTab="teams">
        <div className="px-5 pt-5 flex flex-col gap-6">
          {/* Header */}
          <header className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => navigate('club')}
                aria-label="Volver a Tu club"
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
              >
                <Icon name="arrow_back" size={20} />
              </button>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Tu club
                </span>
                <h1 className="font-headline text-[28px] leading-[34px] font-bold tracking-[-0.4px] text-cg-on-surface">
                  Equipos
                </h1>
              </div>
            </div>
          </header>

          {adminMode && teams.length > 0 && (
            <div className="rounded-[14px] bg-cg-surface-low border border-cg-outline-variant p-3 flex flex-col gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-cg-secondary">
                Admin · Inspeccionar club existente
              </span>
              <select
                value={adminInspectTeamId || ''}
                onChange={(e) => setAdminInspectTeamId(e.target.value || null)}
                className="rounded-[10px] bg-cg-surface-lowest border border-cg-outline-variant px-3 py-2 text-[13px] font-semibold text-cg-on-surface"
              >
                <option value="">Selecciona un equipo ({teams.length})</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.acronym}) · {t.points} pts
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Empty State Hero Card */}
          <section aria-label="Crear tu primer equipo">
            <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
              <StarsWatermark />
              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="w-14 h-14 rounded-full bg-cg-hero-track border border-cg-hero-accent/40 flex items-center justify-center shrink-0">
                  <Icon
                    name="shield"
                    size={28}
                    filled
                    className="text-cg-hero-accent"
                  />
                </div>
                <span className="rounded-full bg-cg-hero-track text-cg-hero-accent px-3 py-1 font-mono text-[12px] font-medium">
                  Sin club activo
                </span>
              </div>

              <div className="relative z-10 flex flex-col gap-2">
                <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-white">
                  Aún no tienes un equipo
                </h2>
                <p className="text-[14px] leading-[20px] text-white/80">
                  Funda tu club desde cero, diseña tu escudo y empieza a competir con tu plantel en
                  ligas y partidos de tu comuna.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('create-team')}
                className="relative z-10 w-full rounded-full bg-cg-hero-accent text-[#131F18] py-3 px-5 text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 cursor-pointer"
              >
                <Icon name="add" size={20} />
                <span>Crear equipo</span>
              </button>
            </article>
          </section>

          {/* Join with Invite Code */}
          <section aria-labelledby="join-heading" className="flex flex-col gap-3">
            <h2
              id="join-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              ¿Ya te invitaron a uno?
            </h2>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-3">
              <form onSubmit={(e) => void handleJoinByCode(e)} className="flex flex-col gap-1.5">
                <label
                  htmlFor="invite-code-input"
                  className="text-[12px] font-semibold text-cg-on-surface"
                >
                  Código de invitación
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="invite-code-input"
                    type="text"
                    maxLength={16}
                    value={inviteCode}
                    onChange={(e) => {
                      setInviteCode(
                        e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''),
                      );
                      if (codeFeedback) setCodeFeedback(null);
                    }}
                    placeholder="Ej: ATC-2026"
                    className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 font-mono text-[14px] font-semibold uppercase tracking-wider text-cg-on-surface focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary"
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
                  <Icon
                    name={codeFeedback.ok ? 'check_circle' : 'info'}
                    size={18}
                  />
                  <span>{codeFeedback.text}</span>
                </div>
              )}

              <div className="pt-2 border-t border-cg-surface-low flex items-center justify-between gap-3">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  También puedes buscar rivales o clubes abiertos
                </span>
                <button
                  type="button"
                  onClick={() => navigate('explore')}
                  className="shrink-0 text-[12px] font-semibold text-cg-secondary hover:underline cursor-pointer"
                >
                  Explorar
                </button>
              </div>
            </article>
          </section>

          {/* Pending incoming team invites */}
          {incomingTeamInvites.length > 0 && (
            <section aria-labelledby="incoming-team-invites-heading" className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h2
                  id="incoming-team-invites-heading"
                  className="font-headline text-[18px] leading-[24px] font-semibold text-cg-on-surface"
                >
                  Invitaciones recibidas
                </h2>
                <span className="rounded-full bg-cg-primary text-cg-on-primary px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums">
                  {incomingTeamInvites.length}
                </span>
              </div>
              <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-secondary/40 divide-y divide-cg-outline-variant/60 overflow-hidden">
                {incomingTeamInvites.map((inv) => {
                  const isBusy = busyInviteId === inv.id;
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
                          onClick={() => void handleRejectInvite(inv.id)}
                          className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-2 px-3 text-[12px] font-semibold hover:bg-cg-error-container hover:text-cg-on-error-container disabled:opacity-60 transition-colors cursor-pointer"
                        >
                          Rechazar
                        </button>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleAcceptInvite(inv.id)}
                          className="rounded-full bg-cg-primary text-cg-on-primary py-2 px-3 text-[12px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
                        >
                          {isBusy ? 'Uniéndote...' : 'Aceptar'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Benefits of Creating a Club */}
          <section aria-labelledby="benefits-heading" className="flex flex-col gap-3">
            <h2
              id="benefits-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Lo que desbloqueas
            </h2>

            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant divide-y divide-cg-surface-low overflow-hidden">
              <div className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cg-surface-low text-cg-primary flex items-center justify-center shrink-0">
                  <Icon name="group_add" size={20} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[16px] leading-[22px] font-semibold text-cg-on-surface">
                    Arma tu plantel
                  </span>
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Invita compañeros por @apodo y asigna roles
                  </span>
                </div>
              </div>

              <div className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cg-surface-low text-cg-primary flex items-center justify-center shrink-0">
                  <Icon name="sports_soccer" size={20} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[16px] leading-[22px] font-semibold text-cg-on-surface">
                    Desafía otros equipos
                  </span>
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Coordina partidos de Baby fútbol o Fútbol 7
                  </span>
                </div>
              </div>

              <div className="p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-cg-surface-low text-cg-primary flex items-center justify-center shrink-0">
                  <Icon name="emoji_events" size={20} />
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[16px] leading-[22px] font-semibold text-cg-on-surface">
                    Compite por tu comuna
                  </span>
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Suma puntos en el ranking y gana copas locales
                  </span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </AppShell>
    );
  }

  // --- EQUIPO ACTIVO VIEW (Stitch manage screen) ---
  const trophies = activeTeam.trophies || [];
  const maxSquad = MAX_SQUAD_BY_MODALITY[activeTeam.modality] ?? 10;

  const activeSentInvites = sentTeamInvites.filter((inv) => inv.teamId === activeTeam.id);

  const displayMembers =
    !isInspectingOther && teamMembers.length > 0
      ? teamMembers
      : [
          {
            uid: activeTeam.ownerId,
            username: activeTeam.captainUsername,
            initials: (activeTeam.captainUsername.replace('@', '').slice(0, 2) || 'CP').toUpperCase(),
            position: profile.position,
            role: 'captain' as const,
            verified: activeTeam.ownerId === profile.uid ? profile.verified : false,
          },
        ];

  return (
    <AppShell activeTab="teams">
      <div className="px-5 pt-5 flex flex-col gap-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => navigate('club')}
              aria-label="Volver a Tu club"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Tu club
              </span>
              <h1 className="font-headline text-[24px] leading-[30px] font-bold tracking-[-0.3px] text-cg-on-surface truncate">
                Equipos
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('create-team')}
              className="inline-flex items-center justify-center gap-1 rounded-full bg-cg-primary text-cg-on-primary px-3 py-2 text-[12px] font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
            >
              <Icon name="add" size={18} />
              <span>Crear equipo</span>
            </button>

            {canManage && (
              <button
                type="button"
                onClick={() => (adminMode ? setAdminEditOpen(true) : openEditPanel())}
                aria-label={editOpen ? 'Cerrar edición' : 'Editar equipo'}
                className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low transition-colors cursor-pointer"
              >
                <Icon name={editOpen && !adminMode ? 'close' : 'edit'} size={20} />
              </button>
            )}
          </div>
        </header>

        {adminMode && teams.length > 0 && (
          <div className="rounded-[14px] bg-cg-surface-low border border-cg-outline-variant p-3 flex items-center gap-2">
            <Icon name="admin_panel_settings" size={16} className="text-cg-secondary shrink-0" />
            <select
              value={activeTeam.id}
              onChange={(e) => {
                const nextId = e.target.value;
                setAdminInspectTeamId(nextId === myTeam.id ? null : nextId);
              }}
              aria-label="Cambiar club inspeccionado"
              className="flex-1 min-w-0 rounded-[8px] bg-cg-surface-lowest border border-cg-outline-variant px-2.5 py-1.5 text-[12px] font-semibold text-cg-on-surface"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.acronym}) · {t.points} pts
                </option>
              ))}
            </select>
            {isInspectingOther && (
              <button
                type="button"
                onClick={() => setAdminInspectTeamId(null)}
                className="shrink-0 rounded-full bg-cg-primary text-cg-on-primary px-2.5 py-1 text-[11px] font-semibold cursor-pointer"
              >
                Mi club
              </button>
            )}
          </div>
        )}

        {/* Team Identity Hero Card */}
        <section aria-label="Identidad del equipo">
          <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex items-center gap-4">
            <StarsWatermark />
            <div className="relative z-10 shrink-0">
              <CustomTeamCrest
                acronym={activeTeam.acronym}
                color={activeTeam.color}
                size="lg"
              />
            </div>

            <div className="relative z-10 flex flex-col gap-1 min-w-0 flex-1">
              <div className="flex items-center gap-2 flex-wrap pr-11">
                <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-white truncate">
                  {activeTeam.name}
                </h2>
                <span className="rounded-full bg-cg-hero-track text-cg-hero-accent px-2.5 py-0.5 font-mono text-[12px] font-medium">
                  {activeTeam.acronym}
                </span>
              </div>
              <span className="text-[14px] text-white/80 truncate">
                {MODALITY_LABELS[activeTeam.modality]} · {activeTeam.city}
              </span>
              <div className="flex items-center gap-2 flex-wrap pt-0.5">
                <span className="font-mono text-[12px] font-medium text-cg-hero-accent tabular-nums">
                  {activeTeam.league} · {activeTeam.points.toLocaleString('es-CL')} pts
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyCode()}
                  title="Copiar código de invitación"
                  className="inline-flex items-center gap-1 rounded-full bg-cg-hero-track border border-white/15 px-2.5 py-0.5 font-mono text-[11px] font-medium text-white/90 hover:bg-white/15 cursor-pointer"
                >
                  <Icon name={codeCopied ? 'check' : 'content_copy'} size={12} />
                  <span>{codeCopied ? 'Copiado' : teamInviteCode}</span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate('team-chat')}
              aria-label="Chat del equipo"
              title="Chat del equipo"
              className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/10 border border-cg-hero-accent/35 text-cg-hero-accent hover:bg-white/20 transition-colors cursor-pointer"
            >
              <Icon name="chat" size={18} />
              {activeTeamMsgCount > 0 && (
                <span
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-cg-hero-accent ring-2 ring-cg-hero-bg"
                  aria-hidden="true"
                />
              )}
            </button>
          </article>
        </section>

        {/* Inline Edit Panel (when edit button clicked) */}
        {editOpen && canManage && (
          <form
            onSubmit={(e) => void handleSaveTeam(e)}
            className="cg-toast-enter rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-headline text-[16px] font-semibold text-cg-on-surface">
                Editar datos del club
              </h3>
              <CustomTeamCrest
                acronym={acronym || myTeam.acronym}
                shape={editShape}
                fill={editFill}
                stroke={editStroke}
                size="sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <label className="col-span-2 flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Nombre
                </span>
                <input
                  type="text"
                  maxLength={28}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Sigla
                </span>
                <input
                  type="text"
                  maxLength={4}
                  value={acronym}
                  onChange={(e) =>
                    setAcronym(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                  }
                  className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 font-mono text-[14px] uppercase text-cg-on-surface"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Comuna
                </span>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Modalidad
                </span>
                <select
                  value={modality}
                  onChange={(e) => setModality(e.target.value as Modality)}
                  className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface"
                >
                  <option value="baby">Baby fútbol</option>
                  <option value="f7">Fútbol 7</option>
                  <option value="f11">Fútbol 11</option>
                </select>
              </label>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {SHAPE_KEYS.map((key) => {
                const active = editShape === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setEditShape(key)}
                    className={`rounded-[8px] p-1.5 flex items-center justify-center cursor-pointer ${
                      active
                        ? 'bg-cg-surface-low border-2 border-cg-primary'
                        : 'border border-cg-outline-variant'
                    }`}
                    aria-label={CREST_SHAPE_PATHS[key].label}
                  >
                    <svg
                      viewBox="0 0 32 32"
                      className={`w-6 h-6 ${active ? 'text-cg-primary' : 'text-cg-on-surface-variant'}`}
                    >
                      <path d={CREST_SHAPE_PATHS[key].thumb} fill="currentColor" />
                    </svg>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex gap-1.5">
                {FILL_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setEditFill(hex)}
                    style={{ backgroundColor: hex }}
                    aria-label={`Color base ${hex}`}
                    className={`w-6 h-6 rounded-full cursor-pointer ${
                      editFill === hex
                        ? 'border-2 border-cg-primary ring-2 ring-cg-secondary-container'
                        : 'border border-cg-outline-variant'
                    }`}
                  />
                ))}
              </div>
              <div className="flex gap-1.5">
                {STROKE_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setEditStroke(hex)}
                    style={{ backgroundColor: hex }}
                    aria-label={`Color borde ${hex}`}
                    className={`w-6 h-6 rounded-full cursor-pointer ${
                      editStroke === hex
                        ? 'border-2 border-cg-primary ring-2 ring-cg-secondary-container'
                        : 'border border-cg-outline-variant'
                    }`}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-cg-primary text-cg-on-primary py-2.5 text-[12px] font-semibold cursor-pointer"
            >
              Guardar cambios
            </button>

            <div className="pt-3 border-t border-cg-outline-variant">
              <button
                type="button"
                onClick={() => setDeleteModalOpen(true)}
                className="w-full rounded-full border border-cg-error/30 bg-cg-error-container/50 text-cg-on-error-container py-2.5 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-cg-error-container transition-colors cursor-pointer"
              >
                <Icon name="delete" size={16} />
                <span>Eliminar equipo</span>
              </button>
            </div>
          </form>
        )}

        {/* Copas ganadas */}
        <section aria-labelledby="trophies-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="trophies-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Copas
            </h2>
            <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface-variant">
              {trophies.length} {trophies.length === 1 ? 'título' : 'títulos'}
            </span>
          </div>

          {trophies.length === 0 ? (
            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cg-surface-low text-cg-on-surface-variant flex items-center justify-center shrink-0">
                <Icon name="emoji_events" size={20} />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[14px] font-semibold text-cg-on-surface">
                  Sin títulos todavía
                </span>
                <span className="text-[12px] text-cg-on-surface-variant">
                  Inscríbete en un torneo para sumar tu primera copa.
                </span>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 items-stretch">
              {trophies.map((t) => {
                const accentClass =
                  t.accent === 'error'
                    ? 'bg-cg-error-container text-cg-on-error-container'
                    : 'bg-cg-secondary-container text-cg-on-secondary-container';
                return (
                  <article
                    key={t.title}
                    className="h-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-2"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${accentClass}`}
                    >
                      <Icon name={t.icon} size={20} filled />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <h3 className="text-[14px] font-semibold text-cg-on-surface leading-tight">
                        {t.title}
                      </h3>
                      <span className="font-mono text-[12px] font-medium text-cg-on-surface-variant tabular-nums">
                        Campeón · {t.year}
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Plantel + Invitar / Eliminar */}
        <section aria-labelledby="squad-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-baseline gap-2">
              <h2
                id="squad-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
              >
                Plantel
              </h2>
              <span className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface-variant">
                {displayMembers.length}/{maxSquad}
              </span>
            </div>

            {canManage && (
              <button
                type="button"
                onClick={() => {
                  setInviteOpen((v) => !v);
                  setInviteFeedback(null);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-[12px] font-semibold hover:opacity-90 cursor-pointer"
              >
                <Icon name={inviteOpen ? 'close' : 'person_add'} size={18} />
                <span>{inviteOpen ? 'Cerrar' : 'Invitar'}</span>
              </button>
            )}
          </div>

          {/* Inline Invite Box */}
          {inviteOpen && canManage && (
            <div className="cg-toast-enter rounded-[16px] bg-cg-surface-low border border-cg-outline-variant p-4 flex flex-col gap-4">
              {/* Invite by Code (matches "Código de invitación" on Sin Equipo) */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[12px] font-semibold text-cg-on-surface">
                    Invitar por código
                  </span>
                  <span className="font-mono text-[11px] font-medium text-cg-on-surface-variant">
                    Comparte este código
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-full rounded-[8px] bg-cg-surface-lowest border border-cg-outline-variant px-3 py-2 font-mono text-[14px] font-semibold uppercase tracking-wider text-cg-on-surface select-all">
                    {teamInviteCode}
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleCopyCode()}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-4 py-2 text-[12px] font-semibold cursor-pointer transition-colors ${
                      codeCopied
                        ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                        : 'bg-cg-primary text-cg-on-primary'
                    }`}
                  >
                    <Icon name={codeCopied ? 'check' : 'content_copy'} size={15} />
                    <span>{codeCopied ? 'Copiado' : 'Copiar'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-cg-on-surface-variant leading-relaxed">
                  Tus compañeros pueden ingresarlo en «Equipos → ¿Ya te invitaron a uno?» para unirse a {activeTeam.name}.
                </p>
              </div>

              {/* Invite by Username */}
              <form
                onSubmit={(e) => void handleInvite(e)}
                className="pt-3 border-t border-cg-outline-variant flex flex-col gap-3"
              >
                <label
                  htmlFor="invite-input"
                  className="text-[12px] font-semibold text-cg-on-surface"
                >
                  Invitar usuario registrado por @apodo
                </label>
                <div className="flex items-center gap-2">
                  <input
                    id="invite-input"
                    type="text"
                    value={inviteUsername}
                    onChange={(e) => {
                      setInviteUsername(e.target.value);
                      if (inviteFeedback) setInviteFeedback(null);
                    }}
                    placeholder="@apodo"
                    className="w-full rounded-[8px] bg-cg-surface-lowest border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary"
                  />
                  <button
                    type="submit"
                    disabled={inviting}
                    className="shrink-0 rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-[12px] font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {inviting ? 'Buscando...' : 'Enviar'}
                  </button>
                </div>
                <select
                  value={invitePos}
                  onChange={(e) => setInvitePos(e.target.value as Position)}
                  aria-label="Posición del jugador"
                  className="rounded-[8px] bg-cg-surface-lowest border border-cg-outline-variant px-3 py-2 text-[13px] text-cg-on-surface"
                >
                  {POSITIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
                {inviteFeedback && (
                  <div
                    role="status"
                    className={`rounded-[8px] px-3 py-2 flex items-center gap-2 text-[12px] font-semibold ${
                      inviteFeedback.ok
                        ? 'bg-cg-secondary-container/70 text-cg-on-secondary-container'
                        : 'bg-cg-error-container/70 text-cg-on-error-container'
                    }`}
                  >
                    <Icon name={inviteFeedback.ok ? 'check_circle' : 'error'} size={16} filled />
                    <span>{inviteFeedback.text}</span>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* Sent Invitations (pending confirmation) */}
          {canManage && activeSentInvites.length > 0 && (
            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant overflow-hidden">
              <div className="px-4 py-2.5 bg-cg-surface-low border-b border-cg-outline-variant/60 flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Invitaciones enviadas
                </span>
                <span className="font-mono text-[11px] font-medium text-cg-on-surface-variant tabular-nums">
                  {activeSentInvites.length}
                </span>
              </div>
              <div className="divide-y divide-cg-outline-variant/60">
                {activeSentInvites.map((inv) => {
                  const isBusy = busyInviteId === inv.id;
                  return (
                    <div key={inv.id} className="p-4 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => openMemberProfile(inv.recipientUid, inv.recipientUsername)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="w-10 h-10 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface flex items-center justify-center font-semibold text-[13px] shrink-0">
                          {inv.recipientInitials}
                        </div>
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <span className="text-[15px] font-semibold text-cg-on-surface truncate">
                            {inv.recipientUsername}
                          </span>
                          <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                            {inv.recipientPosition} · Esperando confirmación
                          </span>
                        </div>
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleRejectInvite(inv.id)}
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

          {/* Squad List */}
          <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant divide-y divide-cg-surface-low overflow-hidden">
            {displayMembers.map((member) => {
              const isCap = member.role === 'captain';
              return (
                <div
                  key={member.uid}
                  className="p-4 flex items-center justify-between gap-3"
                >
                  <button
                    type="button"
                    onClick={() => openMemberProfile(member.uid, member.username)}
                    className="flex items-center gap-3 min-w-0 flex-1 text-left cursor-pointer"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-semibold text-[14px] ${
                        isCap
                          ? 'bg-cg-primary-container text-cg-on-primary-container'
                          : 'bg-cg-surface-low text-cg-on-surface'
                      }`}
                    >
                      {member.initials}
                    </div>
                    <div className="flex flex-col gap-0.5 min-w-0">
                      <div className="flex items-center gap-1 min-w-0">
                        <span className="text-[16px] leading-[22px] font-semibold text-cg-on-surface truncate">
                          {member.username}
                        </span>
                        {member.verified && (
                          <Icon
                            name="verified"
                            size={16}
                            filled
                            className="text-cg-secondary shrink-0"
                          />
                        )}
                      </div>
                      <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                        {member.position}
                      </span>
                    </div>
                  </button>

                  {isCap ? (
                    <span className="rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 text-[12px] font-semibold shrink-0">
                      Capitán
                    </span>
                  ) : canManage ? (
                    <button
                      type="button"
                      onClick={() => void removeTeamMember(member.uid)}
                      aria-label={`Eliminar a ${member.username}`}
                      className="inline-flex items-center justify-center w-9 h-9 rounded-full text-cg-on-surface-variant hover:bg-cg-error-container hover:text-cg-on-error-container transition-colors cursor-pointer shrink-0"
                    >
                      <Icon name="person_remove" size={18} />
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>

          {!canManage && !isInspectingOther && activeTeam.id === myTeam.id && (
            <button
              type="button"
              onClick={() => setLeaveModalOpen(true)}
              className="w-full rounded-full border border-cg-error/30 bg-cg-error-container/40 text-cg-on-error-container py-2.5 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-cg-error-container transition-colors cursor-pointer"
            >
              <Icon name="logout" size={16} />
              <span>Salir del equipo</span>
            </button>
          )}
        </section>
      </div>

      {/* Confirm Delete Team Modal */}
      {deleteModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-center justify-center px-5">
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
              onClick={() => {
                if (!deleting) setDeleteModalOpen(false);
              }}
              aria-hidden="true"
            />
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="delete-team-title"
              aria-describedby="delete-team-desc"
              className="cg-toast-enter relative z-10 w-full max-w-[360px] rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-5 shadow-2xl flex flex-col gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-cg-error-container text-cg-on-error-container flex items-center justify-center shrink-0">
                  <Icon name="warning" size={20} filled />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <h2
                    id="delete-team-title"
                    className="font-headline text-[18px] leading-[24px] font-semibold text-cg-on-surface"
                  >
                    ¿Eliminar equipo?
                  </h2>
                  <p
                    id="delete-team-desc"
                    className="text-[13px] leading-[19px] text-cg-on-surface-variant"
                  >
                    ¿Estás seguro de que quieres eliminar{' '}
                    <strong className="text-cg-on-surface font-semibold">{myTeam.name}</strong>?
                    Se borrarán su escudo y plantel de forma permanente.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => setDeleteModalOpen(false)}
                  className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-2.5 px-4 text-[13px] font-semibold hover:bg-cg-surface-container disabled:opacity-60 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleConfirmDeleteTeam()}
                  className="rounded-full bg-cg-error text-cg-on-error py-2.5 px-4 text-[13px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {deleting ? 'Eliminando...' : 'Sí, eliminar'}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {/* Confirm Leave Team Modal */}
      {leaveModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-center justify-center px-5">
            <div
              className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
              onClick={() => {
                if (!leaving) setLeaveModalOpen(false);
              }}
              aria-hidden="true"
            />
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="leave-team-title"
              aria-describedby="leave-team-desc"
              className="cg-toast-enter relative z-10 w-full max-w-[360px] rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-5 shadow-2xl flex flex-col gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-cg-error-container text-cg-on-error-container flex items-center justify-center shrink-0">
                  <Icon name="logout" size={20} />
                </div>
                <div className="flex flex-col gap-1 min-w-0">
                  <h2
                    id="leave-team-title"
                    className="font-headline text-[18px] leading-[24px] font-semibold text-cg-on-surface"
                  >
                    ¿Salir del equipo?
                  </h2>
                  <p
                    id="leave-team-desc"
                    className="text-[13px] leading-[19px] text-cg-on-surface-variant"
                  >
                    Dejarás de aparecer en el plantel y en el chat de{' '}
                    <strong className="text-cg-on-surface font-semibold">{myTeam.name}</strong>.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  disabled={leaving}
                  onClick={() => setLeaveModalOpen(false)}
                  className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-2.5 px-4 text-[13px] font-semibold hover:bg-cg-surface-container disabled:opacity-60 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  disabled={leaving}
                  onClick={() => void handleConfirmLeaveTeam()}
                  className="rounded-full bg-cg-error text-cg-on-error py-2.5 px-4 text-[13px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {leaving ? 'Saliendo...' : 'Sí, salir'}
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}

      {adminEditOpen && activeTeam.id && (
        <AdminTeamModal
          initial={activeTeam}
          onClose={() => setAdminEditOpen(false)}
          onSave={(data) => adminUpdateTeam(activeTeam.id, data)}
          onDeleteRequest={() => setAdminDeleteOpen(true)}
        />
      )}

      {adminDeleteOpen && activeTeam.id && (
        <AdminConfirmModal
          title="¿Eliminar equipo?"
          message={
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">{activeTeam.name}</strong> de
              Firestore de forma permanente.
            </>
          }
          onCancel={() => setAdminDeleteOpen(false)}
          onConfirm={async () => {
            await adminDeleteTeam(activeTeam.id);
            setAdminDeleteOpen(false);
            setAdminEditOpen(false);
            setAdminInspectTeamId(null);
          }}
        />
      )}
    </AppShell>
  );
}
