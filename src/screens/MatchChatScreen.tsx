import React, { useEffect, useRef, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';

const QUICK_REPLIES = ['Voy en camino', 'Llevo balón', 'Llego 10 min antes'];

export function MatchChatScreen() {
  const {
    matches,
    selectedMatchId,
    messagesByMatch,
    participantsByMatch,
    sendMatchMessage,
    profile,
    user,
    goBack,
  } = useApp();

  const match = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const messages = match ? messagesByMatch[match.id] || [] : [];
  const activeCount = match
    ? Math.max(
        (participantsByMatch[match.id] || []).length,
        match.filledSpots || 0,
      )
    : 0;

  const [draft, setDraft] = useState('');
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  if (!match) {
    return (
      <AppShell activeTab="home" showNav={false}>
        <div className="px-5 pt-6 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 space-y-3">
            <Icon name="forum" size={32} className="text-cg-outline mx-auto" />
            <p className="font-headline text-base font-bold text-cg-on-surface">
              Sin chat disponible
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
    if (!draft.trim()) return;
    const text = draft;
    setDraft('');
    await sendMatchMessage(match.id, text);
  };

  const handleQuickReply = (text: string) => {
    void sendMatchMessage(match.id, text);
  };

  return (
    <AppShell activeTab="home" showNav={false}>
      <div className="flex flex-col min-h-screen pb-32">
        {/* Contextual Header */}
        <header className="sticky top-0 z-20 px-5 pt-5 pb-3 flex items-center justify-between gap-3 border-b border-cg-outline-variant bg-cg-surface-lowest/95 backdrop-blur-sm">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Volver a Detalle del partido"
              className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant truncate">
                {match.homeTeamAcronym} vs {match.awayTeamAcronym || 'RIV'} · {match.timeLabel} hrs
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                Chat del partido
              </h1>
            </div>
          </div>

          <span
            role="status"
            className="inline-flex items-center rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 font-mono text-[12px] font-medium tabular-nums shrink-0 whitespace-nowrap"
          >
            {activeCount} activos
          </span>
        </header>

        {/* Main Chat Feed */}
        <main className="px-5 pt-4 flex-1 flex flex-col gap-4">
          {/* Pinned Match Logistics Strip */}
          <div className="rounded-[16px] bg-cg-surface-low border border-cg-outline-variant px-3.5 py-3 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Icon name="stadium" size={18} className="text-cg-secondary shrink-0" />
              <span className="text-[12px] font-semibold text-cg-on-surface truncate">
                {match.title} · {match.location}
              </span>
            </div>
            <span className="font-mono text-[11px] tabular-nums text-cg-on-surface-variant shrink-0">
              {match.dateLabel}
            </span>
          </div>

          {/* Date Divider */}
          <div className="flex items-center justify-center">
            <span className="rounded-full bg-cg-surface-lowest border border-cg-outline-variant px-3 py-1 font-mono text-[11px] font-medium text-cg-on-surface-variant">
              {match.dateLabel}
            </span>
          </div>

          {/* Messages List */}
          <div className="flex flex-col gap-3">
            {messages.length === 0 ? (
              <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-8 text-center flex flex-col items-center gap-2 text-cg-on-surface-variant">
                <Icon name="forum" size={30} className="text-cg-outline" />
                <p className="text-[13px] font-medium leading-relaxed">
                  Todavía no hay mensajes. Usa una respuesta rápida o escribe para coordinar balón,
                  camiseta y llegada.
                </p>
              </div>
            ) : (
              messages.map((msg) => {
                const isMine =
                  msg.authorUid === (user?.uid || profile.uid) ||
                  msg.authorName === profile.username;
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
                        <span className="text-[11px] font-semibold text-cg-secondary">
                          {msg.authorName}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-cg-on-surface-variant">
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
          {/* Quick Coordinate Chips */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5"
            role="group"
            aria-label="Respuestas rápidas"
          >
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleQuickReply(chip)}
                className="shrink-0 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface px-3 py-1.5 text-[12px] font-semibold hover:bg-cg-surface-container transition-colors cursor-pointer whitespace-nowrap"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Composer Form */}
          <form onSubmit={(e) => void handleSend(e)} className="flex items-center gap-2">
            <label htmlFor="chat-input" className="sr-only">
              Escribe un mensaje al partido
            </label>
            <input
              id="chat-input"
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={400}
              placeholder="Escribe para coordinar..."
              className="flex-1 rounded-full bg-cg-surface-low border border-cg-outline-variant px-4 py-2.5 text-[14px] text-cg-on-surface placeholder:text-cg-on-surface-variant focus:outline-none focus:border-cg-secondary"
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Enviar mensaje"
              className="w-10 h-10 rounded-full bg-cg-primary text-cg-on-primary flex items-center justify-center shrink-0 hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer"
            >
              <Icon name="send" size={18} />
            </button>
          </form>
        </footer>
      </div>
    </AppShell>
  );
}
