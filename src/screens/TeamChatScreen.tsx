import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';

const QUICK_REPLIES = ['Confirmo asistencia', '¿A qué hora?', 'Llevo balón'];

export function TeamChatScreen() {
  const {
    myTeam,
    teams,
    adminMode,
    adminInspectTeamId,
    teamMembers,
    matches,
    teamMessagesByTeam,
    teamChatLoading,
    teamChatError,
    sendTeamMessage,
    profile,
    user,
    goBack,
  } = useApp();

  const inspectedTeam = useMemo(() => {
    if (adminMode && adminInspectTeamId) {
      return teams.find((t) => t.id === adminInspectTeamId) || null;
    }
    return null;
  }, [adminMode, adminInspectTeamId, teams]);

  const activeTeam = inspectedTeam || myTeam;
  const messages = activeTeam.id ? teamMessagesByTeam[activeTeam.id] || [] : [];
  const activeMembersCount = Math.max(activeTeam.memberCount || 0, teamMembers.length, 1);

  const nextTeamMatch = useMemo(() => {
    if (!activeTeam.id) return null;
    const teamNameLower = activeTeam.name.toLowerCase();
    return (
      matches.find(
        (m) =>
          m.status !== 'completed' &&
          (m.homeTeamName.toLowerCase() === teamNameLower ||
            (m.awayTeamName || '').toLowerCase() === teamNameLower),
      ) || null
    );
  }, [activeTeam.id, activeTeam.name, matches]);

  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const todayLabel = useMemo(() => {
    try {
      return `Hoy · ${new Date().toLocaleDateString('es-CL', { day: 'numeric', month: 'short' })}`;
    } catch {
      return 'Hoy';
    }
  }, []);

  if (!activeTeam.id) {
    return (
      <AppShell activeTab="teams" showNav={false}>
        <div className="px-5 pt-6 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 space-y-3">
            <Icon name="forum" size={32} className="text-cg-outline mx-auto" />
            <p className="font-headline text-base font-bold text-cg-on-surface">
              Necesitas un equipo para abrir el chat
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

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;
    setSending(true);
    const ok = await sendTeamMessage(activeTeam.id, draft);
    if (ok) {
      setDraft('');
    }
    setSending(false);
  };

  const handleQuickReply = async (text: string) => {
    if (sending) return;
    setSending(true);
    await sendTeamMessage(activeTeam.id, text);
    setSending(false);
  };

  const currentUid = user?.uid || profile.uid;

  return (
    <AppShell activeTab="teams" showNav={false}>
      <div className="flex flex-col min-h-screen pb-36">
        {/* Contextual Header */}
        <header className="sticky top-0 z-20 px-5 pt-5 pb-3 flex items-center justify-between gap-3 border-b border-cg-outline-variant bg-cg-surface-lowest/95 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Volver a Equipos"
              className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                {activeTeam.name} · {MODALITY_LABELS[activeTeam.modality]}
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                Chat del equipo
              </h1>
            </div>
          </div>

          <span
            role="status"
            className="inline-flex items-center rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 font-mono text-[12px] font-medium tabular-nums shrink-0 whitespace-nowrap"
          >
            {activeMembersCount} {activeMembersCount === 1 ? 'activo' : 'activos'}
          </span>
        </header>

        {/* Main Chat Feed */}
        <main className="px-5 pt-4 flex-1 flex flex-col gap-4">
          {/* Pinned Team Coordination Strip */}
          <div className="rounded-[16px] bg-cg-surface-low border border-cg-outline-variant px-3.5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Icon name="event" size={18} className="text-cg-secondary shrink-0" />
              <span className="text-[12px] font-semibold text-cg-on-surface truncate">
                {nextTeamMatch
                  ? `${nextTeamMatch.dateLabel} ${nextTeamMatch.timeLabel} · ${nextTeamMatch.location}`
                  : `Coordinación de plantel · ${activeTeam.city}`}
              </span>
            </div>
            <span className="rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-2.5 py-0.5 font-mono text-[11px] font-semibold tabular-nums shrink-0 whitespace-nowrap">
              {nextTeamMatch
                ? `${nextTeamMatch.filledSpots}/${nextTeamMatch.totalSpots} listos`
                : `${activeMembersCount} en plantel`}
            </span>
          </div>

          {/* Date Divider */}
          <div className="flex items-center justify-center">
            <span className="rounded-full bg-cg-surface-lowest border border-cg-outline-variant px-3 py-1 font-mono text-[11px] font-medium text-cg-on-surface-variant">
              {todayLabel}
            </span>
          </div>

          {/* Messages List */}
          <div className="flex flex-col gap-3">
            {teamChatError ? (
              <div
                role="alert"
                className="rounded-[16px] bg-cg-error-container/30 border border-cg-error/30 p-5 text-center flex flex-col items-center gap-2 text-cg-on-surface"
              >
                <Icon name="lock" size={26} className="text-cg-error" />
                <p className="text-[13px] font-semibold leading-relaxed">{teamChatError}</p>
              </div>
            ) : teamChatLoading && messages.length === 0 ? (
              <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-8 text-center flex flex-col items-center gap-2 text-cg-on-surface-variant">
                <Icon name="sync" size={26} className="text-cg-outline animate-spin" />
                <p className="text-[13px] font-medium">Cargando mensajes del equipo...</p>
              </div>
            ) : messages.length === 0 ? (
              <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-8 text-center flex flex-col items-center gap-2 text-cg-on-surface-variant">
                <Icon name="chat" size={30} className="text-cg-outline" />
                <p className="text-[13px] font-medium leading-relaxed">
                  Aún no hay mensajes en {activeTeam.name}. Usa una respuesta rápida o escribe para
                  coordinar el próximo partido.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMine =
                  msg.authorUid === currentUid || msg.authorName === profile.username;
                return isMine ? (
                  <article key={msg.id} className="flex items-end justify-end gap-2">
                    <div className="max-w-[80%] rounded-[16px] rounded-br-[6px] bg-cg-hero-bg text-white border border-white/10 p-3 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] font-semibold text-white/90">
                          Tú ({profile.username})
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-cg-hero-accent">
                          {msg.timeLabel}
                        </span>
                      </div>
                      <p className="text-[14px] leading-[20px] text-white break-words">
                        {msg.text}
                      </p>
                    </div>
                  </article>
                ) : (
                  <article key={msg.id} className="flex items-end gap-2">
                    <span className="w-8 h-8 rounded-full bg-cg-surface-container text-cg-on-surface font-mono text-[11px] font-semibold flex items-center justify-center shrink-0">
                      {msg.authorInitials}
                    </span>
                    <div className="max-w-[80%] rounded-[16px] rounded-bl-[6px] bg-cg-surface-lowest border border-cg-outline-variant p-3 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-[11px] font-semibold text-cg-secondary truncate">
                          {msg.authorName}
                          {msg.authorPosition ? ` · ${msg.authorPosition}` : ''}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-cg-on-surface-variant shrink-0">
                          {msg.timeLabel}
                        </span>
                      </div>
                      <p className="text-[14px] leading-[20px] text-cg-on-surface break-words">
                        {msg.text}
                      </p>
                    </div>
                  </article>
                );
              })
            )}
            <div ref={endRef} />
          </div>
        </main>

        {/* Fixed Bottom Quick Replies + Message Composer */}
        <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-cg-surface-lowest/95 backdrop-blur-sm border-t border-cg-outline-variant px-5 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] flex flex-col gap-2 sm:border-x sm:border-x-cg-outline-variant/60">
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
            role="group"
            aria-label="Respuestas rápidas"
          >
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={sending || Boolean(teamChatError)}
                onClick={() => void handleQuickReply(chip)}
                className="shrink-0 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-3 py-1.5 text-[12px] font-semibold hover:bg-cg-surface-container transition-colors cursor-pointer whitespace-nowrap disabled:opacity-45"
              >
                {chip}
              </button>
            ))}
          </div>

          <form onSubmit={(e) => void handleSend(e)} className="flex items-center gap-2">
            <label htmlFor="team-chat-input" className="sr-only">
              Escribe un mensaje al equipo
            </label>
            <input
              id="team-chat-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={400}
              disabled={sending || Boolean(teamChatError)}
              placeholder="Escribe al equipo..."
              className="flex-1 rounded-full bg-cg-surface-low border border-cg-outline-variant px-4 py-2.5 text-[14px] text-cg-on-surface placeholder:text-cg-on-surface-variant focus:outline-none focus:border-cg-secondary disabled:opacity-55"
            />
            <button
              type="submit"
              disabled={!draft.trim() || sending || Boolean(teamChatError)}
              aria-label="Enviar mensaje"
              className="w-10 h-10 rounded-full bg-cg-primary text-cg-on-primary flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer"
            >
              <Icon name={sending ? 'hourglass_top' : 'send'} size={18} />
            </button>
          </form>
        </footer>
      </div>
    </AppShell>
  );
}
