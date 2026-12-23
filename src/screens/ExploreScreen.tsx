import React, { useMemo, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, TeamShield } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import { formatClp, MODALITY_LABELS } from '../data/seedData';
import { AdminConfirmModal, AdminMatchModal } from '../components/admin/AdminModals';
import { Match, Modality } from '../types';

type KindFilter = 'all' | 'falta-uno' | 'busca-rival';
type ModFilter = 'all' | Modality;

export function ExploreScreen() {
  const {
    matches,
    joinedMatchIds,
    navigate,
    showToast,
    profile,
    adminMode,
    adminUpdateMatch,
    adminDeleteMatch,
  } = useApp();

  const [kindFilter, setKindFilter] = useState<KindFilter>('all');
  const [modFilter, setModFilter] = useState<ModFilter>('all');
  const [gpsActive, setGpsActive] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsLabel, setGpsLabel] = useState(`${profile.city}, VIII`);
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [deletingMatch, setDeletingMatch] = useState<Match | null>(null);

  const handleToggleGps = () => {
    if (gpsActive) {
      setGpsActive(false);
      setGpsLabel(`${profile.city}, VIII`);
      return;
    }
    if (!navigator.geolocation) {
      setGpsActive(true);
      setGpsLabel('Talcahuano Centro (referencia)');
      showToast('GPS no disponible; usando ubicación aproximada de Talcahuano.', 'info');
      return;
    }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGpsLoading(false);
        setGpsActive(true);
        setGpsLabel(
          `GPS activo (${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)})`,
        );
        showToast('Partidos ordenados por cercanía GPS.', 'success');
      },
      () => {
        setGpsLoading(false);
        setGpsActive(true);
        setGpsLabel('Talcahuano Centro (referencia)');
        showToast('Sin permiso GPS; mostrando resultados cercanos a Talcahuano.', 'info');
      },
      { timeout: 6000 },
    );
  };

  const filtered = useMemo(() => {
    const list = matches
      .filter((m) => (kindFilter === 'all' ? true : m.kind === kindFilter))
      .filter((m) => (modFilter === 'all' ? true : m.modality === modFilter));
    if (gpsActive) {
      return [...list].sort((a, b) => (a.distanceKm ?? 99) - (b.distanceKm ?? 99));
    }
    return list;
  }, [matches, kindFilter, modFilter, gpsActive]);

  return (
    <AppShell activeTab="explore">
      <div className="px-4 pt-5 space-y-5">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-headline text-3xl font-bold tracking-tight text-cg-on-surface">
              Explorar
            </h1>
            <p className="text-sm text-cg-on-surface-variant mt-0.5">
              Encuentra pichangas abiertas o rivales para tu equipo.
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0 self-start">
            {adminMode && (
              <button
                type="button"
                onClick={() => navigate('create-match')}
                className="inline-flex items-center gap-1 rounded-full bg-cg-secondary-container text-cg-on-secondary-container px-3 py-2 text-xs font-bold whitespace-nowrap cursor-pointer"
              >
                <Icon name="add" size={16} />
                <span>Partido</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleGps}
              disabled={gpsLoading}
              className={`inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                gpsActive
                  ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                  : 'bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low'
              }`}
            >
              <Icon name={gpsActive ? 'my_location' : 'location_searching'} size={16} />
              <span>
                {gpsLoading ? 'Ubicando...' : gpsActive ? 'GPS activo' : 'GPS'}
              </span>
            </button>
          </div>
        </header>

        {/* Status Banner */}
        <div className="rounded-2xl bg-cg-surface-low px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs font-medium text-cg-on-surface-variant min-w-0">
            <Icon name="explore" size={18} className="text-cg-secondary shrink-0" />
            <span className="truncate">
              Mostrando resultados en <strong className="text-cg-on-surface">{gpsLabel}</strong>
            </span>
          </div>
          <span className="font-mono text-xs font-semibold text-cg-on-surface tabular-nums shrink-0">
            {filtered.length} {filtered.length === 1 ? 'partido' : 'partidos'}
          </span>
        </div>

        {/* Segmented Type Switch */}
        <div className="grid grid-cols-3 p-1 rounded-2xl bg-cg-surface-container gap-1 max-w-md">
          {(
            [
              { id: 'all', label: 'Todos' },
              { id: 'falta-uno', label: 'Falta uno' },
              { id: 'busca-rival', label: 'Buscan rival' },
            ] as { id: KindFilter; label: string }[]
          ).map((opt) => {
            const active = kindFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setKindFilter(opt.id)}
                className={`rounded-xl py-2 px-2 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-cg-surface-lowest text-cg-on-surface shadow-sm'
                    : 'text-cg-on-surface-variant hover:text-cg-on-surface'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Modality Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {(
            [
              { id: 'all', label: 'Todas' },
              { id: 'baby', label: 'Baby fútbol' },
              { id: 'f7', label: 'Fútbol 7' },
              { id: 'f11', label: 'Fútbol 11' },
            ] as { id: ModFilter; label: string }[]
          ).map((opt) => {
            const active = modFilter === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setModFilter(opt.id)}
                className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-cg-primary text-cg-on-primary'
                    : 'bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface-variant hover:text-cg-on-surface'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Match List */}
        {filtered.length === 0 ? (
          <div className="rounded-3xl bg-cg-surface-lowest border border-cg-outline-variant p-10 text-center space-y-2">
            <Icon name={matches.length === 0 ? 'sports_soccer' : 'search_off'} size={34} className="text-cg-outline mx-auto" />
            <p className="font-headline text-base font-bold text-cg-on-surface">
              {matches.length === 0 ? 'No hay partidos publicados' : 'Sin coincidencias'}
            </p>
            <p className="text-xs text-cg-on-surface-variant">
              {matches.length === 0
                ? 'Crea el primer partido para invitar jugadores o retar a un rival.'
                : 'Prueba cambiando el filtro de modalidad o tipo de partido.'}
            </p>
            {matches.length === 0 ? (
              <button
                type="button"
                onClick={() => navigate('create-match')}
                className="mt-2 inline-flex rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Crear partido
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setKindFilter('all');
                  setModFilter('all');
                }}
                className="mt-2 inline-flex rounded-full bg-cg-primary text-cg-on-primary px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Limpiar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3.5">
            {filtered.map((m) => {
              const isJoined = joinedMatchIds.includes(m.id);
              const isRival = m.kind === 'busca-rival';
              return (
                <article
                  key={m.id}
                  className="rounded-3xl bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col justify-between gap-4 hover:border-cg-outline transition-colors"
                >
                  <div className="flex items-start gap-3.5">
                    <TeamShield
                      acronym={m.homeTeamAcronym}
                      variant={isRival ? 'lime' : 'primary'}
                      size="md"
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-cg-secondary">
                          {isRival ? 'Busca rival' : 'Falta uno'} · {MODALITY_LABELS[m.modality]}
                        </span>
                        <span className="font-mono text-xs font-semibold text-cg-on-surface tabular-nums shrink-0">
                          {formatClp(m.feeClp)}
                        </span>
                      </div>
                      <h2 className="font-headline text-lg font-bold text-cg-on-surface truncate">
                        {m.title}
                      </h2>
                      <p className="text-xs text-cg-on-surface-variant truncate">{m.location}</p>
                      <div className="flex items-center gap-2 text-xs text-cg-on-surface-variant pt-1 flex-wrap">
                        <span className="font-mono tabular-nums text-cg-on-surface font-medium">
                          {m.dateLabel} · {m.timeLabel}
                        </span>
                        <span className="text-cg-outline">·</span>
                        <span className="font-mono tabular-nums">
                          {(m.distanceKm ?? 1.5).toFixed(1)} km
                        </span>
                        <span className="text-cg-outline">·</span>
                        <span className="inline-flex items-center gap-0.5 font-mono tabular-nums">
                          <Icon name="star" size={12} filled className="text-cg-secondary" />
                          {m.organizerRating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-3 border-t border-cg-outline-variant">
                    <button
                      type="button"
                      onClick={() => navigate('match-detail', { matchId: m.id })}
                      className="text-xs font-semibold text-cg-on-surface-variant hover:text-cg-on-surface cursor-pointer"
                    >
                      {m.filledSpots}/{m.totalSpots} confirmados · Ver ficha
                    </button>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {adminMode && (
                        <>
                          <button
                            type="button"
                            onClick={() => setEditingMatch(m)}
                            aria-label={`Editar ${m.title}`}
                            className="w-8 h-8 rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface flex items-center justify-center hover:bg-cg-surface-container cursor-pointer"
                          >
                            <Icon name="edit" size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingMatch(m)}
                            aria-label={`Eliminar ${m.title}`}
                            className="w-8 h-8 rounded-full bg-cg-error-container/70 text-cg-on-error-container flex items-center justify-center hover:bg-cg-error-container cursor-pointer"
                          >
                            <Icon name="delete" size={15} />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (isRival || isJoined) {
                            navigate('match-detail', { matchId: m.id });
                          } else {
                            navigate('join-match-request', { matchId: m.id });
                          }
                        }}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                          isJoined
                            ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                            : isRival
                              ? 'bg-cg-tertiary text-cg-on-tertiary'
                              : 'bg-cg-primary text-cg-on-primary hover:opacity-90'
                        }`}
                      >
                        {isRival ? 'Desafiar' : isJoined ? 'Anotado' : 'Anotarme'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {editingMatch && (
        <AdminMatchModal
          match={editingMatch}
          onClose={() => setEditingMatch(null)}
          onSave={(updates) => adminUpdateMatch(editingMatch.id, updates)}
          onDeleteRequest={() => setDeletingMatch(editingMatch)}
        />
      )}

      {deletingMatch && (
        <AdminConfirmModal
          title="¿Eliminar partido?"
          message={
            <>
              Se eliminará{' '}
              <strong className="text-cg-on-surface font-semibold">{deletingMatch.title}</strong>{' '}
              de Firestore.
            </>
          }
          onCancel={() => setDeletingMatch(null)}
          onConfirm={async () => {
            await adminDeleteMatch(deletingMatch.id);
            setDeletingMatch(null);
            setEditingMatch(null);
          }}
        />
      )}
    </AppShell>
  );
}
