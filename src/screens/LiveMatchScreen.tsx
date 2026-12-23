import React, { useEffect, useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, RivalryWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import type { MatchParticipant, Modality, Position } from '../types';

const POSITION_ABBR: Record<Position, string> = {
  Arquero: 'ARQ',
  Defensa: 'DEF',
  Mediocampista: 'MED',
  Delantero: 'DEL',
};

const MODALITY_FORMAT: Record<Modality, string> = {
  baby: '5 vs 5',
  f7: '7 vs 7',
  f11: '11 vs 11',
};

function shortHandle(username: string): string {
  const clean = username.replace(/^@/, '').trim();
  const first = clean.split(/[\s._-]/)[0] || clean;
  const compact = first.length > 7 ? first.slice(0, 7) : first;
  return `@${compact}`;
}

function formatClock(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function groupByPosition(players: MatchParticipant[]) {
  return {
    Arquero: players.filter((p) => p.position === 'Arquero'),
    Defensa: players.filter((p) => p.position === 'Defensa'),
    Mediocampista: players.filter((p) => p.position === 'Mediocampista'),
    Delantero: players.filter((p) => p.position === 'Delantero'),
  };
}

function lineGridClass(count: number): string {
  if (count <= 1) return 'flex justify-center';
  if (count === 2) return 'grid grid-cols-2 gap-3 px-8 justify-items-center';
  if (count === 3) return 'grid grid-cols-3 gap-2 justify-items-center';
  return 'grid grid-cols-4 gap-1.5 justify-items-center';
}

interface PitchNodeProps {
  player: MatchParticipant;
  side: 'home' | 'away';
  isCaptain: boolean;
  isSelected: boolean;
  onSelect: () => void;
}

function PitchPlayerNode({ player, side, isCaptain, isSelected, onSelect }: PitchNodeProps) {
  const isAway = side === 'away';
  return (
    <button
      type="button"
      onClick={onSelect}
      className="flex flex-col items-center gap-0.5 group cursor-pointer focus:outline-none"
    >
      <span className="relative inline-flex">
        <span
          className={`w-9 h-9 rounded-full font-mono text-[12px] font-bold flex items-center justify-center shadow-sm transition-transform group-hover:scale-105 ${
            isAway
              ? 'bg-cg-hero-accent text-[#131F18]'
              : 'bg-cg-hero-track text-white'
          } ${
            isCaptain || isSelected
              ? 'border-2 border-cg-hero-accent ring-2 ring-cg-hero-accent/55'
              : isAway
                ? 'border-2 border-white/90'
                : 'border-2 border-cg-hero-accent/55'
          }`}
        >
          {player.initials}
        </span>
        {isCaptain && (
          <span
            aria-label="Capitán"
            className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-cg-hero-accent text-[#131F18] border border-cg-hero-bg font-mono text-[9px] font-bold flex items-center justify-center"
          >
            C
          </span>
        )}
      </span>
      <span
        className={`rounded-full bg-cg-hero-bg/90 px-1.5 py-0.5 font-mono text-[10px] leading-none whitespace-nowrap ${
          isCaptain || isSelected ? 'text-cg-hero-accent' : 'text-white'
        }`}
      >
        {shortHandle(player.username)} · {POSITION_ABBR[player.position]}
      </span>
    </button>
  );
}

export function LiveMatchScreen() {
  const {
    matches,
    selectedMatchId,
    participantsByMatch,
    attendanceByMatch,
    startedMatches,
    toggleLiveTimerPause,
    updateLiveScore,
    navigate,
    goBack,
    profile,
    user,
    isAdmin,
  } = useApp();

  const match = matches.find((m) => m.id === selectedMatchId) || matches[0];
  const [selectedUid, setSelectedUid] = useState<string | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const timerEntry = match ? startedMatches[match.id] : undefined;
  const isPaused = Boolean(
    timerEntry &&
      typeof timerEntry.pausedRemainingSec === 'number' &&
      timerEntry.pausedRemainingSec !== null,
  );
  const durationMin = timerEntry?.durationMin ?? 60;

  useEffect(() => {
    if (!timerEntry || isPaused) return;
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [timerEntry, isPaused]);

  const remainingSec = useMemo(() => {
    if (!timerEntry) return durationMin * 60;
    if (
      typeof timerEntry.pausedRemainingSec === 'number' &&
      timerEntry.pausedRemainingSec !== null
    ) {
      return Math.max(0, timerEntry.pausedRemainingSec);
    }
    const elapsed = Math.floor((nowMs - timerEntry.startedAt) / 1000);
    return Math.max(0, timerEntry.durationMin * 60 - elapsed);
  }, [timerEntry, durationMin, nowMs]);

  const participants = useMemo(() => {
    if (!match) return [];
    return participantsByMatch[match.id] || [];
  }, [participantsByMatch, match]);

  const onPitchHome = useMemo(() => {
    if (!match) return [];
    return participants.filter(
      (p) =>
        p.teamSide === 'home' &&
        p.status !== 'pending' &&
        attendanceByMatch[`${match.id}:${p.uid}`] !== 'absent',
    );
  }, [participants, attendanceByMatch, match]);

  const onPitchAway = useMemo(() => {
    if (!match) return [];
    return participants.filter(
      (p) =>
        p.teamSide === 'away' &&
        p.status !== 'pending' &&
        attendanceByMatch[`${match.id}:${p.uid}`] !== 'absent',
    );
  }, [participants, attendanceByMatch, match]);

  if (!match) {
    return (
      <AppShell activeTab="home" showNav={false}>
        <div className="px-5 pt-6 text-center">
          <div className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-8 space-y-3">
            <Icon name="sports_soccer" size={36} className="text-cg-outline mx-auto" />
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

  const currentUid = user?.uid || profile.uid;
  const isOrganizer = match.organizerUid === currentUid || isAdmin;
  const homeScore = match.homeScore ?? 0;
  const awayScore = match.awayScore ?? 0;
  const awayLabel = match.awayTeamName || 'Rival';
  const awayAcronym = match.awayTeamAcronym || 'RIV';

  const awayLines = groupByPosition(onPitchAway);
  const homeLines = groupByPosition(onPitchHome);

  const allPitchPlayers = [...onPitchHome, ...onPitchAway];
  const activePlayer =
    allPitchPlayers.find((p) => p.uid === selectedUid) ||
    allPitchPlayers.find((p) => p.uid === match.organizerUid) ||
    allPitchPlayers[0] ||
    null;

  const isCaptainOfMatch = (p: MatchParticipant) =>
    p.uid === match.organizerUid || p.username === match.organizerName;

  const activePlayerSummary = activePlayer
    ? `${activePlayer.username}${isCaptainOfMatch(activePlayer) ? ' · Capitán' : ''} · ${activePlayer.position} · ${
        activePlayer.teamSide === 'home' ? match.homeTeamName : awayLabel
      }`
    : 'Toca un jugador en la cancha para ver su posición';

  const adjustScore = (side: 'home' | 'away', delta: number) => {
    if (!isOrganizer) return;
    const nextHome = side === 'home' ? Math.max(0, Math.min(99, homeScore + delta)) : homeScore;
    const nextAway = side === 'away' ? Math.max(0, Math.min(99, awayScore + delta)) : awayScore;
    void updateLiveScore(match.id, nextHome, nextAway);
  };

  const renderLine = (players: MatchParticipant[], side: 'home' | 'away') => {
    if (players.length === 0) return null;
    return (
      <div className={lineGridClass(players.length)}>
        {players.map((p) => (
          <PitchPlayerNode
            key={`${p.uid}-${side}`}
            player={p}
            side={side}
            isCaptain={isCaptainOfMatch(p)}
            isSelected={activePlayer?.uid === p.uid}
            onSelect={() => setSelectedUid(p.uid)}
          />
        ))}
      </div>
    );
  };

  return (
    <AppShell activeTab="home" showNav={false}>
      <div className="min-h-screen flex flex-col pb-24">
        {/* Contextual Live Match Header */}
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
                {MODALITY_LABELS[match.modality]} · En juego
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                Durante el partido
              </h1>
            </div>
          </div>

          <span
            role="status"
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-[11px] font-semibold tabular-nums shrink-0 whitespace-nowrap ${
              isPaused
                ? 'bg-cg-surface-container text-cg-on-surface-variant'
                : 'bg-cg-secondary-container text-cg-on-secondary-container'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isPaused ? 'bg-cg-on-surface-variant' : 'bg-cg-secondary animate-pulse'
              }`}
              aria-hidden="true"
            />
            <span>{isPaused ? 'EN PAUSA' : 'EN VIVO'}</span>
          </span>
        </header>

        <main className="px-5 pt-2 flex flex-col gap-6">
          {/* 1. Hero Card: Countdown Timer, Live Scoreboard & Captain Controls */}
          <section aria-label="Marcador y tiempo del partido">
            <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
              <RivalryWatermark />

              {/* Countdown Timer */}
              <div className="relative z-10 flex items-center justify-between gap-3 rounded-[14px] bg-cg-hero-track border border-white/15 px-3.5 py-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon name="timer" size={20} className="text-cg-hero-accent shrink-0" />
                  <div className="flex flex-col leading-tight">
                    <span className="text-[11px] font-semibold text-white/70">
                      Arriendo · {durationMin} min
                    </span>
                    <span className="font-mono text-[22px] font-bold tabular-nums text-cg-hero-accent">
                      {formatClock(remainingSec)}
                    </span>
                  </div>
                </div>
                {isOrganizer && timerEntry && (
                  <button
                    type="button"
                    onClick={() => toggleLiveTimerPause(match.id)}
                    className="inline-flex items-center gap-1 rounded-full bg-white/10 border border-cg-hero-accent/30 px-3 py-1.5 text-[12px] font-semibold text-cg-hero-accent hover:opacity-90 transition-opacity cursor-pointer shrink-0"
                  >
                    <Icon name={isPaused ? 'play_arrow' : 'pause'} size={16} />
                    <span>{isPaused ? 'Reanudar' : 'Pausar'}</span>
                  </button>
                )}
              </div>

              {/* Teams & Live Score */}
              <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
                <div className="flex flex-col items-center gap-1 text-center min-w-0">
                  <div className="w-12 h-12 rounded-full bg-cg-hero-track border border-cg-hero-accent/30 text-cg-hero-accent flex items-center justify-center shrink-0">
                    <span className="font-mono text-[14px] font-semibold">
                      {match.homeTeamAcronym}
                    </span>
                  </div>
                  <span className="text-[13px] font-semibold text-white truncate max-w-full">
                    {match.homeTeamName}
                  </span>
                  {match.homeTeamLeague && (
                    <span className="font-mono text-[11px] text-white/70 truncate">
                      {match.homeTeamLeague}
                    </span>
                  )}
                </div>

                <div className="flex flex-col items-center gap-1">
                  <div className="inline-flex items-center gap-2 rounded-[14px] bg-cg-hero-track border border-white/15 px-3.5 py-2">
                    <span className="font-mono text-[28px] leading-none font-bold tabular-nums text-white">
                      {homeScore}
                    </span>
                    <span className="font-mono text-[20px] leading-none text-cg-hero-accent">
                      -
                    </span>
                    <span className="font-mono text-[28px] leading-none font-bold tabular-nums text-white">
                      {awayScore}
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-white/70 truncate max-w-[110px]">
                    {match.title}
                  </span>
                </div>

                <div className="flex flex-col items-center gap-1 text-center min-w-0">
                  <div className="w-12 h-12 rounded-full bg-cg-hero-accent text-[#131F18] flex items-center justify-center shrink-0">
                    <span className="font-mono text-[14px] font-bold">{awayAcronym}</span>
                  </div>
                  <span className="text-[13px] font-semibold text-white truncate max-w-full">
                    {awayLabel}
                  </span>
                  {match.awayTeamLeague && (
                    <span className="font-mono text-[11px] text-white/70 truncate">
                      {match.awayTeamLeague}
                    </span>
                  )}
                </div>
              </div>

              {/* Captain-Only Score Controls */}
              <div className="relative z-10 flex flex-col gap-2.5 border-t border-white/15 pt-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-cg-hero-accent">
                    <Icon name="shield_person" size={15} filled />
                    <span>
                      {isOrganizer ? 'Marcador · Solo capitán' : 'Marcador administrado por capitán'}
                    </span>
                  </span>
                  <span className="font-mono text-[11px] text-white/75 truncate">
                    {match.organizerName}
                  </span>
                </div>

                {isOrganizer && (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center justify-between gap-1 rounded-full bg-cg-hero-track border border-white/15 p-1">
                      <button
                        type="button"
                        onClick={() => adjustScore('home', -1)}
                        disabled={homeScore <= 0}
                        aria-label={`Restar gol a ${match.homeTeamName}`}
                        className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Icon name="remove" size={18} />
                      </button>
                      <span className="font-mono text-[12px] font-semibold text-white truncate">
                        {match.homeTeamAcronym}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustScore('home', 1)}
                        aria-label={`Sumar gol a ${match.homeTeamName}`}
                        className="w-8 h-8 rounded-full bg-cg-hero-accent text-[#131F18] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        <Icon name="add" size={18} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-1 rounded-full bg-cg-hero-track border border-white/15 p-1">
                      <button
                        type="button"
                        onClick={() => adjustScore('away', -1)}
                        disabled={awayScore <= 0}
                        aria-label={`Restar gol a ${awayLabel}`}
                        className="w-8 h-8 rounded-full bg-white/15 text-white flex items-center justify-center hover:bg-white/25 transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Icon name="remove" size={18} />
                      </button>
                      <span className="font-mono text-[12px] font-semibold text-white truncate">
                        {awayAcronym}
                      </span>
                      <button
                        type="button"
                        onClick={() => adjustScore('away', 1)}
                        aria-label={`Sumar gol a ${awayLabel}`}
                        className="w-8 h-8 rounded-full bg-cg-hero-accent text-[#131F18] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
                      >
                        <Icon name="add" size={18} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </article>
          </section>

          {/* 2. Interactive Tactical Football Pitch */}
          <section aria-labelledby="pitch-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="pitch-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
              >
                Formación en cancha
              </h2>
              <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
                {MODALITY_FORMAT[match.modality]}
              </span>
            </div>

            <article className="rounded-[20px] bg-cg-surface-lowest border border-cg-outline-variant p-3.5 flex flex-col gap-3">
              {/* Top/Bottom Legend */}
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-cg-on-surface truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-cg-hero-accent border border-cg-hero-bg/40 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">{awayLabel} (Arriba)</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-cg-on-surface truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full bg-cg-hero-bg border border-cg-hero-accent/40 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="truncate">{match.homeTeamName} (Abajo)</span>
                </span>
              </div>

              {/* Tactical Pitch */}
              <div className="relative rounded-[16px] bg-cg-hero-bg overflow-hidden border border-white/10 py-5 px-2.5 flex flex-col justify-between gap-4 min-h-[470px]">
                {/* Pitch Markings SVG */}
                <svg
                  viewBox="0 0 320 490"
                  className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-25"
                  preserveAspectRatio="none"
                  fill="none"
                  aria-hidden="true"
                >
                  <rect
                    x="10"
                    y="10"
                    width="300"
                    height="470"
                    rx="8"
                    stroke="#D6FC52"
                    strokeWidth="1.5"
                  />
                  <line x1="10" y1="245" x2="310" y2="245" stroke="#D6FC52" strokeWidth="1.5" />
                  <circle cx="160" cy="245" r="38" stroke="#D6FC52" strokeWidth="1.5" />
                  <circle cx="160" cy="245" r="3" fill="#D6FC52" />
                  <rect x="82" y="10" width="156" height="62" stroke="#D6FC52" strokeWidth="1.5" />
                  <rect x="122" y="10" width="76" height="24" stroke="#D6FC52" strokeWidth="1.5" />
                  <path d="M126 72 A38 24 0 0 0 194 72" stroke="#D6FC52" strokeWidth="1.5" />
                  <rect
                    x="82"
                    y="418"
                    width="156"
                    height="62"
                    stroke="#D6FC52"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="122"
                    y="456"
                    width="76"
                    height="24"
                    stroke="#D6FC52"
                    strokeWidth="1.5"
                  />
                  <path d="M126 418 A38 24 0 0 1 194 418" stroke="#D6FC52" strokeWidth="1.5" />
                </svg>

                {/* TOP HALF: Away Team */}
                <div className="relative z-10 flex flex-col justify-center gap-3.5 min-h-[195px]">
                  {onPitchAway.length === 0 ? (
                    <div className="flex items-center justify-center py-8">
                      <span className="rounded-full bg-cg-hero-track/90 border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white/75">
                        {awayLabel} · Sin jugadores confirmados
                      </span>
                    </div>
                  ) : (
                    <>
                      {renderLine(awayLines.Arquero, 'away')}
                      {renderLine(awayLines.Defensa, 'away')}
                      {renderLine(awayLines.Mediocampista, 'away')}
                      {renderLine(awayLines.Delantero, 'away')}
                    </>
                  )}
                </div>

                {/* BOTTOM HALF: Home Team */}
                <div className="relative z-10 flex flex-col justify-center gap-3.5 min-h-[195px]">
                  {onPitchHome.length === 0 ? (
                    <div className="flex items-center justify-center py-8">
                      <span className="rounded-full bg-cg-hero-track/90 border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white/75">
                        {match.homeTeamName} · Sin jugadores confirmados
                      </span>
                    </div>
                  ) : (
                    <>
                      {renderLine(homeLines.Delantero, 'home')}
                      {renderLine(homeLines.Mediocampista, 'home')}
                      {renderLine(homeLines.Defensa, 'home')}
                      {renderLine(homeLines.Arquero, 'home')}
                    </>
                  )}
                </div>
              </div>

              {/* Selected Player Detail Bar */}
              <div className="rounded-[12px] bg-cg-surface-low px-3.5 py-2.5 flex items-center justify-between gap-2">
                <span className="text-[12px] font-semibold text-cg-on-surface truncate">
                  {activePlayerSummary}
                </span>
                <Icon name="touch_app" size={16} className="text-cg-secondary shrink-0" />
              </div>
            </article>
          </section>
        </main>

        {/* Sticky Bottom Action Footer */}
        <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-cg-surface-lowest/95 backdrop-blur-sm border-t border-cg-outline-variant px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:border-x sm:border-x-cg-outline-variant/60">
          <button
            type="button"
            onClick={() => navigate('post-match', { matchId: match.id })}
            className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3 px-4 text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Icon name="flag" size={18} />
            <span>{isOrganizer ? 'Finalizar partido' : 'Calificar post-partido'}</span>
          </button>
        </footer>
      </div>
    </AppShell>
  );
}
