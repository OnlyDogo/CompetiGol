import React from 'react';
import { CardThemeId, ProfileCustomization } from '../types';

export interface CardThemeOption {
  id: CardThemeId;
  name: string;
  isDark: boolean;
  topBar: boolean;
}

export const CARD_THEMES: CardThemeOption[] = [
  { id: 'clasico', name: 'Clásico Blanco', isDark: false, topBar: false },
  { id: 'mediocampo', name: 'Medio Campo', isDark: false, topBar: false },
  { id: 'nocturno', name: 'Estadio Nocturno', isDark: true, topBar: false },
  { id: 'tactico', name: 'Pizarra Táctica', isDark: false, topBar: true },
];

export const PLAYER_TITLES = [
  'Rey del Área',
  'Muro Humano',
  'Pulmón de Acero',
  'Playmaker',
  'Píe Furioso',
  'Navaja Suiza',
  'Comodín',
] as const;

export interface BadgeDef {
  id: string;
  label: string;
  renderIcon: () => React.ReactNode;
}

export const BADGE_CATALOG: Record<string, BadgeDef> = {
  debutante: {
    id: 'debutante',
    label: 'Debutante',
    renderIcon: () => (
      <>
        <circle cx="34" cy="29" r="9.5" stroke="#D6FC52" strokeWidth="2" />
        <polygon
          points="34,24.5 38.2,27.5 36.6,32.5 31.4,32.5 29.8,27.5"
          stroke="#D6FC52"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path d="M18 39L24 35M20 44L28 39" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  posicionado: {
    id: 'posicionado',
    label: 'Posicionado',
    renderIcon: () => (
      <>
        <rect x="20" y="34" width="5" height="10" rx="1.5" stroke="#D6FC52" strokeWidth="1.8" />
        <rect x="29.5" y="29" width="5" height="15" rx="1.5" stroke="#D6FC52" strokeWidth="1.8" />
        <rect x="39" y="23" width="5" height="21" rx="1.5" fill="#D6FC52" />
        <polygon points="32,15 35.5,19 32,23 28.5,19" fill="#D6FC52" />
      </>
    ),
  },
  verificado: {
    id: 'verificado',
    label: 'Verificado',
    renderIcon: () => (
      <>
        <path
          d="M32 18L21 22.5V31.5C21 38.6 25.7 44.8 32 47C38.3 44.8 43 38.6 43 31.5V22.5L32 18Z"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M26.5 32.5L30.5 36.5L38 28.5"
          stroke="#D6FC52"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  'primer-equipo': {
    id: 'primer-equipo',
    label: 'Primer equipo',
    renderIcon: () => (
      <>
        <path
          d="M24 21L28.5 19.5C29.5 21.2 34.5 21.2 35.5 19.5L40 21L45 26L41.5 30.5L39 28.5V44H25V28.5L22.5 30.5L19 26L24 21Z"
          stroke="#D6FC52"
          strokeWidth="1.9"
          strokeLinejoin="round"
        />
        <line x1="32" y1="26" x2="32" y2="44" stroke="#D6FC52" strokeWidth="1.6" strokeLinecap="round" />
      </>
    ),
  },
  fiel: {
    id: 'fiel',
    label: 'Fiel',
    renderIcon: () => (
      <>
        <path
          d="M32 17C32 17 42 25.5 42 34.5C42 40.3 37.5 45 32 45C26.5 45 22 40.3 22 34.5C22 30.2 24.5 26.8 26.2 25.2C26.5 28.4 28.5 29.8 28.5 29.8C28.5 29.8 28 23.5 32 17Z"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M32 33.5C34.2 35.5 35 38 33.8 40.2C32.8 41.8 31 41.8 30 40.2C28.8 38.2 29.8 35.5 32 33.5Z"
          fill="#D6FC52"
        />
      </>
    ),
  },
  'siempre-presente': {
    id: 'siempre-presente',
    label: 'Siempre presente',
    renderIcon: () => (
      <polygon
        points="34,17 22,34 31,34 29,47 42,29 33,29"
        stroke="#D6FC52"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    ),
  },
  puntual: {
    id: 'puntual',
    label: 'Puntual',
    renderIcon: () => (
      <>
        <line x1="29" y1="18" x2="35" y2="18" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" />
        <line x1="32" y1="18" x2="32" y2="21.5" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" />
        <circle cx="32" cy="34" r="11.5" stroke="#D6FC52" strokeWidth="2" />
        <path
          d="M32 27.5V34L36.5 36.5"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  'honor-rival': {
    id: 'honor-rival',
    label: 'Honor al rival',
    renderIcon: () => (
      <>
        <path
          d="M18 33L24 27L29.5 31L36 25.5L46 33"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 36L28 41.5L32 38L36 41.5L42 36"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="20" r="2" fill="#D6FC52" />
      </>
    ),
  },
  'buen-companero': {
    id: 'buen-companero',
    label: 'Buen compañero',
    renderIcon: () => (
      <>
        <polygon
          points="32,16 33.8,20 38,20.5 34.8,23.3 35.7,27.5 32,25.3 28.3,27.5 29.2,23.3 26,20.5 30.2,20"
          fill="#D6FC52"
        />
        <circle cx="24" cy="33" r="3" stroke="#D6FC52" strokeWidth="1.8" />
        <path
          d="M18.5 43C18.5 39.8 21 38 24 38C27 38 29.5 39.8 29.5 43"
          stroke="#D6FC52"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="40" cy="33" r="3" stroke="#D6FC52" strokeWidth="1.8" />
        <path
          d="M34.5 43C34.5 39.8 37 38 40 38C43 38 45.5 39.8 45.5 43"
          stroke="#D6FC52"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </>
    ),
  },
  'buen-anfitrion': {
    id: 'buen-anfitrion',
    label: 'Buen anfitrión',
    renderIcon: () => (
      <>
        <path
          d="M21 30H38.5C41.5 30 44 32.5 44 35.5C44 38.8 41.3 41.5 38 41.5C35.2 41.5 32.9 39.5 32.2 36.8H21V30Z"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="38" cy="35.5" r="2" fill="#D6FC52" />
        <path d="M29 24.5L29 27M34 23L33 26.5M24 23L25 26.5" stroke="#D6FC52" strokeWidth="1.8" strokeLinecap="round" />
      </>
    ),
  },
  'liga-alcanzada': {
    id: 'liga-alcanzada',
    label: 'Liga alcanzada',
    renderIcon: () => (
      <>
        <path d="M23 23L27.5 26L32 20L36.5 26L41 23V28.5H23V23Z" fill="#D6FC52" />
        <path
          d="M22 30H42V35.5C42 41 37.5 45.2 32 47C26.5 45.2 22 41 22 35.5V30Z"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M27.5 36.5L32 40.5L36.5 36.5"
          stroke="#D6FC52"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  ascenso: {
    id: 'ascenso',
    label: 'Ascenso',
    renderIcon: () => (
      <>
        <path
          d="M22 31L32 20L42 31"
          stroke="#D6FC52"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 39L32 30L40 39"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line x1="22" y1="45" x2="42" y2="45" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  racha: {
    id: 'racha',
    label: 'Racha ganadora',
    renderIcon: () => (
      <>
        <path
          d="M20 35L26 42L32 35M32 35L38 42L44 35"
          stroke="#D6FC52"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24 22L32 31L40 22"
          stroke="#D6FC52"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="18.5" r="2" fill="#D6FC52" />
      </>
    ),
  },
  figura: {
    id: 'figura',
    label: 'Figura',
    renderIcon: () => (
      <>
        <polygon
          points="32,19 35.5,27 44,28 37.8,33.8 39.4,42.2 32,38 24.6,42.2 26.2,33.8 20,28 28.5,27"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="32" cy="31.5" r="2.8" fill="#D6FC52" />
      </>
    ),
  },
  invicto: {
    id: 'invicto',
    label: 'Invicto',
    renderIcon: () => (
      <>
        <path
          d="M32 18L21 22.5V32C21 39 25.8 44.8 32 47C38.2 44.8 43 39 43 32V22.5L32 18Z"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="28.5" y="26.5" width="7" height="11" rx="3.5" stroke="#D6FC52" strokeWidth="2" />
      </>
    ),
  },
  fundador: {
    id: 'fundador',
    label: 'Fundador',
    renderIcon: () => (
      <>
        <line x1="25" y1="19" x2="25" y2="45" stroke="#D6FC52" strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M25 20H42L38 26.5L42 33H25"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M19 45H31" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
  reclutador: {
    id: 'reclutador',
    label: 'Reclutador',
    renderIcon: () => (
      <>
        <circle cx="29" cy="24" r="3.5" stroke="#D6FC52" strokeWidth="1.9" />
        <path
          d="M21 37C21 33 24.5 30.5 29 30.5C33.5 30.5 37 33 37 37"
          stroke="#D6FC52"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <path d="M41 25V33M37 29H45" stroke="#D6FC52" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="24" cy="43" r="2" fill="#D6FC52" />
        <circle cx="32" cy="43" r="2" fill="#D6FC52" />
        <circle cx="40" cy="43" r="2" fill="#D6FC52" />
      </>
    ),
  },
  'plantel-completo': {
    id: 'plantel-completo',
    label: 'Plantel completo',
    renderIcon: () => (
      <>
        <circle cx="32" cy="32" r="11" stroke="#D6FC52" strokeWidth="1.6" strokeOpacity="0.5" />
        <circle cx="32" cy="32" r="2.8" fill="#D6FC52" />
        <circle cx="32" cy="21" r="2.4" fill="#D6FC52" />
        <circle cx="41.5" cy="26.5" r="2.4" fill="#D6FC52" />
        <circle cx="41.5" cy="37.5" r="2.4" fill="#D6FC52" />
        <circle cx="32" cy="43" r="2.4" fill="#D6FC52" />
        <circle cx="22.5" cy="37.5" r="2.4" fill="#D6FC52" />
        <circle cx="22.5" cy="26.5" r="2.4" fill="#D6FC52" />
      </>
    ),
  },
  raiz: {
    id: 'raiz',
    label: 'Raíz',
    renderIcon: () => (
      <>
        <circle cx="32" cy="24" r="5" stroke="#D6FC52" strokeWidth="2" />
        <line x1="32" y1="29" x2="32" y2="39" stroke="#D6FC52" strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M32 35C27 37 23.5 41 21 45M32 35C37 37 40.5 41 43 45M32 39L32 46"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </>
    ),
  },
  'debut-copa': {
    id: 'debut-copa',
    label: 'Debut en copa',
    renderIcon: () => (
      <>
        <path
          d="M24 21H40V28C40 32.5 36.5 36 32 36C27.5 36 24 32.5 24 28V21Z"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M24 23H20V26.5C20 28.5 21.8 30 24 30M40 23H44V26.5C44 28.5 42.2 30 40 30"
          stroke="#D6FC52"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <line x1="32" y1="36" x2="32" y2="42" stroke="#D6FC52" strokeWidth="2" />
        <line x1="26" y1="43" x2="38" y2="43" stroke="#D6FC52" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
  finalista: {
    id: 'finalista',
    label: 'Finalista',
    renderIcon: () => (
      <>
        <path
          d="M19 22H26V32H19M19 42H26V32M26 32H34"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="32" r="5.5" stroke="#D6FC52" strokeWidth="2" />
        <circle cx="40" cy="32" r="2" fill="#D6FC52" />
      </>
    ),
  },
  'campeon-copa': {
    id: 'campeon-copa',
    label: 'Campeón de copa',
    renderIcon: () => (
      <>
        <path
          d="M23 22H41V29C41 34 37 38 32 38C27 38 23 34 23 29V22Z"
          fill="#D6FC52"
          fillOpacity="0.2"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M23 24H19V27.5C19 29.8 20.8 31.5 23 31.5M41 24H45V27.5C45 29.8 43.2 31.5 41 31.5"
          stroke="#D6FC52"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <polygon
          points="32,25 33.4,28.2 36.8,28.6 34.2,30.9 35,34.2 32,32.5 29,34.2 29.8,30.9 27.2,28.6 30.6,28.2"
          fill="#D6FC52"
        />
        <line x1="32" y1="38" x2="32" y2="43" stroke="#D6FC52" strokeWidth="2" />
        <line x1="25" y1="44" x2="39" y2="44" stroke="#D6FC52" strokeWidth="2.2" strokeLinecap="round" />
      </>
    ),
  },
  salvador: {
    id: 'salvador',
    label: 'Salvador',
    renderIcon: () => (
      <>
        <circle cx="32" cy="32" r="11" stroke="#D6FC52" strokeWidth="2" strokeDasharray="4 2.5" />
        <path d="M24 32H30M27 29V35" stroke="#D6FC52" strokeWidth="2.2" strokeLinecap="round" />
        <path
          d="M35 28L38 26.5V37.5"
          stroke="#D6FC52"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  'cazador-rivales': {
    id: 'cazador-rivales',
    label: 'Cazador de rivales',
    renderIcon: () => (
      <>
        <circle cx="32" cy="32" r="10.5" stroke="#D6FC52" strokeWidth="2" />
        <circle cx="32" cy="32" r="3" fill="#D6FC52" />
        <path d="M32 17V23M32 41V47M17 32H23M41 32H47" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" />
      </>
    ),
  },
};

export const BADGE_CATEGORIES: { name: string; badges: string[] }[] = [
  { name: 'Primeros pasos', badges: ['debutante', 'posicionado', 'verificado', 'primer-equipo'] },
  { name: 'Constancia', badges: ['fiel', 'siempre-presente', 'puntual'] },
  { name: 'Juego limpio', badges: ['honor-rival', 'buen-companero', 'buen-anfitrion'] },
  { name: 'Competencia', badges: ['liga-alcanzada', 'ascenso', 'racha', 'figura', 'invicto'] },
  { name: 'Equipo', badges: ['fundador', 'reclutador', 'plantel-completo', 'raiz'] },
  { name: 'Torneos', badges: ['debut-copa', 'finalista', 'campeon-copa'] },
  { name: 'Comunidad', badges: ['salvador', 'cazador-rivales'] },
];

export const DEFAULT_PROFILE_CUSTOMIZATION: ProfileCustomization = {
  bg: 'clasico',
  title: 'Playmaker',
  badges: ['debutante', 'siempre-presente', 'figura'],
};

export function getCardTheme(id: CardThemeId): CardThemeOption {
  return CARD_THEMES.find((t) => t.id === id) || CARD_THEMES[0];
}

export function ProfileBadgeHex({
  badgeId,
  className = 'w-11 h-11',
}: {
  badgeId: string;
  className?: string;
}) {
  const def = BADGE_CATALOG[badgeId] || BADGE_CATALOG.debutante;
  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      <polygon
        points="32,3 57,17.5 57,46.5 32,61 7,46.5 7,17.5"
        fill="#132A1E"
        stroke="#D6FC52"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polygon
        points="32,7.5 53,19.8 53,44.2 32,56.5 11,44.2 11,19.8"
        stroke="#D6FC52"
        strokeOpacity="0.25"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {def.renderIcon()}
    </svg>
  );
}

export function ProfileCardBackgroundArt({ themeId }: { themeId: CardThemeId }) {
  if (themeId === 'mediocampo') {
    return (
      <div
        className="pointer-events-none select-none absolute inset-0 text-cg-secondary opacity-15"
        aria-hidden="true"
      >
        <svg viewBox="0 0 350 280" fill="none" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <line x1="175" y1="0" x2="175" y2="280" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="175" cy="140" r="54" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="175" cy="140" r="3" fill="currentColor" />
          <rect x="4" y="76" width="34" height="128" stroke="currentColor" strokeWidth="1.2" />
          <rect x="312" y="76" width="34" height="128" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }
  if (themeId === 'nocturno') {
    return (
      <div
        className="pointer-events-none select-none absolute inset-0 opacity-15"
        aria-hidden="true"
      >
        <svg viewBox="0 0 350 280" fill="none" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
          <path d="M0 0L130 280M350 0L220 280" stroke="#D6FC52" strokeWidth="1.4" />
          <circle cx="175" cy="280" r="95" stroke="#D6FC52" strokeWidth="1.5" strokeDasharray="5 5" />
        </svg>
      </div>
    );
  }
  if (themeId === 'tactico') {
    return (
      <>
        <div
          className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-cg-secondary-container"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none select-none absolute inset-0 text-cg-on-surface opacity-15"
          aria-hidden="true"
        >
          <svg viewBox="0 0 350 280" fill="none" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
            <path
              d="M36 226Q115 74 185 138T310 66"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeDasharray="5 5"
            />
            <circle cx="36" cy="226" r="7" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M302 58L318 74M318 58L302 74"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <circle cx="185" cy="138" r="4" fill="currentColor" />
          </svg>
        </div>
      </>
    );
  }
  return (
    <div
      className="pointer-events-none select-none absolute inset-0 text-cg-outline-variant opacity-60"
      aria-hidden="true"
    >
      <svg viewBox="0 0 350 280" fill="none" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <rect x="10" y="10" width="330" height="260" rx="10" stroke="currentColor" strokeWidth="1" />
      </svg>
    </div>
  );
}
