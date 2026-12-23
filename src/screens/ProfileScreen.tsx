import React, { useEffect, useState } from 'react';
import { AppShell } from '../components/layout/AppShell';
import { Icon, LeagueEmblem, PitchCenterWatermark } from '../components/ui/Icons';
import { useApp } from '../context/AppContext';
import {
  BADGE_CATALOG,
  getCardTheme,
  ProfileBadgeHex,
  ProfileCardBackgroundArt,
} from '../data/profileCustomization';
import { getLeagueInfo } from '../data/seedData';
import { Position } from '../types';

const POSITIONS: Position[] = ['Arquero', 'Defensa', 'Mediocampista', 'Delantero'];

function maskValue(value: string, visible: boolean, fallback: string) {
  if (!value) return 'No registrado';
  if (visible) return value;
  return fallback;
}

export function ProfileScreen() {
  const {
    profile,
    privateUser,
    myTeam,
    user,
    profileCustomization,
    updateProfileData,
    navigate,
  } = useApp();

  const [verifyCardOpen, setVerifyCardOpen] = useState(false);
  const [verifyOpen, setVerifyOpen] = useState(false);
  const [privateDataOpen, setPrivateDataOpen] = useState(false);
  const [activeBadgeTooltip, setActiveBadgeTooltip] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const dismiss = () => setActiveBadgeTooltip(null);
    window.addEventListener('click', dismiss);
    return () => window.removeEventListener('click', dismiss);
  }, []);

  const [username, setUsername] = useState(profile.username);
  const [fullName, setFullName] = useState(privateUser.fullName);
  const [rut, setRut] = useState(privateUser.rut || '');
  const [comuna, setComuna] = useState(privateUser.comuna || profile.city);
  const [phone, setPhone] = useState(privateUser.phone || '');
  const [position, setPosition] = useState<Position>(profile.position);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const leagueInfo = getLeagueInfo(profile.points, profile.league);
  const isUnranked = leagueInfo.name === 'Sin liga';

  const startEditing = () => {
    setUsername(profile.username);
    setFullName(privateUser.fullName);
    setRut(privateUser.rut || '');
    setComuna(privateUser.comuna || profile.city);
    setPhone(privateUser.phone || '');
    setPosition(profile.position);
    setProfileError(null);
    setPrivateDataOpen(true);
    setEditing(true);
    setRevealed(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingProfile) return;
    setSavingProfile(true);
    setProfileError(null);
    const res = await updateProfileData({ username, fullName, rut, comuna, phone, position });
    setSavingProfile(false);
    if (!res.ok) {
      setProfileError(res.message || 'No se pudieron guardar los cambios.');
      return;
    }
    setEditing(false);
  };

  const nextLeagueLabel = (() => {
    if (isUnranked) return 'Juega tu primer partido para sumar puntos';
    if (leagueInfo.remaining <= 0) return 'Estás en el máximo rango de la temporada';
    return `Faltan ${leagueInfo.remaining.toLocaleString('es-CL')} pts para ascender`;
  })();

  const cardTheme = getCardTheme(profileCustomization.bg);
  const isNocturno = cardTheme.isDark;
  const teamLabel = myTeam.id ? myTeam.name : profile.teamName || 'Sin club';
  const identityCardClass = isNocturno
    ? 'relative overflow-hidden rounded-[16px] bg-cg-hero-bg border border-white/10 p-5 flex flex-col items-center text-center gap-4'
    : profileCustomization.bg === 'mediocampo'
      ? 'relative overflow-hidden rounded-[16px] bg-cg-surface-low border border-cg-outline-variant p-5 flex flex-col items-center text-center gap-4'
      : 'relative overflow-hidden rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col items-center text-center gap-4';

  return (
    <AppShell activeTab="profile">
      <div className="px-5 pt-5 flex flex-col gap-6">
        {/* Top App Header */}
        <header className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5 min-w-0">
            <span className="text-[12px] font-semibold text-cg-on-surface-variant">
              CompetiGol
            </span>
            <h1 className="font-headline text-[20px] leading-[26px] font-semibold text-cg-on-surface truncate">
              Mi perfil
            </h1>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('edit-profile')}
              aria-label="Personalizar perfil"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface transition-colors hover:bg-cg-surface-low shrink-0 cursor-pointer"
            >
              <Icon name="edit" size={20} />
            </button>
            <button
              type="button"
              onClick={() => navigate('settings')}
              aria-label="Configuración de perfil"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-cg-surface-lowest border border-cg-outline-variant text-cg-on-surface transition-colors hover:bg-cg-surface-low shrink-0 cursor-pointer"
            >
              <Icon name="settings" size={20} />
            </button>
          </div>
        </header>

        {/* Centered Player Identity Card */}
        <section aria-label="Identidad del jugador" className="flex flex-col gap-3">
          <article className={identityCardClass}>
            <ProfileCardBackgroundArt themeId={profileCustomization.bg} />

            <div className="relative z-10 flex flex-col items-center gap-4 w-full">
              <div
                className={`w-20 h-20 rounded-full flex items-center justify-center shrink-0 ${
                  isNocturno
                    ? 'bg-cg-hero-accent text-[#131F18]'
                    : 'bg-cg-hero-bg text-cg-hero-accent border border-cg-hero-accent/30'
                }`}
              >
                <span className="font-headline text-[28px] leading-none font-bold">
                  {profile.initials}
                </span>
              </div>

              <div className="flex flex-col items-center gap-1 min-w-0 max-w-full">
                <div className="flex items-center justify-center gap-2 flex-wrap">
                  <h2
                    className={`font-headline text-[28px] leading-[34px] font-bold tracking-[-0.4px] ${
                      isNocturno ? 'text-white' : 'text-cg-on-surface'
                    }`}
                  >
                    {profile.username}
                  </h2>
                  <button
                    type="button"
                    aria-expanded={verifyCardOpen}
                    aria-label={
                      profile.verified
                        ? 'Perfil verificado, mostrar estado'
                        : 'Cuenta no verificada, mostrar estado'
                    }
                    onClick={() => {
                      setVerifyCardOpen((prev) => {
                        if (prev) setVerifyOpen(false);
                        return !prev;
                      });
                    }}
                    className={`inline-flex items-center gap-1 rounded-[10px] px-2 py-0.5 text-[11px] font-semibold shrink-0 transition-opacity hover:opacity-90 cursor-pointer border ${
                      profile.verified
                        ? 'bg-cg-secondary-container text-cg-on-secondary-container border-cg-secondary/20'
                        : isNocturno
                          ? 'bg-white/10 text-white/90 border-white/20'
                          : 'bg-cg-surface-container text-cg-on-surface-variant border-cg-outline-variant'
                    }`}
                  >
                    <Icon
                      name={profile.verified ? 'verified' : 'gpp_maybe'}
                      size={14}
                      filled={profile.verified}
                    />
                    <span>{profile.verified ? 'Verificado' : 'Sin verificar'}</span>
                  </button>
                </div>
                <span
                  className={`text-[14px] leading-[20px] ${
                    isNocturno ? 'text-white/80' : 'text-cg-on-surface-variant'
                  }`}
                >
                  {profile.city} · {profile.position}
                </span>
              </div>

              {/* Team & Equipped Title Pills */}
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
                  <span className="font-mono text-[12px] font-semibold">
                    {profileCustomization.title}
                  </span>
                </div>
              </div>

              {/* 3-Badge Showcase Bar */}
              <div
                className={`w-full pt-3 border-t flex flex-col gap-2.5 ${
                  isNocturno ? 'border-white/15' : 'border-cg-outline-variant/60'
                }`}
              >
                <span
                  className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${
                    isNocturno ? 'text-white/75' : 'text-cg-on-surface-variant'
                  }`}
                >
                  Insignias destacadas
                </span>
                <div className="grid grid-cols-3 gap-2 justify-items-center">
                  {profileCustomization.badges.map((badgeId, slotIdx) => {
                    const def = BADGE_CATALOG[badgeId] || BADGE_CATALOG.debutante;
                    const tooltipOpen = activeBadgeTooltip === slotIdx;
                    return (
                      <button
                        key={`${slotIdx}-${badgeId}`}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveBadgeTooltip((curr) => (curr === slotIdx ? null : slotIdx));
                        }}
                        aria-label={`Insignia: ${def.label}`}
                        className="group relative flex flex-col items-center justify-center p-1 rounded-[12px] cursor-pointer"
                      >
                        <ProfileBadgeHex
                          badgeId={badgeId}
                          className="w-12 h-12 transition-transform duration-150 group-hover:scale-105"
                        />
                        <span
                          className={`pointer-events-none absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-cg-hero-bg text-white border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold z-20 transition-all duration-150 ${
                            tooltipOpen
                              ? 'opacity-100 scale-100'
                              : 'opacity-0 scale-95 group-hover:opacity-100 group-hover:scale-100'
                          }`}
                        >
                          {def.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </article>
        </section>

        {/* Verification Status Card (toggled by compact badge beside username) */}
        {verifyCardOpen && (
          <section
            aria-labelledby="verification-heading"
            className="cg-toast-enter flex flex-col gap-3"
          >
            <div
              className={`rounded-[16px] p-4 flex items-center justify-between gap-3 ${
                profile.verified
                  ? 'bg-cg-secondary-container text-cg-on-secondary-container'
                  : 'bg-cg-surface-container text-cg-on-surface border border-cg-outline-variant'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <Icon
                  name={profile.verified ? 'verified_user' : 'gpp_maybe'}
                  size={24}
                  filled={profile.verified}
                  className="shrink-0"
                />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <h2 id="verification-heading" className="text-[16px] leading-[22px] font-semibold">
                    {profile.verified ? 'Perfil verificado' : 'Cuenta no verificada'}
                  </h2>
                  <p className="text-[12px] leading-[16px] opacity-90">
                    {profile.verified
                      ? 'Cédula y selfie al día para partidos abiertos'
                      : 'Completa tus datos personales para verificar tu cuenta'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVerifyOpen((o) => !o)}
                className="shrink-0 rounded-full bg-cg-surface-lowest text-cg-on-surface border border-cg-outline-variant px-3 py-1.5 text-[12px] font-semibold transition-colors hover:bg-cg-surface-low cursor-pointer whitespace-nowrap"
              >
                {verifyOpen ? 'Ocultar' : 'Ver estado'}
              </button>
            </div>

            {verifyOpen && (
              <div className="cg-toast-enter rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-3">
                <dl className="flex flex-col gap-2 text-[13px]">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-cg-on-surface-variant">Correo electrónico</dt>
                    <dd className="font-semibold text-cg-on-surface">
                      {user?.emailVerified ? 'Confirmado' : 'Pendiente'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-cg-on-surface-variant">Verificación oficial</dt>
                    <dd className="font-mono text-[12px] font-semibold text-cg-secondary">
                      {profile.verified ? 'Activo' : 'Sin verificar'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-cg-on-surface-variant">Identidad (RUT)</dt>
                    <dd className="font-semibold text-cg-on-surface">
                      {privateUser.rut ? 'Registrado' : 'Pendiente'}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-cg-on-surface-variant">Reputación mínima</dt>
                    <dd className="font-mono text-[12px] font-semibold tabular-nums text-cg-on-surface">
                      {profile.reputation.toFixed(1)} / 5.0
                    </dd>
                  </div>
                </dl>
                <button
                  type="button"
                  onClick={startEditing}
                  className="w-full inline-flex items-center justify-center rounded-full bg-cg-surface-lowest text-cg-on-surface border border-cg-outline-variant px-5 py-2 text-[12px] font-semibold transition-colors hover:bg-cg-surface-low cursor-pointer"
                >
                  Actualizar datos de identidad
                </button>
              </div>
            )}
          </section>
        )}

        {/* Ranked Tier Card */}
        <section aria-labelledby="ranked-heading" className="flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="ranked-heading"
              className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
            >
              Nivel de clasificatoria
            </h2>
            <span className="font-mono text-[12px] font-medium tabular-nums text-cg-secondary">
              Temporada {new Date().getFullYear()}
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate('rankings')}
            className="text-left relative overflow-hidden rounded-[20px] bg-cg-hero-bg text-cg-hero-fg border border-white/10 p-5 flex flex-col gap-4 cursor-pointer hover:opacity-95 transition-opacity"
          >
            <PitchCenterWatermark />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-xl bg-cg-hero-track border border-cg-hero-accent/30 flex items-center justify-center shrink-0">
                  <LeagueEmblem tier={leagueInfo.tier} className="w-10 h-10" />
                </div>
                <div className="flex flex-col gap-0.5 min-w-0">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-cg-hero-accent">
                    Tu liga actual
                  </span>
                  <h3 className="font-headline text-[26px] leading-[32px] font-bold text-white truncate">
                    {isUnranked ? 'Sin liga' : `Liga ${leagueInfo.name}`}
                  </h3>
                  <span className="text-[12px] font-semibold text-white/80 truncate">
                    {profile.matchesPlayed >= 3
                      ? 'Posicionamiento completado'
                      : `Posicionamiento (${profile.matchesPlayed}/3)`}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-0.5 shrink-0">
                <span className="font-mono text-[24px] leading-[30px] font-bold tabular-nums text-cg-hero-accent">
                  {profile.points.toLocaleString('es-CL')}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-white/80">
                  Puntos
                </span>
              </div>
            </div>

            <div className="relative z-10 flex flex-col gap-1.5">
              <div className="w-full h-2.5 rounded-full bg-cg-hero-track overflow-hidden">
                <div
                  className="h-full rounded-full bg-cg-hero-accent transition-all duration-300"
                  style={{
                    width: `${
                      leagueInfo.progress <= 0 ? 0 : Math.min(100, Math.max(4, leagueInfo.progress))
                    }%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-[12px] font-semibold text-white/85 truncate">
                  {nextLeagueLabel}
                </span>
                <span className="font-mono text-[12px] font-medium tabular-nums text-cg-hero-accent shrink-0">
                  Meta: {leagueInfo.nextTarget.toLocaleString('es-CL')} pts
                </span>
              </div>
            </div>
          </button>
        </section>

        {/* Stats Grid */}
        <section aria-labelledby="stats-heading" className="flex flex-col gap-3">
          <h2
            id="stats-heading"
            className="font-headline text-[20px] leading-[26px] font-semibold tracking-[-0.2px] text-cg-on-surface"
          >
            Estadísticas
          </h2>
          <div className="grid grid-cols-3 gap-3 items-stretch">
            <div className="h-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-1">
              <span className="font-mono text-[20px] leading-[26px] font-semibold tabular-nums text-cg-on-surface">
                {profile.matchesPlayed}
              </span>
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">Partidos</span>
            </div>
            <div className="h-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-1">
              <span className="font-mono text-[20px] leading-[26px] font-semibold tabular-nums text-cg-secondary">
                {profile.reputation.toFixed(1)}
              </span>
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Reputación
              </span>
            </div>
            <div className="h-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex flex-col gap-1">
              <span className="font-mono text-[20px] leading-[26px] font-semibold tabular-nums text-cg-on-surface">
                {profile.attendanceRate}%
              </span>
              <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                Asistencia
              </span>
            </div>
          </div>
        </section>

        {/* Private Personal Data (Collapsible) */}
        <section aria-labelledby="private-data-heading" className="flex flex-col gap-3">
          <button
            type="button"
            aria-expanded={privateDataOpen}
            onClick={() => setPrivateDataOpen((open) => !open)}
            className="w-full rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-4 flex items-center justify-between gap-3 transition-colors hover:bg-cg-surface-low cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Icon name="lock" size={20} className="text-cg-primary shrink-0" />
              <span
                id="private-data-heading"
                className="font-headline text-[16px] leading-[22px] font-semibold text-cg-on-surface"
              >
                Datos personales
              </span>
            </div>
            <div className="flex items-center gap-1 text-cg-on-surface-variant shrink-0">
              <span className="text-[12px] font-semibold">
                {privateDataOpen ? 'Ocultar' : 'Ver datos'}
              </span>
              <Icon name={privateDataOpen ? 'expand_less' : 'expand_more'} size={20} />
            </div>
          </button>

          {privateDataOpen && (
          <article className="cg-toast-enter rounded-[16px] bg-cg-surface-lowest border border-cg-outline-variant p-5 flex flex-col gap-4">
            <p className="text-[13px] leading-[19px] text-cg-on-surface-variant">
              El perfil público solo muestra tu apodo e insignia. Tu nombre completo se comparte
              únicamente con el capitán cuando solicitas entrar a un partido abierto.
            </p>

            {editing ? (
              <form
                onSubmit={(e) => void handleSave(e)}
                className="flex flex-col gap-3 pt-3 border-t border-cg-surface-low"
              >
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Apodo público (@)
                  </span>
                  <input
                    type="text"
                    maxLength={24}
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value.replace(/\s+/g, ''));
                      if (profileError) setProfileError(null);
                    }}
                    placeholder="@TuApodo"
                    className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface"
                  />
                  <span className="text-[11px] text-cg-on-surface-variant">
                    Debe ser único para que tus amigos te encuentren fácilmente.
                  </span>
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Nombre completo
                  </span>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Cédula (RUT)
                  </span>
                  <input
                    type="text"
                    value={rut}
                    onChange={(e) => setRut(e.target.value)}
                    placeholder="19.482.310-K"
                    className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] font-mono text-cg-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Comuna
                  </span>
                  <input
                    type="text"
                    value={comuna}
                    onChange={(e) => setComuna(e.target.value)}
                    className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Teléfono
                  </span>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+56 9 8412 3390"
                    className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] font-mono text-cg-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-semibold text-cg-on-surface-variant">
                    Posición principal
                  </span>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as Position)}
                    className="w-full rounded-[8px] bg-cg-surface-low border border-cg-outline-variant px-3 py-2 text-[14px] text-cg-on-surface"
                  >
                    {POSITIONS.map((pos) => (
                      <option key={pos} value={pos}>
                        {pos}
                      </option>
                    ))}
                  </select>
                </label>

                {profileError && (
                  <div
                    role="alert"
                    className="rounded-[8px] bg-cg-error-container/70 text-cg-on-error-container px-3 py-2 flex items-center gap-2 text-[12px] font-semibold"
                  >
                    <Icon name="error" size={16} filled />
                    <span>{profileError}</span>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={savingProfile}
                    onClick={() => {
                      setEditing(false);
                      setProfileError(null);
                    }}
                    className="rounded-full bg-cg-surface-low border border-cg-outline-variant text-cg-on-surface py-2.5 text-[13px] font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="rounded-full bg-cg-primary text-cg-on-primary py-2.5 text-[13px] font-semibold disabled:opacity-60 cursor-pointer"
                  >
                    {savingProfile ? 'Guardando...' : 'Guardar cambios'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                <dl className="flex flex-col gap-3 pt-3 border-t border-cg-surface-low">
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[12px] font-semibold text-cg-on-surface-variant">
                      Nombre completo
                    </dt>
                    <dd className="text-[14px] text-cg-on-surface text-right">
                      {maskValue(privateUser.fullName, revealed, '•••••• ••••••')}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[12px] font-semibold text-cg-on-surface-variant">
                      Cédula (RUT)
                    </dt>
                    <dd className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface text-right">
                      {maskValue(privateUser.rut || '', revealed, '••.•••.•••-•')}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[12px] font-semibold text-cg-on-surface-variant">Comuna</dt>
                    <dd className="text-[14px] text-cg-on-surface text-right">
                      {privateUser.comuna || profile.city}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt className="text-[12px] font-semibold text-cg-on-surface-variant">
                      Teléfono
                    </dt>
                    <dd className="font-mono text-[12px] font-medium tabular-nums text-cg-on-surface text-right">
                      {maskValue(privateUser.phone || '', revealed, '+56 9 •••• ••••')}
                    </dd>
                  </div>
                </dl>

                <footer className="pt-3 border-t border-cg-surface-low flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setRevealed((r) => !r)}
                    className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-cg-secondary hover:underline cursor-pointer"
                  >
                    <Icon name={revealed ? 'visibility_off' : 'visibility'} size={16} />
                    <span>
                      {revealed ? 'Ocultar datos sensibles' : 'Mostrar datos sensibles'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={startEditing}
                    className="text-[12px] font-semibold text-cg-on-surface-variant hover:text-cg-on-surface cursor-pointer"
                  >
                    Editar
                  </button>
                </footer>
              </>
            )}
          </article>
          )}
        </section>
      </div>
    </AppShell>
  );
}
