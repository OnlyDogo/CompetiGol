import React, { useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import {
  BADGE_CATALOG,
  BADGE_CATEGORIES,
  CARD_THEMES,
  getCardTheme,
  PLAYER_TITLES,
  ProfileBadgeHex,
  ProfileCardBackgroundArt,
} from '../data/profileCustomization';
import { CardThemeId } from '../types';

type EditorTab = 'fondo' | 'titulo' | 'insignias';

export function EditProfileScreen() {
  const { profile, myTeam, profileCustomization, saveProfileCustomization, goBack } = useApp();

  const [bg, setBg] = useState<CardThemeId>(profileCustomization.bg);
  const [title, setTitle] = useState<string>(profileCustomization.title);
  const [badges, setBadges] = useState<[string, string, string]>([
    profileCustomization.badges[0] || 'debutante',
    profileCustomization.badges[1] || 'siempre-presente',
    profileCustomization.badges[2] || 'figura',
  ]);
  const [activeTab, setActiveTab] = useState<EditorTab>('fondo');
  const [activeSlot, setActiveSlot] = useState<0 | 1 | 2>(0);
  const [activePreviewTooltip, setActivePreviewTooltip] = useState<number | null>(null);
  const [activePickerTooltip, setActivePickerTooltip] = useState<string | null>(null);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    const dismiss = () => {
      setActivePreviewTooltip(null);
      setActivePickerTooltip(null);
    };
    window.addEventListener('click', dismiss);
    return () => window.removeEventListener('click', dismiss);
  }, []);

  const themeMeta = getCardTheme(bg);
  const isNocturno = themeMeta.isDark;
  const teamLabel = myTeam.id ? myTeam.name : profile.teamName || 'Sin club';

  const handleSelectBadge = (badgeId: string) => {
    setBadges((prev) => {
      const next: [string, string, string] = [prev[0], prev[1], prev[2]];
      next[activeSlot] = badgeId;
      return next;
    });
    setActivePickerTooltip(badgeId);
    setSavedFeedback(false);
  };

  const handleSave = () => {
    saveProfileCustomization({ bg, title, badges });
    setSavedFeedback(true);
    window.setTimeout(() => {
      goBack();
    }, 350);
  };

  const previewCardClass = isNocturno
    ? 'relative overflow-hidden rounded-[16px] bg-cg-hero-bg border border-white/10 p-5 flex flex-col items-center text-center gap-4 transition-colors'
    : bg === 'mediocampo'
      ? 'relative overflow-hidden rounded-[16px] bg-cg-surface-low border border-cg-outline-variant p-5 flex flex-col items-center text-center gap-4 transition-colors'
      : 'relative overflow-hidden rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col items-center text-center gap-4 transition-colors';

  return (
    <AppShell activeTab="profile" showNav={false}>
      <div className="px-5 pt-5 pb-10 flex flex-col gap-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={goBack}
              aria-label="Volver a Mi perfil"
              className="w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant flex items-center justify-center text-cg-on-surface hover:bg-cg-surface-low transition-colors shrink-0 cursor-pointer"
            >
              <Icon name="arrow_back" size={20} />
            </button>
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                CompetiGol
              </span>
              <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
                Editar perfil
              </h1>
            </div>
          </div>
        </header>

        {/* Live Profile Card Preview */}
        <section aria-labelledby="preview-heading" className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-3">
            <h2
              id="preview-heading"
              className="font-headline text-[16px] leading-[22px] font-semibold text-cg-on-surface"
            >
              Vista previa
            </h2>
            <span className="font-mono text-[12px] font-medium text-cg-on-surface-variant">
              {themeMeta.name}
            </span>
          </div>

          <article className={previewCardClass}>
            <ProfileCardBackgroundArt themeId={bg} />

            <div className="relative z-10 flex flex-col items-center gap-4 w-full">
              <div
                className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 ${
                  isNocturno
                    ? 'bg-cg-hero-accent text-[#131F18]'
                    : 'bg-cg-hero-bg text-cg-hero-accent border border-cg-hero-accent/30'
                }`}
              >
                <span className="font-headline text-[24px] leading-none font-bold">
                  {profile.initials}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1">
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  <h3
                    className={`font-headline text-[24px] leading-[30px] font-bold tracking-[-0.3px] ${
                      isNocturno ? 'text-white' : 'text-cg-on-surface'
                    }`}
                  >
                    {profile.username}
                  </h3>
                  {profile.verified && (
                    <Icon
                      name="verified"
                      size={20}
                      filled
                      className={isNocturno ? 'text-cg-hero-accent' : 'text-cg-secondary'}
                      label="Jugador verificado"
                    />
                  )}
                </div>
                <span
                  className={`text-[14px] leading-[20px] ${
                    isNocturno ? 'text-white/80' : 'text-cg-on-surface-variant'
                  }`}
                >
                  {profile.city} · {profile.position}
                </span>
              </div>

              {/* Team & Title Pills */}
              <div className="flex items-center justify-center gap-2 flex-wrap">
                <div
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 border ${
                    isNocturno
                      ? 'bg-cg-hero-track border-cg-hero-accent/25 text-white'
                      : 'bg-cg-surface-low border-cg-outline-variant text-cg-on-surface'
                  }`}
                >
                  <Icon
                    name="shield"
                    size={15}
                    filled
                    className={isNocturno ? 'text-cg-hero-accent' : 'text-cg-primary'}
                  />
                  <span className="text-[12px] font-semibold">{teamLabel}</span>
                </div>

                <div
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 ${
                    isNocturno
                      ? 'bg-cg-hero-accent text-[#131F18]'
                      : 'bg-cg-hero-bg text-cg-hero-accent border border-white/10'
                  }`}
                >
                  <Icon name="military_tech" size={15} />
                  <span className="font-mono text-[12px] font-semibold">{title}</span>
                </div>
              </div>

              {/* 3-Badge Showcase Bar */}
              <div
                className={`w-full pt-3 border-t flex flex-col gap-2.5 ${
                  isNocturno ? 'border-white/15' : 'border-cg-outline-variant/60'
                }`}
              >
                <span
                  className={`font-mono text-[11px] font-medium uppercase tracking-wider ${
                    isNocturno ? 'text-white/75' : 'text-cg-on-surface-variant'
                  }`}
                >
                  Insignias destacadas
                </span>
                <div className="grid grid-cols-3 gap-2 justify-items-center">
                  {badges.map((badgeId, slotIdx) => {
                    const meta = BADGE_CATALOG[badgeId] || BADGE_CATALOG.debutante;
                    const tooltipOpen = activePreviewTooltip === slotIdx;
                    return (
                      <button
                        key={`${slotIdx}-${badgeId}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActivePreviewTooltip((curr) => (curr === slotIdx ? null : slotIdx));
                        }}
                        aria-label={`Insignia: ${meta.label}`}
                        className="group relative flex flex-col items-center justify-center p-1 rounded-[12px] cursor-pointer"
                      >
                        <ProfileBadgeHex
                          badgeId={badgeId}
                          className="w-11 h-11 transition-transform duration-150 group-hover:scale-105"
                        />
                        <span
                          className={`pointer-events-none absolute bottom-full mb-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cg-hero-bg text-white border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold z-20 transition-opacity duration-150 ${
                            tooltipOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        >
                          {meta.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* 3-Tab Section Switcher */}
        <nav
          aria-label="Secciones de edición"
          role="tablist"
          className="grid grid-cols-3 gap-1 rounded-full bg-cg-surface-low border border-cg-outline-variant p-1"
        >
          {(
            [
              { id: 'fondo', label: 'Fondo', icon: 'palette' },
              { id: 'titulo', label: 'Título', icon: 'military_tech' },
              { id: 'insignias', label: 'Insignias', icon: 'workspace_premium' },
            ] as const
          ).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-full py-1.5 px-2 text-[12px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-cg-primary text-cg-on-primary'
                    : 'text-cg-on-surface-variant hover:text-cg-on-surface'
                }`}
              >
                <Icon name={tab.icon} size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Panel: Fondo */}
        {activeTab === 'fondo' && (
          <section aria-labelledby="bg-heading" className="flex flex-col gap-3">
            <h2
              id="bg-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
            >
              Fondo de perfil
            </h2>

            <div className="grid grid-cols-2 gap-3 items-stretch">
              {CARD_THEMES.map((item) => {
                const selected = bg === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setBg(item.id);
                      setSavedFeedback(false);
                    }}
                    className={`h-full rounded-[16px] bg-cg-surface-lowest p-3 flex flex-col gap-2 text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-2 border-cg-primary'
                        : 'border border-cg-outline-variant hover:bg-cg-surface-low'
                    }`}
                  >
                    <div
                      className={`w-full h-16 rounded-[8px] flex items-center justify-center relative overflow-hidden border ${
                        item.id === 'nocturno'
                          ? 'bg-cg-hero-bg border-white/10'
                          : item.id === 'mediocampo'
                            ? 'bg-cg-surface-low border-cg-outline-variant'
                            : 'bg-cg-surface-lowest border-cg-outline-variant'
                      }`}
                    >
                      {item.id === 'clasico' && (
                        <div className="absolute inset-1.5 rounded-[6px] border border-cg-outline-variant/70 pointer-events-none" />
                      )}
                      {item.id === 'mediocampo' && (
                        <svg
                          viewBox="0 0 140 64"
                          fill="none"
                          className="absolute inset-0 w-full h-full text-cg-secondary opacity-25"
                          aria-hidden="true"
                        >
                          <line x1="70" y1="0" x2="70" y2="64" stroke="currentColor" strokeWidth="1.5" />
                          <circle cx="70" cy="32" r="18" stroke="currentColor" strokeWidth="1.5" />
                          <rect x="2" y="16" width="14" height="32" stroke="currentColor" strokeWidth="1.2" />
                          <rect x="124" y="16" width="14" height="32" stroke="currentColor" strokeWidth="1.2" />
                        </svg>
                      )}
                      {item.id === 'nocturno' && (
                        <svg
                          viewBox="0 0 140 64"
                          fill="none"
                          className="absolute inset-0 w-full h-full opacity-25"
                          aria-hidden="true"
                        >
                          <path d="M0 0L52 64M140 0L88 64" stroke="#D6FC52" strokeWidth="1.2" />
                          <circle
                            cx="70"
                            cy="64"
                            r="26"
                            stroke="#D6FC52"
                            strokeWidth="1.4"
                            strokeDasharray="3 3"
                          />
                        </svg>
                      )}
                      {item.id === 'tactico' && (
                        <>
                          <div className="absolute top-0 left-0 right-0 h-1 bg-cg-secondary-container" />
                          <svg
                            viewBox="0 0 140 64"
                            fill="none"
                            className="absolute inset-0 w-full h-full text-cg-on-surface opacity-20"
                            aria-hidden="true"
                          >
                            <path
                              d="M18 46Q44 16 74 30T122 18"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeDasharray="3 3"
                            />
                            <circle cx="18" cy="46" r="3" stroke="currentColor" strokeWidth="1.2" />
                            <path
                              d="M118 14L126 22M126 14L118 22"
                              stroke="currentColor"
                              strokeWidth="1.3"
                              strokeLinecap="round"
                            />
                          </svg>
                        </>
                      )}

                      <div
                        className={`relative z-10 w-7 h-7 rounded-full flex items-center justify-center ${
                          item.id === 'nocturno'
                            ? 'bg-cg-hero-accent text-[#131F18]'
                            : 'bg-cg-hero-bg text-cg-hero-accent'
                        }`}
                      >
                        <span className="font-mono text-[11px] font-semibold">
                          {profile.initials}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[12px] font-semibold text-cg-on-surface truncate">
                        {item.name}
                      </span>
                      <Icon
                        name="check_circle"
                        size={16}
                        filled
                        className={`text-cg-secondary shrink-0 transition-opacity ${
                          selected ? 'opacity-100' : 'opacity-0'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Panel: Título */}
        {activeTab === 'titulo' && (
          <section aria-labelledby="title-heading" className="flex flex-col gap-3">
            <h2
              id="title-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
            >
              Título
            </h2>

            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Seleccionar título">
              {PLAYER_TITLES.map((item) => {
                const active = title === item;
                return (
                  <button
                    key={item}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => {
                      setTitle(item);
                      setSavedFeedback(false);
                    }}
                    className={`rounded-full px-3.5 py-2 text-[12px] font-semibold transition-colors cursor-pointer border ${
                      active
                        ? 'bg-cg-hero-bg text-cg-hero-accent border-cg-hero-bg'
                        : 'bg-cg-surface-lowest border-cg-outline-variant text-cg-on-surface hover:bg-cg-surface-low'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Panel: Insignias */}
        {activeTab === 'insignias' && (
          <section aria-labelledby="badges-heading" className="flex flex-col gap-3">
            <h2
              id="badges-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface"
            >
              Insignias
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {([0, 1, 2] as const).map((slot) => {
                const active = activeSlot === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveSlot(slot)}
                    className={`rounded-full px-3 py-1.5 font-mono text-[12px] font-semibold text-center transition-colors cursor-pointer border ${
                      active
                        ? 'bg-cg-primary text-cg-on-primary border-cg-primary'
                        : 'bg-cg-surface-lowest border-cg-outline-variant text-cg-on-surface-variant hover:bg-cg-surface-low'
                    }`}
                  >
                    Espacio {slot + 1}
                  </button>
                );
              })}
            </div>

            <div className="rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 max-h-[340px] overflow-y-auto flex flex-col gap-4">
              {BADGE_CATEGORIES.map((cat, idx) => (
                <div
                  key={cat.name}
                  className={
                    idx > 0
                      ? 'flex flex-col gap-2.5 pt-4 border-t border-cg-outline-variant/60'
                      : 'flex flex-col gap-2.5'
                  }
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-headline text-[15px] font-semibold text-cg-on-surface">
                      {cat.name}
                    </span>
                    <span className="font-mono text-[11px] font-medium text-cg-on-surface-variant">
                      {cat.badges.length} insignias
                    </span>
                  </div>

                  <div className="grid grid-cols-4 gap-2">
                    {cat.badges.map((badgeId) => {
                      const def = BADGE_CATALOG[badgeId];
                      if (!def) return null;
                      const equippedHere = badges[activeSlot] === badgeId;
                      const tooltipOpen = activePickerTooltip === badgeId;
                      return (
                        <button
                          key={badgeId}
                          type="button"
                          aria-label={def.label}
                          aria-pressed={equippedHere}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectBadge(badgeId);
                          }}
                          className={`group relative rounded-[10px] p-1.5 flex flex-col items-center justify-center transition-colors cursor-pointer ${
                            equippedHere
                              ? 'bg-cg-secondary-container/40 border-2 border-cg-primary'
                              : 'bg-cg-surface-low border border-cg-outline-variant hover:bg-cg-surface-container'
                          }`}
                        >
                          <ProfileBadgeHex badgeId={badgeId} className="w-10 h-10" />
                          <span
                            className={`pointer-events-none absolute bottom-full mb-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cg-hero-bg text-white border border-white/15 px-2 py-0.5 text-[10px] font-semibold z-20 transition-opacity duration-150 ${
                              tooltipOpen ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                            }`}
                          >
                            {def.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Save Action */}
        <section aria-label="Guardar configuración" className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={handleSave}
            className="w-full rounded-full bg-cg-primary text-cg-on-primary py-3 px-5 text-[14px] font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-opacity cursor-pointer"
          >
            <Icon name="check" size={18} />
            <span>Guardar cambios</span>
          </button>
          {savedFeedback && (
            <p className="text-[12px] font-semibold text-cg-secondary text-center">
              Cambios aplicados en tu tarjeta de perfil.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
