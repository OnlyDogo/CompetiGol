import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CREST_SHAPE_PATHS,
  CrestShapeId,
  CustomTeamCrest,
  encodeTeamColor,
  Icon,
  parseTeamColor,
} from '../ui/Icons';
import {
  Match,
  MatchStatus,
  Modality,
  PublicProfile,
  Team,
  Tournament,
  TournamentStatus,
} from '../../types';

const FILL_SWATCHES = ['#1E3A2B', '#111827', '#991B1B', '#1E40AF'];
const STROKE_SWATCHES = ['#D6FC52', '#FFFFFF', '#F59E0B', '#38BDF8'];
const SHAPE_KEYS: CrestShapeId[] = ['classic', 'hexagon', 'crown', 'circle'];

const LEAGUE_OPTIONS = [
  'Sin liga',
  'Novato',
  'Bronce',
  'Plata',
  'Oro',
  'Oro I',
  'Oro II',
  'Platino',
  'Diamante',
  'Champion',
];

function ModalShell({
  title,
  subtitle,
  icon,
  onClose,
  children,
}: {
  title: string;
  subtitle?: string;
  icon: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return createPortal(
    <div className="fixed inset-0 z-[95] flex items-end sm:items-center justify-center">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="cg-toast-enter relative z-10 w-full max-w-[430px] max-h-[88vh] flex flex-col rounded-t-[28px] sm:rounded-[28px] bg-cg-surface-lowest border border-cg-outline-variant shadow-2xl overflow-hidden"
      >
        <div className="px-5 pt-4 pb-3 border-b border-cg-outline-variant flex items-center justify-between gap-3 shrink-0 bg-cg-surface-lowest">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-full bg-cg-secondary-container text-cg-on-secondary-container flex items-center justify-center shrink-0">
              <Icon name={icon} size={18} filled />
            </div>
            <div className="min-w-0">
              <h2 className="font-headline text-[17px] leading-[22px] font-bold text-cg-on-surface truncate">
                {title}
              </h2>
              {subtitle && (
                <p className="text-[11px] font-medium text-cg-on-surface-variant truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="w-8 h-8 rounded-full bg-cg-surface-low border border-cg-outline-variant flex items-center justify-center text-cg-on-surface-variant hover:text-cg-on-surface shrink-0 cursor-pointer"
          >
            <Icon name="close" size={18} />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

const inputCls =
  'w-full rounded-[12px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5 text-[13px] text-cg-on-surface focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary';
const labelCls = 'text-[11px] font-semibold text-cg-on-surface-variant block mb-1';

export function AdminConfirmModal({
  title,
  message,
  confirmLabel = 'Sí, eliminar',
  busy = false,
  onCancel,
  onConfirm,
}: {
  title: string;
  message: React.ReactNode;
  confirmLabel?: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => Promise<void> | void;
}) {
  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center px-5">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
        onClick={() => {
          if (!busy) onCancel();
        }}
        aria-hidden="true"
      />
      <div
        role="alertdialog"
        aria-modal="true"
        aria-label={title}
        className="cg-toast-enter relative z-10 w-full max-w-[360px] rounded-[24px] bg-cg-surface-lowest border border-cg-outline-variant p-5 shadow-2xl flex flex-col gap-4"
      >
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-full bg-cg-error-container text-cg-on-error-container flex items-center justify-center shrink-0">
            <Icon name="warning" size={20} filled />
          </div>
          <div className="flex flex-col gap-1 min-w-0">
            <h2 className="font-headline text-[18px] leading-[24px] font-bold text-cg-on-surface">
              {title}
            </h2>
            <p className="text-[13px] leading-[19px] text-cg-on-surface-variant">{message}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={onCancel}
            className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-2.5 px-4 text-[13px] font-semibold hover:bg-cg-surface-container disabled:opacity-60 cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void onConfirm()}
            className="rounded-full bg-cg-error text-cg-on-error py-2.5 px-4 text-[13px] font-semibold hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {busy ? 'Procesando...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function AdminMatchModal({
  match,
  onClose,
  onSave,
  onDeleteRequest,
}: {
  match: Match;
  onClose: () => void;
  onSave: (updates: Partial<Match>) => Promise<void>;
  onDeleteRequest?: () => void;
}) {
  const [title, setTitle] = useState(match.title);
  const [location, setLocation] = useState(match.location);
  const [city, setCity] = useState(match.city);
  const [dateLabel, setDateLabel] = useState(match.dateLabel);
  const [timeLabel, setTimeLabel] = useState(match.timeLabel);
  const [feeClp, setFeeClp] = useState(match.feeClp);
  const [filledSpots, setFilledSpots] = useState(match.filledSpots);
  const [totalSpots, setTotalSpots] = useState(match.totalSpots);
  const [status, setStatus] = useState<MatchStatus>(match.status);
  const [homeScore, setHomeScore] = useState(match.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(match.awayScore ?? 0);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || saving) return;
    setSaving(true);
    try {
      await onSave({
        title,
        location,
        city,
        dateLabel,
        timeLabel,
        feeClp,
        filledSpots,
        totalSpots,
        status,
        homeScore,
        awayScore,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title="Editar partido"
      subtitle={`${match.homeTeamAcronym} vs ${match.awayTeamAcronym || 'Rival'}`}
      icon="sports_soccer"
      onClose={onClose}
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <span className={labelCls}>Estado del partido</span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'open', label: 'Abierto' },
                { id: 'confirmed', label: 'Confirmado' },
                { id: 'completed', label: 'Finalizado' },
              ] as { id: MatchStatus; label: string }[]
            ).map((st) => {
              const active = status === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatus(st.id)}
                  className={`rounded-full py-2 px-2 text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-cg-primary text-cg-on-primary'
                      : 'bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface-variant'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Scoreboard Box */}
        <div className="rounded-[16px] bg-cg-hero-bg text-white border border-white/10 p-4">
          <span className="text-[10px] font-mono uppercase tracking-wider text-cg-hero-accent block text-center mb-2">
            Marcador oficial
          </span>
          <div className="grid grid-cols-3 items-center gap-2">
            <div className="flex flex-col items-center gap-1">
              <span className="text-[11px] font-semibold truncate max-w-full">
                {match.homeTeamAcronym}
              </span>
              <input
                type="number"
                min={0}
                max={99}
                value={homeScore}
                onChange={(e) => setHomeScore(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 rounded-xl bg-white/15 border border-white/20 px-2 py-1.5 text-center font-mono text-xl font-bold text-cg-hero-accent focus:outline-none focus:border-cg-hero-accent"
              />
            </div>
            <span className="text-center font-mono text-lg font-bold opacity-60">–</span>
            <div className="flex flex-col items-center gap-1">
              <span className="text-[11px] font-semibold truncate max-w-full">
                {match.awayTeamAcronym || 'RIV'}
              </span>
              <input
                type="number"
                min={0}
                max={99}
                value={awayScore}
                onChange={(e) => setAwayScore(Math.max(0, Number(e.target.value) || 0))}
                className="w-16 rounded-xl bg-white/15 border border-white/20 px-2 py-1.5 text-center font-mono text-xl font-bold text-cg-hero-accent focus:outline-none focus:border-cg-hero-accent"
              />
            </div>
          </div>
        </div>

        <div>
          <label className={labelCls}>Título / Sede</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className={inputCls} />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Dirección</label>
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Comuna</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Fecha</label>
            <input
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Hora</label>
            <input
              value={timeLabel}
              onChange={(e) => setTimeLabel(e.target.value)}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className={labelCls}>Cuota (CLP)</label>
            <input
              type="number"
              min={0}
              value={feeClp}
              onChange={(e) => setFeeClp(Number(e.target.value) || 0)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className={labelCls}>Inscritos</label>
            <input
              type="number"
              min={0}
              max={totalSpots}
              value={filledSpots}
              onChange={(e) => setFilledSpots(Number(e.target.value) || 0)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className={labelCls}>Total cupos</label>
            <input
              type="number"
              min={2}
              max={44}
              value={totalSpots}
              onChange={(e) => setTotalSpots(Math.max(2, Number(e.target.value) || 2))}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3 text-[13px] font-bold hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
          {onDeleteRequest && (
            <button
              type="button"
              onClick={onDeleteRequest}
              className="w-full rounded-full border border-cg-error/30 bg-cg-error-container/50 text-cg-on-error-container py-2.5 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-cg-error-container cursor-pointer"
            >
              <Icon name="delete" size={16} />
              <span>Eliminar partido</span>
            </button>
          )}
        </div>
      </form>
    </ModalShell>
  );
}

export function AdminTeamModal({
  initial,
  onClose,
  onSave,
  onDeleteRequest,
}: {
  initial?: Team;
  onClose: () => void;
  onSave: (data: {
    name: string;
    acronym: string;
    modality: Modality;
    city: string;
    league: string;
    points: number;
    captainUsername: string;
    color: string;
  }) => Promise<void>;
  onDeleteRequest?: () => void;
}) {
  const parsed = parseTeamColor(initial?.color);
  const [name, setName] = useState(initial?.name || '');
  const [acronym, setAcronym] = useState(initial?.acronym || '');
  const [city, setCity] = useState(initial?.city || 'Talcahuano');
  const [modality, setModality] = useState<Modality>(initial?.modality || 'f7');
  const [league, setLeague] = useState(initial?.league || 'Liga Oro II');
  const [points, setPoints] = useState(initial?.points ?? 1200);
  const [captainUsername, setCaptainUsername] = useState(initial?.captainUsername || '@Capitan');
  const [shape, setShape] = useState<CrestShapeId>(parsed.shape);
  const [fill, setFill] = useState(parsed.fill);
  const [stroke, setStroke] = useState(parsed.stroke);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        acronym: acronym.trim().toUpperCase() || name.slice(0, 3).toUpperCase(),
        modality,
        city: city.trim() || 'Talcahuano',
        league: league.trim() || 'Liga Oro II',
        points,
        captainUsername: captainUsername.trim() || '@Capitan',
        color: encodeTeamColor(shape, fill, stroke),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={initial ? 'Editar equipo' : 'Nuevo equipo'}
      subtitle={initial ? initial.name : 'Crea un club oficial en Firestore'}
      icon="shield"
      onClose={onClose}
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        {/* Live Crest Preview */}
        <div className="rounded-[18px] bg-cg-surface-low border border-cg-outline-variant p-4 flex items-center gap-4">
          <CustomTeamCrest
            acronym={(acronym || name.slice(0, 3) || 'CG').toUpperCase()}
            shape={shape}
            fill={fill}
            stroke={stroke}
            size="lg"
          />
          <div className="min-w-0 flex-1 space-y-2.5">
            <div className="grid grid-cols-4 gap-1.5">
              {SHAPE_KEYS.map((key) => {
                const active = shape === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setShape(key)}
                    aria-label={CREST_SHAPE_PATHS[key].label}
                    className={`rounded-[10px] p-1.5 flex items-center justify-center cursor-pointer ${
                      active
                        ? 'bg-cg-surface-lowest border-2 border-cg-primary'
                        : 'border border-cg-outline-variant bg-cg-surface-lowest/60'
                    }`}
                  >
                    <svg
                      viewBox="0 0 32 32"
                      className={`w-5 h-5 ${active ? 'text-cg-primary' : 'text-cg-on-surface-variant'}`}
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
                    onClick={() => setFill(hex)}
                    style={{ backgroundColor: hex }}
                    aria-label={`Fondo ${hex}`}
                    className={`w-5 h-5 rounded-full cursor-pointer ${
                      fill === hex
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
                    onClick={() => setStroke(hex)}
                    style={{ backgroundColor: hex }}
                    aria-label={`Borde ${hex}`}
                    className={`w-5 h-5 rounded-full cursor-pointer ${
                      stroke === hex
                        ? 'border-2 border-cg-primary ring-2 ring-cg-secondary-container'
                        : 'border border-cg-outline-variant'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="col-span-2">
            <label className={labelCls}>Nombre del club</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Atlético CAP"
              required
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Sigla</label>
            <input
              value={acronym}
              maxLength={4}
              onChange={(e) => setAcronym(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              placeholder="CAP"
              className={`${inputCls} font-mono uppercase`}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Comuna</label>
            <input value={city} onChange={(e) => setCity(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Modalidad</label>
            <select
              value={modality}
              onChange={(e) => setModality(e.target.value as Modality)}
              className={inputCls}
            >
              <option value="baby">Baby fútbol</option>
              <option value="f7">Fútbol 7</option>
              <option value="f11">Fútbol 11</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="col-span-2">
            <label className={labelCls}>Liga</label>
            <input
              value={league}
              onChange={(e) => setLeague(e.target.value)}
              placeholder="Liga Oro II"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Puntos</label>
            <input
              type="number"
              min={0}
              value={points}
              onChange={(e) => setPoints(Number(e.target.value) || 0)}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Capitán</label>
          <input
            value={captainUsername}
            onChange={(e) => setCaptainUsername(e.target.value)}
            placeholder="@Capitan"
            className={inputCls}
          />
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3 text-[13px] font-bold hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Guardando...' : initial ? 'Guardar cambios' : 'Crear equipo'}
          </button>
          {onDeleteRequest && (
            <button
              type="button"
              onClick={onDeleteRequest}
              className="w-full rounded-full border border-cg-error/30 bg-cg-error-container/50 text-cg-on-error-container py-2.5 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-cg-error-container cursor-pointer"
            >
              <Icon name="delete" size={16} />
              <span>Eliminar equipo</span>
            </button>
          )}
        </div>
      </form>
    </ModalShell>
  );
}

export function AdminTournamentModal({
  initial,
  onClose,
  onSave,
  onDeleteRequest,
}: {
  initial?: Tournament;
  onClose: () => void;
  onSave: (data: {
    name: string;
    cupName: string;
    modality: Modality;
    dateLabel: string;
    venue: string;
    organizerLabel: string;
    status: TournamentStatus;
    totalTeams: number;
    enrolledCount: number;
    pointsMultiplier: number;
    champion?: string;
  }) => Promise<void>;
  onDeleteRequest?: () => void;
}) {
  const [name, setName] = useState(initial?.name || '');
  const [cupName, setCupName] = useState(initial?.cupName || '');
  const [venue, setVenue] = useState(initial?.venue || 'Estadio CAP');
  const [dateLabel, setDateLabel] = useState(initial?.dateLabel || 'Sáb 10 Ene · 18:00');
  const [modality, setModality] = useState<Modality>(initial?.modality || 'f7');
  const [status, setStatus] = useState<TournamentStatus>(initial?.status || 'abierto');
  const [totalTeams, setTotalTeams] = useState(initial?.totalTeams || 16);
  const [enrolledCount, setEnrolledCount] = useState(initial?.enrolledCount || 0);
  const [pointsMultiplier, setPointsMultiplier] = useState(initial?.pointsMultiplier || 2);
  const [champion, setChampion] = useState(initial?.champion || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        cupName: cupName.trim() || name.trim(),
        modality,
        dateLabel: dateLabel.trim() || 'Por definir',
        venue: venue.trim() || 'Sede oficial',
        organizerLabel: initial?.organizerLabel || 'Administración',
        status,
        totalTeams,
        enrolledCount,
        pointsMultiplier,
        champion: champion.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={initial ? 'Editar torneo' : 'Nuevo torneo'}
      subtitle={initial ? initial.cupName : 'Publica una copa oficial'}
      icon="emoji_events"
      onClose={onClose}
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div>
          <span className={labelCls}>Estado</span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { id: 'abierto', label: 'Abierto' },
                { id: 'en-curso', label: 'En curso' },
                { id: 'finalizado', label: 'Finalizado' },
              ] as { id: TournamentStatus; label: string }[]
            ).map((st) => {
              const active = status === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStatus(st.id)}
                  className={`rounded-full py-2 px-2 text-[12px] font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-cg-primary text-cg-on-primary'
                      : 'bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface-variant'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className={labelCls}>Nombre del torneo</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Copa Verano Talcahuano"
            required
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Nombre de copa</label>
            <input
              value={cupName}
              onChange={(e) => setCupName(e.target.value)}
              placeholder="Ej: Copa Puerto"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Sede</label>
            <input
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Estadio CAP"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Fecha y hora</label>
            <input
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              placeholder="Sáb 10 Ene · 18:00"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Modalidad</label>
            <select
              value={modality}
              onChange={(e) => setModality(e.target.value as Modality)}
              className={inputCls}
            >
              <option value="baby">Baby fútbol</option>
              <option value="f7">Fútbol 7</option>
              <option value="f11">Fútbol 11</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className={labelCls}>Cupos</label>
            <input
              type="number"
              min={2}
              max={64}
              value={totalTeams}
              onChange={(e) => setTotalTeams(Number(e.target.value) || 8)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className={labelCls}>Inscritos</label>
            <input
              type="number"
              min={0}
              max={totalTeams}
              value={enrolledCount}
              onChange={(e) => setEnrolledCount(Number(e.target.value) || 0)}
              className={`${inputCls} font-mono`}
            />
          </div>
          <div>
            <label className={labelCls}>Mult. pts</label>
            <input
              type="number"
              min={1}
              max={5}
              value={pointsMultiplier}
              onChange={(e) => setPointsMultiplier(Number(e.target.value) || 2)}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Campeón (opcional)</label>
          <input
            value={champion}
            onChange={(e) => setChampion(e.target.value)}
            placeholder="Ej: Atlético CAP"
            className={inputCls}
          />
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3 text-[13px] font-bold hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Guardando...' : initial ? 'Guardar torneo' : 'Crear torneo'}
          </button>
          {onDeleteRequest && (
            <button
              type="button"
              onClick={onDeleteRequest}
              className="w-full rounded-full border border-cg-error/30 bg-cg-error-container/50 text-cg-on-error-container py-2.5 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-cg-error-container cursor-pointer"
            >
              <Icon name="delete" size={16} />
              <span>Eliminar torneo</span>
            </button>
          )}
        </div>
      </form>
    </ModalShell>
  );
}

export function AdminPlayerModal({
  player,
  isSelfAdmin = false,
  onClose,
  onSave,
  onDeleteRequest,
}: {
  player: PublicProfile;
  isSelfAdmin?: boolean;
  onClose: () => void;
  onSave: (updates: Partial<PublicProfile>) => Promise<void>;
  onDeleteRequest?: () => void;
}) {
  const [league, setLeague] = useState(player.league);
  const [points, setPoints] = useState(player.points);
  const [reputation, setReputation] = useState(player.reputation);
  const [verified, setVerified] = useState(player.verified);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      await onSave({ league, points, reputation, verified });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell
      title={`Editar ${player.username}`}
      subtitle={`${player.position} · ${player.city}`}
      icon="person"
      onClose={onClose}
    >
      <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
        <div className="rounded-[16px] bg-cg-surface-low border border-cg-outline-variant p-3.5 flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-cg-hero-bg text-cg-hero-accent font-mono text-base font-bold flex items-center justify-center shrink-0">
            {player.initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[15px] font-bold text-cg-on-surface truncate">
                {player.username}
              </span>
              {verified && (
                <Icon name="verified" size={16} filled className="text-cg-secondary shrink-0" />
              )}
            </div>
            <span className="font-mono text-[11px] text-cg-on-surface-variant">
              {league} · {points.toLocaleString('es-CL')} pts · ★ {reputation.toFixed(1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className={labelCls}>Liga</label>
            <select value={league} onChange={(e) => setLeague(e.target.value)} className={inputCls}>
              {!LEAGUE_OPTIONS.includes(league) && <option value={league}>{league}</option>}
              {LEAGUE_OPTIONS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Puntos</label>
            <input
              type="number"
              min={0}
              value={points}
              onChange={(e) => setPoints(Number(e.target.value) || 0)}
              className={`${inputCls} font-mono`}
            />
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[11px] font-semibold text-cg-on-surface-variant">
              Reputación Fair Play
            </span>
            <span className="font-mono text-[12px] font-bold text-cg-secondary">
              ★ {reputation.toFixed(1)}
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={5}
            step={0.1}
            value={reputation}
            onChange={(e) => setReputation(Number(e.target.value))}
            className="w-full accent-[#186A42] cursor-pointer"
          />
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={verified}
          onClick={() => setVerified((v) => !v)}
          className="w-full rounded-[14px] bg-cg-surface-low border border-cg-outline-variant px-4 py-3 flex items-center justify-between gap-3 cursor-pointer"
        >
          <span className="flex items-center gap-2 text-[13px] font-semibold text-cg-on-surface">
            <Icon name="verified" size={18} filled={verified} className="text-cg-secondary" />
            <span>Jugador verificado</span>
          </span>
          <span
            className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
              verified ? 'bg-cg-secondary justify-end' : 'bg-cg-outline/40 justify-start'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full shadow-sm block transition-colors ${
                verified ? 'bg-cg-on-secondary' : 'bg-white'
              }`}
            />
          </span>
        </button>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="submit"
            disabled={saving}
            className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3 text-[13px] font-bold hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            {saving ? 'Guardando...' : 'Guardar jugador'}
          </button>
          {onDeleteRequest && !isSelfAdmin && (
            <button
              type="button"
              onClick={onDeleteRequest}
              className="w-full rounded-full border border-cg-error/30 bg-cg-error-container/50 text-cg-on-error-container py-2.5 text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-cg-error-container cursor-pointer"
            >
              <Icon name="delete" size={16} />
              <span>Eliminar perfil</span>
            </button>
          )}
        </div>
      </form>
    </ModalShell>
  );
}
