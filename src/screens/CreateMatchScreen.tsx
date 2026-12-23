import React, { useRef, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { CustomTeamCrest, Icon, RivalryWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import { Modality } from '../types';

const MODALITY_SPOTS: Record<Modality, number> = {
  baby: 10,
  f7: 14,
  f11: 22,
};

export function CreateMatchScreen() {
  const { myTeam, profile, createMatch, navigate, goBack, showToast } = useApp();
  const rivalInputRef = useRef<HTMLInputElement | null>(null);

  const [matchType, setMatchType] = useState<'ranked' | 'casual'>('ranked');
  const [modality, setModality] = useState<Modality>('f7');
  const [kind, setKind] = useState<'falta-uno' | 'busca-rival'>('falta-uno');
  const [title, setTitle] = useState('Cancha Estadio CAP');
  const [location, setLocation] = useState('Cancha Estadio CAP · Talcahuano');
  const [city, setCity] = useState(profile.city || 'Talcahuano');
  const [dateLabel, setDateLabel] = useState('Vie, 20 dic');
  const [timeLabel, setTimeLabel] = useState('20:30');
  const [feeClp, setFeeClp] = useState(4500);
  const [openSpots, setOpenSpots] = useState(3);
  const [openToNearby, setOpenToNearby] = useState(true);
  const [awayTeamName, setAwayTeamName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const totalSpots = MODALITY_SPOTS[modality];
  const clampedOpen = Math.min(openSpots, totalSpots - 1);
  const awayAcronym = awayTeamName.trim()
    ? awayTeamName.trim().replace(/\s+/g, '').slice(0, 3).toUpperCase()
    : '???';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      showToast('Completa el nombre del complejo y la ubicación.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      const created = await createMatch({
        title: title.trim(),
        location: location.trim(),
        city: city.trim() || profile.city || 'Talcahuano',
        dateLabel: dateLabel.trim() || 'Por definir',
        timeLabel: timeLabel.trim() || '20:00',
        modality,
        kind,
        matchType,
        feeClp,
        totalSpots,
        openSpots: clampedOpen,
        openToNearby,
        awayTeamName: awayTeamName.trim() || undefined,
        awayTeamAcronym: awayTeamName.trim() ? awayAcronym : undefined,
      });
      if (created) {
        navigate('match-detail', { matchId: created.id });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const focusRivalInput = () => {
    rivalInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    window.setTimeout(() => rivalInputRef.current?.focus(), 220);
  };

  return (
    <AppShell activeTab="home" showNav={false}>
      <div className="min-h-screen flex flex-col pb-24">
        {/* Contextual Task Flow Header */}
        <header className="px-5 pt-5 pb-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Volver"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <h1 className="font-headline text-[24px] leading-[30px] font-bold tracking-[-0.3px] text-cg-on-surface truncate">
              Crear partido
            </h1>
          </div>

          <span className="inline-flex items-center rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 text-[12px] font-semibold shrink-0 whitespace-nowrap">
            Paso rápido
          </span>
        </header>

        <form
          id="create-match-form"
          onSubmit={(e) => void handleSubmit(e)}
          className="px-5 pt-2 flex flex-col gap-6"
        >
          {/* 1. Equipos VS Hero */}
          <section aria-labelledby="teams-heading" className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-3">
              <h2
                id="teams-heading"
                className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
              >
                Equipos
              </h2>
              <button
                type="button"
                onClick={focusRivalInput}
                className="text-[12px] font-semibold text-cg-secondary hover:underline cursor-pointer"
              >
                {awayTeamName.trim() ? 'Cambiar rival' : 'Agregar rival'}
              </button>
            </div>

            <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4">
              <RivalryWatermark />

              <div className="relative z-10 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                {/* Local Team */}
                <div className="flex flex-col items-center text-center gap-2 min-w-0">
                  <CustomTeamCrest
                    acronym={myTeam.acronym}
                    color={myTeam.color}
                    size="md"
                  />
                  <div className="flex flex-col gap-0.5 min-w-0 max-w-full">
                    <span className="text-[13px] font-semibold text-white truncate">
                      {myTeam.name}
                    </span>
                    <span className="font-mono text-[11px] text-white/70 truncate">
                      Local · {myTeam.league}
                    </span>
                  </div>
                </div>

                {/* VS Divider */}
                <div className="flex flex-col items-center">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/12 border border-cg-hero-accent/30 font-mono text-[12px] font-semibold text-cg-hero-accent">
                    VS
                  </span>
                </div>

                {/* Visitor Team */}
                <div className="flex flex-col items-center text-center gap-2 min-w-0">
                  <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                    <svg viewBox="0 0 64 64" className="w-16 h-16 text-cg-hero-accent" aria-hidden="true">
                      <path
                        d="M32 4L10 12v18c0 14.4 9.4 27.6 22 31.6C44.6 57.6 54 44.4 54 30V12L32 4z"
                        fill="currentColor"
                      />
                      <path
                        d="M32 10L16 16v14c0 11 7.1 21.1 16 24.4 8.9-3.3 16-13.4 16-24.4V16L32 10z"
                        fill="none"
                        stroke="#132A1E"
                        strokeWidth="2"
                        strokeOpacity="0.25"
                      />
                    </svg>
                    <span className="absolute font-mono text-[14px] font-bold text-[#131F18] tracking-wider">
                      {awayTeamName.trim() ? awayAcronym : '?'}
                    </span>
                  </div>
                  <div className="flex flex-col gap-0.5 min-w-0 max-w-full">
                    <span className="text-[13px] font-semibold text-white truncate">
                      {awayTeamName.trim() || 'Esperando rival'}
                    </span>
                    <span className="font-mono text-[11px] text-white/70 truncate">
                      {awayTeamName.trim() ? 'Visita' : 'Cupo abierto'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Match Type Toggle inside Hero */}
              <div
                className="relative z-10 pt-3 border-t border-white/15 grid grid-cols-2 gap-2"
                role="group"
                aria-label="Tipo de partido"
              >
                <button
                  type="button"
                  aria-pressed={matchType === 'ranked'}
                  onClick={() => setMatchType('ranked')}
                  className={`rounded-full py-2 px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
                    matchType === 'ranked'
                      ? 'bg-cg-hero-accent text-[#131F18]'
                      : 'bg-white/10 border border-white/15 text-white/80 hover:text-white'
                  }`}
                >
                  Clasificatorio
                </button>
                <button
                  type="button"
                  aria-pressed={matchType === 'casual'}
                  onClick={() => setMatchType('casual')}
                  className={`rounded-full py-2 px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
                    matchType === 'casual'
                      ? 'bg-cg-hero-accent text-[#131F18]'
                      : 'bg-white/10 border border-white/15 text-white/80 hover:text-white'
                  }`}
                >
                  Amistoso
                </button>
              </div>
            </article>
          </section>

          {/* 2. Detalles (Modalidad, Publicar como, Cuota) */}
          <section aria-labelledby="details-heading" className="flex flex-col gap-3">
            <h2
              id="details-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Detalles
            </h2>

            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Modalidad
                </span>
                <div className="grid grid-cols-3 gap-2" role="group" aria-label="Modalidad del partido">
                  {(['baby', 'f7', 'f11'] as Modality[]).map((mod) => {
                    const active = modality === mod;
                    return (
                      <button
                        key={mod}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setModality(mod);
                          setOpenSpots((prev) => Math.min(prev, MODALITY_SPOTS[mod] - 1));
                        }}
                        className={`rounded-full py-2 px-2 text-[12px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-cg-primary text-cg-on-primary'
                            : 'bg-cg-surface-lowest text-cg-on-surface border border-cg-outline-variant hover:bg-cg-surface-low'
                        }`}
                      >
                        {MODALITY_LABELS[mod]}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-3 border-t border-cg-surface-low">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Publicar como
                </span>
                <div className="grid grid-cols-2 gap-2" role="group" aria-label="Tipo de convocatoria">
                  {(
                    [
                      { id: 'falta-uno', label: 'Falta uno' },
                      { id: 'busca-rival', label: 'Busca rival' },
                    ] as const
                  ).map((item) => {
                    const active = kind === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setKind(item.id)}
                        className={`rounded-full py-2 px-3 text-[12px] font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                            : 'bg-cg-surface-low text-cg-on-surface-variant hover:text-cg-on-surface'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-1.5 pt-3 border-t border-cg-surface-low">
                <label
                  htmlFor="fee-input"
                  className="text-[12px] font-semibold text-cg-on-surface-variant"
                >
                  Cuota por jugador (CLP)
                </label>
                <div className="flex items-center justify-between gap-3 rounded-[10px] bg-cg-surface-low border border-cg-outline-variant px-3.5 py-2.5">
                  <span className="font-mono text-[14px] font-semibold text-cg-on-surface-variant">
                    $
                  </span>
                  <input
                    id="fee-input"
                    type="number"
                    min={0}
                    max={100000}
                    step={500}
                    value={feeClp}
                    onChange={(e) => setFeeClp(Number(e.target.value) || 0)}
                    className="w-full bg-transparent border-0 p-0 font-mono text-[14px] font-semibold tabular-nums text-cg-on-surface focus:outline-none focus:ring-0"
                  />
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant shrink-0">
                    p/p
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-1.5 pt-3 border-t border-cg-surface-low">
                <label
                  htmlFor="rival-input"
                  className="text-[12px] font-semibold text-cg-on-surface-variant"
                >
                  Equipo rival (opcional)
                </label>
                <div className="flex items-center gap-2 rounded-[10px] bg-cg-surface-low border border-cg-outline-variant px-3.5 py-2.5">
                  <Icon name="shield" size={18} className="text-cg-secondary shrink-0" />
                  <input
                    ref={rivalInputRef}
                    id="rival-input"
                    type="text"
                    value={awayTeamName}
                    onChange={(e) => setAwayTeamName(e.target.value)}
                    placeholder="Dejar vacío para abierto"
                    className="w-full bg-transparent border-0 p-0 text-[14px] text-cg-on-surface placeholder:text-cg-on-surface-variant/70 focus:outline-none focus:ring-0"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 3. Fecha y lugar */}
          <section aria-labelledby="schedule-heading" className="flex flex-col gap-3">
            <h2
              id="schedule-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Fecha y lugar
            </h2>

            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="date-input"
                    className="text-[12px] font-semibold text-cg-on-surface-variant"
                  >
                    Fecha
                  </label>
                  <div className="flex items-center gap-2 rounded-[10px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5">
                    <Icon name="calendar_today" size={17} className="text-cg-secondary shrink-0" />
                    <input
                      id="date-input"
                      type="text"
                      value={dateLabel}
                      onChange={(e) => setDateLabel(e.target.value)}
                      className="w-full bg-transparent border-0 p-0 text-[14px] text-cg-on-surface focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="time-input"
                    className="text-[12px] font-semibold text-cg-on-surface-variant"
                  >
                    Hora
                  </label>
                  <div className="flex items-center gap-2 rounded-[10px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5">
                    <Icon name="schedule" size={17} className="text-cg-secondary shrink-0" />
                    <input
                      id="time-input"
                      type="text"
                      value={timeLabel}
                      onChange={(e) => setTimeLabel(e.target.value)}
                      className="w-full bg-transparent border-0 p-0 font-mono text-[14px] font-semibold tabular-nums text-cg-on-surface focus:outline-none focus:ring-0"
                    />
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-1 pt-3 border-t border-cg-surface-low">
                <label
                  htmlFor="title-input"
                  className="text-[12px] font-semibold text-cg-on-surface-variant"
                >
                  Nombre del complejo
                </label>
                <div className="flex items-center gap-2 rounded-[10px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5">
                  <Icon name="stadium" size={18} className="text-cg-secondary shrink-0" />
                  <input
                    id="title-input"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ej. Cancha Estadio CAP"
                    className="w-full bg-transparent border-0 p-0 text-[14px] text-cg-on-surface focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="location-input"
                  className="text-[12px] font-semibold text-cg-on-surface-variant"
                >
                  Ubicación
                </label>
                <div className="flex items-center gap-2 rounded-[10px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5">
                  <Icon name="location_on" size={18} className="text-cg-secondary shrink-0" />
                  <input
                    id="location-input"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Dirección o número de cancha"
                    className="w-full bg-transparent border-0 p-0 text-[14px] text-cg-on-surface focus:outline-none focus:ring-0"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="city-input"
                  className="text-[12px] font-semibold text-cg-on-surface-variant"
                >
                  Comuna
                </label>
                <div className="flex items-center gap-2 rounded-[10px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5">
                  <Icon name="explore" size={18} className="text-cg-secondary shrink-0" />
                  <input
                    id="city-input"
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Talcahuano"
                    className="w-full bg-transparent border-0 p-0 text-[14px] text-cg-on-surface focus:outline-none focus:ring-0"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* 4. Cupos disponibles */}
          <section aria-labelledby="spots-heading" className="flex flex-col gap-3">
            <h2
              id="spots-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Cupos disponibles
            </h2>

            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[15px] font-semibold text-cg-on-surface">
                    Jugadores por confirmar
                  </span>
                  <span className="text-[13px] text-cg-on-surface-variant">
                    De <span className="font-mono tabular-nums">{totalSpots}</span> cupos totales
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setOpenSpots((n) => Math.max(1, n - 1))}
                    aria-label="Reducir cupos disponibles"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-container cursor-pointer"
                  >
                    <Icon name="remove" size={18} />
                  </button>
                  <span className="font-mono text-[20px] font-semibold tabular-nums text-cg-on-surface min-w-6 text-center">
                    {clampedOpen}
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenSpots((n) => Math.min(totalSpots - 1, n + 1))}
                    aria-label="Aumentar cupos disponibles"
                    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-container cursor-pointer"
                  >
                    <Icon name="add" size={18} />
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-cg-surface-low flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[14px] font-semibold text-cg-on-surface">
                    Abrir a «Falta uno»
                  </span>
                  <span className="text-[12px] text-cg-on-surface-variant">
                    Visible para jugadores verificados de {city || profile.city}
                  </span>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={openToNearby}
                  aria-label="Abrir partido a jugadores cercanos"
                  onClick={() => setOpenToNearby((v) => !v)}
                  className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full p-1 transition-colors items-center ${
                    openToNearby ? 'bg-cg-secondary justify-end' : 'bg-cg-surface-container justify-start'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-full shadow-sm block transition-colors ${
                      openToNearby ? 'bg-cg-on-secondary' : 'bg-white'
                    }`}
                  />
                </button>
              </div>
            </div>
          </section>
        </form>

        {/* Sticky Primary Action Footer */}
        <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 z-30 w-full max-w-[430px] bg-cg-surface-lowest/95 backdrop-blur-sm border-t border-cg-outline-variant px-5 py-3.5 pb-[max(0.875rem,env(safe-area-inset-bottom))] sm:border-x sm:border-x-cg-outline-variant/60">
          <button
            type="submit"
            form="create-match-form"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-cg-primary text-cg-on-primary px-5 py-3 text-[14px] font-semibold hover:opacity-90 disabled:opacity-60 transition-opacity cursor-pointer"
          >
            <Icon name="publish" size={18} />
            <span>{submitting ? 'Publicando...' : 'Publicar partido'}</span>
          </button>
        </footer>
      </div>
    </AppShell>
  );
}
