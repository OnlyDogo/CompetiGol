import React, { useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import {
  CREST_SHAPE_PATHS,
  CrestShapeId,
  CustomTeamCrest,
  encodeTeamColor,
  Icon,
  StarsWatermark,
} from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { MODALITY_LABELS } from '../data/seedData';
import { Modality } from '../types';

const FILL_SWATCHES = [
  { hex: '#1E3A2B', label: 'Verde bosque' },
  { hex: '#111827', label: 'Negro' },
  { hex: '#991B1B', label: 'Rojo' },
  { hex: '#1E40AF', label: 'Azul' },
];

const STROKE_SWATCHES = [
  { hex: '#D6FC52', label: 'Lima eléctrico' },
  { hex: '#FFFFFF', label: 'Blanco' },
  { hex: '#F59E0B', label: 'Dorado' },
  { hex: '#38BDF8', label: 'Celeste' },
];

const COMUNAS = [
  'Talcahuano',
  'Concepción',
  'San Pedro de la Paz',
  'Hualpén',
  'Chiguayante',
  'Coronel',
  'Santiago',
  'Providencia',
  'Ñuñoa',
  'Viña del Mar',
];

const MODALITIES: { id: Modality; label: string }[] = [
  { id: 'baby', label: 'Baby fútbol' },
  { id: 'f7', label: 'Fútbol 7' },
  { id: 'f11', label: 'Fútbol 11' },
];

const SHAPE_KEYS: CrestShapeId[] = ['classic', 'hexagon', 'crown', 'circle'];

export function CreateTeamScreen() {
  const { profile, createTeam, goBack, navigate } = useApp();

  const [name, setName] = useState('');
  const [acronym, setAcronym] = useState('');
  const [modality, setModality] = useState<Modality>('f7');
  const [city, setCity] = useState(
    COMUNAS.includes(profile.city) ? profile.city : 'Talcahuano',
  );
  const [shape, setShape] = useState<CrestShapeId>('classic');
  const [fill, setFill] = useState('#1E3A2B');
  const [stroke, setStroke] = useState('#D6FC52');
  const [saving, setSaving] = useState(false);
  const [createdSummary, setCreatedSummary] = useState<string | null>(null);

  const previewName = name.trim() || 'Nuevo Equipo';
  const previewAcronym = acronym.trim() || 'EQP';

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (saving || createdSummary) return;
    setSaving(true);
    const cleanName = name.trim();
    const cleanAcronym = acronym.trim() || 'EQP';
    const color = encodeTeamColor(shape, fill, stroke);
    const result = await createTeam({
      name: cleanName,
      acronym: cleanAcronym,
      modality,
      city,
      color,
    });
    setSaving(false);
    if (result) {
      setCreatedSummary(
        `${cleanName || previewName} (${cleanAcronym}) · ${MODALITY_LABELS[modality]} · ${city} quedó registrado como tu club.`,
      );
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <AppShell activeTab="teams" showNav={false} noBottomPadding>
      <div className="px-5 pt-5 pb-28 flex flex-col gap-6">
        {/* Contextual Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Volver a Equipos"
              className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex flex-col min-w-0">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Nuevo club
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface truncate">
                Crear equipo
              </h1>
            </div>
          </div>

          <span className="inline-flex items-center rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-1 text-[12px] font-semibold shrink-0">
            Capitán
          </span>
        </header>

        {/* Created Confirmation Banner (shown after submit) */}
        {createdSummary && (
          <section
            aria-live="polite"
            className="cg-toast-enter rounded-[16px] bg-cg-secondary-container/80 border border-cg-secondary/30 p-5 flex items-start gap-3"
          >
            <div className="w-10 h-10 rounded-full bg-cg-primary text-cg-on-primary flex items-center justify-center shrink-0">
              <Icon name="check" size={20} />
            </div>
            <div className="flex flex-col gap-1 min-w-0">
              <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface">
                ¡Equipo creado!
              </h2>
              <p className="text-[14px] leading-[20px] text-cg-on-surface-variant">
                {createdSummary}
              </p>
            </div>
          </section>
        )}

        {/* Live Crest & Team Preview Hero Card */}
        <section aria-label="Vista previa del equipo">
          <article className="relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex items-center gap-4">
            <StarsWatermark />
            <div className="relative z-10 shrink-0">
              <CustomTeamCrest
                acronym={previewAcronym}
                shape={shape}
                fill={fill}
                stroke={stroke}
                size="lg"
              />
            </div>
            <div className="relative z-10 flex flex-col gap-1 min-w-0">
              <span className="font-mono text-[11px] font-medium text-cg-hero-accent uppercase tracking-wider">
                Vista previa
              </span>
              <h2 className="font-headline text-[20px] leading-[26px] font-semibold text-white truncate">
                {previewName}
              </h2>
              <span className="text-[14px] text-white/80 truncate">
                {MODALITY_LABELS[modality]} · {city}
              </span>
            </div>
          </article>
        </section>

        <form id="create-team-form" onSubmit={(e) => void handleSubmit(e)} className="flex flex-col gap-6">
          {/* 1. Diseño del escudo */}
          <section aria-labelledby="crest-heading" className="flex flex-col gap-3">
            <h2
              id="crest-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Diseño del escudo
            </h2>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
              {/* Crest Shape Selector */}
              <div className="flex flex-col gap-2">
                <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                  Forma del escudo
                </span>
                <div className="grid grid-cols-4 gap-2" role="radiogroup" aria-label="Forma del escudo">
                  {SHAPE_KEYS.map((key) => {
                    const info = CREST_SHAPE_PATHS[key];
                    const active = shape === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setShape(key)}
                        className={`rounded-[8px] p-2 flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                          active
                            ? 'bg-cg-surface-low border-2 border-cg-primary text-cg-on-surface'
                            : 'bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface-variant hover:bg-cg-surface-low'
                        }`}
                      >
                        <svg
                          viewBox="0 0 32 32"
                          className={`w-7 h-7 ${active ? 'text-cg-primary' : 'text-cg-on-surface-variant'}`}
                          aria-hidden="true"
                        >
                          <path d={info.thumb} fill="currentColor" />
                        </svg>
                        <span className="text-[11px] font-semibold leading-tight">
                          {info.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Colors */}
              <div className="grid grid-cols-2 gap-4 pt-3 border-t border-cg-outline-variant">
                <div className="flex flex-col gap-2">
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Color base
                  </span>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Color base del escudo">
                    {FILL_SWATCHES.map((sw) => {
                      const active = fill === sw.hex;
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          aria-label={sw.label}
                          aria-pressed={active}
                          onClick={() => setFill(sw.hex)}
                          style={{ backgroundColor: sw.hex }}
                          className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                            active
                              ? 'border-2 border-cg-primary ring-2 ring-cg-secondary-container scale-105'
                              : 'border border-cg-outline-variant'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Borde / Detalle
                  </span>
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Color de borde del escudo">
                    {STROKE_SWATCHES.map((sw) => {
                      const active = stroke === sw.hex;
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          aria-label={sw.label}
                          aria-pressed={active}
                          onClick={() => setStroke(sw.hex)}
                          style={{ backgroundColor: sw.hex }}
                          className={`w-7 h-7 rounded-full cursor-pointer transition-transform ${
                            active
                              ? 'border-2 border-cg-primary ring-2 ring-cg-secondary-container scale-105'
                              : 'border border-cg-outline-variant'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </article>
          </section>

          {/* 2. Nombre y Acrónimo */}
          <section aria-labelledby="identity-heading" className="flex flex-col gap-3">
            <h2
              id="identity-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Nombre y acrónimo
            </h2>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="team-name-input"
                  className="text-[12px] font-semibold text-cg-on-surface"
                >
                  Nombre del equipo
                </label>
                <input
                  id="team-name-input"
                  type="text"
                  maxLength={28}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ej: Atlético Talcahuano"
                  required
                  className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5 text-[14px] text-cg-on-surface placeholder:text-cg-on-surface-variant/60 focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label
                    htmlFor="team-acronym-input"
                    className="text-[12px] font-semibold text-cg-on-surface"
                  >
                    Acrónimo (máx. 4 letras)
                  </label>
                  <span className="font-mono text-[11px] font-medium text-cg-on-surface-variant">
                    Visible en marcadores
                  </span>
                </div>
                <input
                  id="team-acronym-input"
                  type="text"
                  maxLength={4}
                  value={acronym}
                  onChange={(e) =>
                    setAcronym(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))
                  }
                  placeholder="Ej: ATC"
                  required
                  className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5 font-mono text-[14px] font-semibold uppercase tracking-wider text-cg-on-surface placeholder:text-cg-on-surface-variant/60 focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary"
                />
              </div>
            </article>
          </section>

          {/* 3. Tipo de equipo (Modalidad) */}
          <section aria-labelledby="modality-heading" className="flex flex-col gap-3">
            <h2
              id="modality-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Tipo de equipo
            </h2>

            <div className="flex flex-wrap gap-2" role="radiogroup" aria-labelledby="modality-heading">
              {MODALITIES.map((mod) => {
                const active = modality === mod.id;
                return (
                  <button
                    key={mod.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setModality(mod.id)}
                    className={`rounded-full border px-4 py-2 text-[14px] font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-cg-primary border-cg-primary text-cg-on-primary'
                        : 'bg-cg-surface-lowest border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low'
                    }`}
                  >
                    {mod.label}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 4. Comuna */}
          <section aria-labelledby="comuna-heading" className="flex flex-col gap-3">
            <h2
              id="comuna-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Comuna
            </h2>

            <article className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-1.5">
              <label
                htmlFor="team-comuna-select"
                className="text-[12px] font-semibold text-cg-on-surface"
              >
                Zona donde juega el equipo
              </label>
              <select
                id="team-comuna-select"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2.5 text-[14px] text-cg-on-surface focus:outline-none focus:border-cg-primary focus:ring-1 focus:ring-cg-primary"
              >
                {COMUNAS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </article>
          </section>
        </form>
      </div>

      {/* Sticky Bottom Action Bar */}
      <footer className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-cg-surface-lowest/95 backdrop-blur-sm border-t border-cg-outline-variant px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] z-30 sm:border-x sm:border-x-cg-outline-variant/60">
        {createdSummary ? (
          <button
            type="button"
            onClick={() => navigate('teams')}
            className="w-full rounded-full bg-cg-secondary-container text-cg-on-secondary-container py-3 px-5 text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-95 transition-opacity cursor-pointer"
          >
            <span>Ir a mi equipo</span>
            <Icon name="arrow_forward" size={18} />
          </button>
        ) : (
          <button
            type="submit"
            form="create-team-form"
            disabled={saving}
            className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3 px-5 text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            <Icon name="shield" size={18} />
            <span>{saving ? 'Creando...' : 'Crear equipo'}</span>
          </button>
        )}
      </footer>
    </AppShell>
  );
}
