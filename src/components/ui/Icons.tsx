import React from 'react';

export function Icon({
  name,
  className = '',
  filled = false,
  size,
  label,
}: {
  name: string;
  className?: string;
  filled?: boolean;
  size?: number;
  label?: string;
}) {
  return (
    <span
      className={`material-symbols-outlined ${filled ? 'ms-filled' : ''} ${className}`}
      style={size ? { fontSize: `${size}px` } : undefined}
      aria-hidden={label ? undefined : true}
      aria-label={label}
    >
      {name}
    </span>
  );
}

export function BrandCrest({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} fill="none" aria-hidden="true">
      <path
        d="M18 3L5 8.5V17.5C5 25.4 10.5 31.8 18 34C25.5 31.8 31 25.4 31 17.5V8.5L18 3Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="17.5" r="5.5" stroke="currentColor" strokeWidth="2" />
      <path
        d="M18 12V14.5M18 20.5V23M12.5 17.5H15M21 17.5H23.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function TeamShield({
  acronym,
  variant = 'primary',
  size = 'md',
}: {
  acronym: string;
  variant?: 'primary' | 'lime' | 'secondary' | 'muted';
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims =
    size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-11 h-11' : 'w-16 h-16';
  const textClass =
    size === 'lg'
      ? 'text-[19px]'
      : size === 'sm'
        ? 'text-[11px]'
        : 'text-[14px]';
  const colorClass =
    variant === 'lime'
      ? 'text-cg-tertiary'
      : variant === 'secondary'
        ? 'text-cg-secondary'
        : variant === 'muted'
          ? 'text-cg-surface-container'
          : 'text-cg-primary';
  const fgClass =
    variant === 'lime'
      ? 'text-cg-on-tertiary'
      : variant === 'secondary'
        ? 'text-cg-on-secondary'
        : variant === 'muted'
          ? 'text-cg-on-surface-variant'
          : 'text-cg-on-primary';

  return (
    <div className={`relative ${dims} flex items-center justify-center shrink-0`}>
      <svg viewBox="0 0 64 64" className={`${dims} ${colorClass}`} aria-hidden="true">
        <path
          d="M32 4L10 12v18c0 14.4 9.4 27.6 22 31.6C44.6 57.6 54 44.4 54 30V12L32 4z"
          fill="currentColor"
        />
        {size !== 'sm' && (
          <path
            d="M32 10L16 16v14c0 11 7.1 21.1 16 24.4 8.9-3.3 16-13.4 16-24.4V16L32 10z"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="opacity-30"
          />
        )}
      </svg>
      <span className={`absolute font-mono font-semibold tracking-wider ${textClass} ${fgClass}`}>
        {acronym}
      </span>
    </div>
  );
}

export const CREST_SHAPE_PATHS: Record<
  'classic' | 'hexagon' | 'crown' | 'circle',
  { label: string; code: string; outer: string; inner: string; thumb: string }
> = {
  classic: {
    label: 'Clásico',
    code: 'c',
    outer: 'M32 4L10 12v18c0 14.4 9.4 27.6 22 31.6C44.6 57.6 54 44.4 54 30V12L32 4z',
    inner: 'M32 10L16 16v14c0 11 7.1 21.1 16 24.4 8.9-3.3 16-13.4 16-24.4V16L32 10z',
    thumb: 'M16 2L5 6v9c0 7.2 4.7 13.8 11 15.8C22.3 28.8 27 22.2 27 15V6L16 2z',
  },
  hexagon: {
    label: 'Hexágono',
    code: 'h',
    outer: 'M32 4L56 18v28L32 60 8 46V18L32 4z',
    inner: 'M32 10L50 20.5v23L32 54 14 43.5v-23L32 10z',
    thumb: 'M16 2L28 9v14l-12 7L4 23V9l12-7z',
  },
  crown: {
    label: 'Corona',
    code: 'k',
    outer: 'M10 12l10 6 12-10 12 10 10-6v20c0 13-9 24-22 28C19 56 10 45 10 32V12z',
    inner: 'M16 19l8 4 8-7 8 7 8-4v13c0 9.5-6.5 17.5-16 20.5C22.5 49.5 16 41.5 16 32V19z',
    thumb: 'M5 6l5 3 6-5 6 5 5-3v10c0 6.5-4.5 12-11 14C9.5 28 5 22.5 5 16V6z',
  },
  circle: {
    label: 'Circular',
    code: 'o',
    outer: 'M32 6a26 26 0 1 0 0 52 26 26 0 1 0 0-52z',
    inner: 'M32 12a20 20 0 1 0 0 40 20 20 0 1 0 0-40z',
    thumb: 'M16 3a13 13 0 1 0 0 26 13 13 0 1 0 0-26z',
  },
};

export type CrestShapeId = keyof typeof CREST_SHAPE_PATHS;

export function encodeTeamColor(shape: CrestShapeId, fill: string, stroke: string): string {
  const code = CREST_SHAPE_PATHS[shape].code;
  const f = fill.replace('#', '').slice(0, 6).toUpperCase();
  const s = stroke.replace('#', '').slice(0, 6).toUpperCase();
  return `${code}|${f}|${s}`;
}

export function parseTeamColor(raw?: string): {
  shape: CrestShapeId;
  fill: string;
  stroke: string;
} {
  if (raw && raw.includes('|')) {
    const [code, f, s] = raw.split('|');
    const shape: CrestShapeId =
      code === 'h' ? 'hexagon' : code === 'k' ? 'crown' : code === 'o' ? 'circle' : 'classic';
    const fill = /^[0-9A-Fa-f]{6}$/.test(f || '') ? `#${f}` : '#1E3A2B';
    const stroke = /^[0-9A-Fa-f]{6}$/.test(s || '') ? `#${s}` : '#D6FC52';
    return { shape, fill, stroke };
  }
  if (raw && /^#[0-9A-Fa-f]{6}$/.test(raw)) {
    return { shape: 'classic', fill: raw, stroke: '#D6FC52' };
  }
  return { shape: 'classic', fill: '#1E3A2B', stroke: '#D6FC52' };
}

export function CustomTeamCrest({
  acronym,
  color,
  shape,
  fill,
  stroke,
  size = 'md',
}: {
  acronym: string;
  color?: string;
  shape?: CrestShapeId;
  fill?: string;
  stroke?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const parsed = parseTeamColor(color);
  const resolvedShape = shape ?? parsed.shape;
  const resolvedFill = fill ?? parsed.fill;
  const resolvedStroke = stroke ?? parsed.stroke;
  const paths = CREST_SHAPE_PATHS[resolvedShape];
  const dims = size === 'lg' ? 'w-20 h-20' : size === 'sm' ? 'w-12 h-12' : 'w-16 h-16';
  const textClass =
    size === 'lg' ? 'text-[19px]' : size === 'sm' ? 'text-[11px]' : 'text-[15px]';

  return (
    <div className={`relative ${dims} flex items-center justify-center shrink-0`}>
      <svg viewBox="0 0 64 64" className={dims} aria-hidden="true">
        <path
          d={paths.outer}
          fill={resolvedFill}
          stroke={resolvedStroke}
          strokeWidth={size === 'sm' ? '2.2' : '2.5'}
        />
        <path
          d={paths.inner}
          fill="none"
          stroke={resolvedStroke}
          strokeWidth="1.2"
          strokeOpacity="0.45"
        />
      </svg>
      <span
        className={`absolute font-mono font-semibold text-white tracking-wider ${textClass}`}
      >
        {(acronym || 'EQP').slice(0, 4)}
      </span>
    </div>
  );
}

export function PitchSchematic({ className = 'w-14 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 80" className={className} aria-hidden="true">
      <rect
        x="4"
        y="4"
        width="56"
        height="72"
        rx="4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <line x1="4" y1="40" x2="60" y2="40" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="32" cy="40" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <rect
        x="18"
        y="4"
        width="28"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <rect
        x="18"
        y="62"
        width="28"
        height="14"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <circle cx="32" cy="40" r="3" fill="#D6FC52" />
    </svg>
  );
}

export function RivalryWatermark() {
  return (
    <div className="pointer-events-none select-none absolute inset-0 opacity-15" aria-hidden="true">
      <svg viewBox="0 0 320 180" className="w-full h-full" preserveAspectRatio="xMidYMid slice" fill="none">
        <path d="M26 36L106 90L26 144" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M54 54L114 90L54 126" stroke="#D6FC52" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M294 36L214 90L294 144" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M266 54L206 90L266 126" stroke="#D6FC52" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <line x1="188" y1="20" x2="132" y2="160" stroke="#D6FC52" strokeWidth="1.75" strokeLinecap="round" />
        <circle cx="160" cy="90" r="34" stroke="#D6FC52" strokeWidth="1.5" strokeDasharray="6 4" />
        <circle cx="160" cy="90" r="18" stroke="#D6FC52" strokeWidth="1.75" />
        <polygon points="160,81 168.5,87.2 165.3,97.2 154.7,97.2 151.5,87.2" stroke="#D6FC52" strokeWidth="1.4" strokeLinejoin="round" />
        <line x1="160" y1="81" x2="160" y2="72" stroke="#D6FC52" strokeWidth="1.25" />
        <line x1="168.5" y1="87.2" x2="177" y2="84.5" stroke="#D6FC52" strokeWidth="1.25" />
        <line x1="165.3" y1="97.2" x2="170.5" y2="104.5" stroke="#D6FC52" strokeWidth="1.25" />
        <line x1="154.7" y1="97.2" x2="149.5" y2="104.5" stroke="#D6FC52" strokeWidth="1.25" />
        <line x1="151.5" y1="87.2" x2="143" y2="84.5" stroke="#D6FC52" strokeWidth="1.25" />
      </svg>
    </div>
  );
}

export function RankingMedallion({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="35" r="16" fill="#132A1E" stroke="#FACC15" strokeWidth="3" />
      <polygon points="32,26 38,30.5 35.8,37.8 28.2,37.8 26,30.5" fill="#FACC15" />
      <path d="M32 7L34.2 12L39.5 12.6L35.5 16.2L36.6 21.4L32 18.7L27.4 21.4L28.5 16.2L24.5 12.6L29.8 12L32 7Z" fill="#D6FC52" />
    </svg>
  );
}

export function PitchCenterWatermark({ className = 'w-40 h-40' }: { className?: string }) {
  return (
    <div
      className={`pointer-events-none select-none absolute -right-4 top-1/2 -translate-y-1/2 opacity-15 ${className}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 160 160" fill="none" className="w-full h-full">
        <line x1="20" y1="150" x2="140" y2="10" stroke="#D6FC52" strokeWidth="2" />
        <circle cx="80" cy="80" r="38" stroke="#D6FC52" strokeWidth="2" />
        <circle cx="80" cy="80" r="4" fill="#D6FC52" />
        <path
          d="M105 148A52 52 0 0 1 148 105"
          stroke="#D6FC52"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
      </svg>
    </div>
  );
}

export function StarsWatermark() {
  return (
    <div
      className="pointer-events-none select-none absolute -right-4 top-1/2 -translate-y-1/2 w-40 h-40 opacity-15"
      aria-hidden="true"
    >
      <svg viewBox="0 0 160 160" fill="none" className="w-full h-full">
        <path
          d="M98 30L107.2 55.4L134 56.8L113.1 73.8L120.2 99.8L98 85.2L75.8 99.8L82.9 73.8L62 56.8L88.8 55.4L98 30Z"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M48 92L52.4 103.8L65 104.5L55.2 112.4L58.5 124.6L48 117.8L37.5 124.6L40.8 112.4L31 104.5L43.6 103.8L48 92Z"
          stroke="#D6FC52"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M126 108L128.6 115L136 115.4L130.2 120.1L132.2 127.3L126 123.3L119.8 127.3L121.8 120.1L116 115.4L123.4 115L126 108Z"
          fill="#D6FC52"
        />
        <circle cx="52" cy="48" r="2.5" fill="#D6FC52" />
      </svg>
    </div>
  );
}

export function LaurelArcWatermark() {
  return (
    <div
      className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-15"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 360 230"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
      >
        <path d="M58 226C14 168 14 76 86 14" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" />
        <path d="M36 186C24 160 18 134 20 106" stroke="#D6FC52" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M86 14C75 14 67 8 67 0C76 2 83 7 86 14Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M72 28C63 32 53 29 48 21C58 19 67 21 72 28Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M62 40C65 30 62 20 54 15C52 24 55 34 62 40Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M49 58C39 62 29 58 25 50C35 48 44 50 49 58Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M41 72C45 62 42 52 34 46C31 55 34 65 41 72Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M32 94C22 98 12 94 8 85C18 83 27 86 32 94Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M27 110C32 100 30 89 22 83C19 92 21 102 27 110Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M25 132C15 135 6 130 3 121C13 120 21 124 25 132Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M26 148C32 138 31 127 24 120C20 129 20 140 26 148Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M31 170C21 173 12 167 9 158C19 157 27 161 31 170Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M36 186C43 176 42 165 36 158C31 167 31 177 36 186Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M46 206C36 208 27 202 25 193C35 193 43 198 46 206Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="98" cy="10" r="2.2" fill="#D6FC52" />

        <path d="M302 226C346 168 346 76 274 14" stroke="#D6FC52" strokeWidth="2" strokeLinecap="round" />
        <path d="M324 186C336 160 342 134 340 106" stroke="#D6FC52" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M274 14C285 14 293 8 293 0C284 2 277 7 274 14Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M288 28C297 32 307 29 312 21C302 19 293 21 288 28Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M298 40C295 30 298 20 306 15C308 24 305 34 298 40Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M311 58C321 62 331 58 335 50C325 48 316 50 311 58Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M319 72C315 62 318 52 326 46C329 55 326 65 319 72Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M328 94C338 98 348 94 352 85C342 83 333 86 328 94Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M333 110C328 100 330 89 338 83C341 92 339 102 333 110Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M335 132C345 135 354 130 357 121C347 120 339 124 335 132Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M334 148C328 138 329 127 336 120C340 129 340 140 334 148Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M329 170C339 173 348 167 351 158C341 157 333 161 329 170Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M324 186C317 176 318 165 324 158C329 167 329 177 324 186Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M314 206C324 208 333 202 335 193C325 193 317 198 314 206Z" stroke="#D6FC52" strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="262" cy="10" r="2.2" fill="#D6FC52" />
      </svg>
    </div>
  );
}

export function LeagueEmblem({
  tier,
  className = 'w-7 h-7',
}: {
  tier: string;
  className?: string;
}) {
  const key = tier.toLowerCase();

  if (key.includes('champion')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path d="M18 18L24 10L32 16L40 10L46 18H18Z" fill="#D6FC52" />
        <circle cx="32" cy="37" r="16" fill="#1E3A2B" stroke="#D6FC52" strokeWidth="2.5" />
        <polygon points="32,28 38.5,32.8 36,40.5 28,40.5 25.5,32.8" fill="#D6FC52" />
        <path
          d="M32 28V21M38.5 32.8L46 30M36 40.5L41 48M28 40.5L23 48M25.5 32.8L18 30"
          stroke="#D6FC52"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes('diamante')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <polygon points="32,6 56,32 32,58 8,32" stroke="#0284C7" strokeWidth="2.5" fill="#E0F2FE" />
        <circle cx="32" cy="32" r="14" fill="#FFFFFF" stroke="#0284C7" strokeWidth="2.2" />
        <polygon points="32,24 37.5,28.2 35.5,35 28.5,35 26.5,28.2" fill="#0284C7" />
        <path
          d="M32 24V18M37.5 28.2L44 26M35.5 35L39.5 41.5M28.5 35L24.5 41.5M26.5 28.2L20 26"
          stroke="#0284C7"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes('platino')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <circle cx="32" cy="32" r="22" stroke="#0F766E" strokeWidth="2" strokeDasharray="6 4" />
        <circle cx="32" cy="32" r="15" fill="#CCFBF1" stroke="#0F766E" strokeWidth="2.2" />
        <polygon points="32,24 37.8,28.4 35.6,35.4 28.4,35.4 26.2,28.4" fill="#0F766E" />
        <path
          d="M32 24V17M37.8 28.4L45 26M35.6 35.4L40 42.5M28.4 35.4L24 42.5M26.2 28.4L19 26"
          stroke="#0F766E"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes('oro')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 28C8 35 11 45 18 50M52 28C56 35 53 45 46 50"
          stroke="#FACC15"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="35" r="16" fill="#132A1E" stroke="#FACC15" strokeWidth="2.5" />
        <polygon points="32,26 38,30.5 35.8,37.8 28.2,37.8 26,30.5" fill="#FACC15" />
        <path
          d="M32 26V19M38 30.5L45.5 28M35.8 37.8L40.5 45M28.2 37.8L23.5 45M26 30.5L18.5 28"
          stroke="#FACC15"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M32 7L34.2 12L39.5 12.6L35.5 16.2L36.6 21.4L32 18.7L27.4 21.4L28.5 16.2L24.5 12.6L29.8 12L32 7Z"
          fill="#D6FC52"
        />
      </svg>
    );
  }

  if (key.includes('plata')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <polygon
          points="22,10 42,10 54,22 54,42 42,54 22,54 10,42 10,22"
          stroke="#64748B"
          strokeWidth="2"
          fill="#F1F5F9"
        />
        <circle cx="32" cy="32" r="14" fill="#FFFFFF" stroke="#64748B" strokeWidth="2.2" />
        <polygon points="32,24 37.5,28.2 35.5,35 28.5,35 26.5,28.2" fill="#64748B" />
        <path
          d="M32 24V18M37.5 28.2L44 26M35.5 35L39.5 41.5M28.5 35L24.5 41.5M26.5 28.2L20 26"
          stroke="#64748B"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  if (key.includes('bronce')) {
    return (
      <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
        <path
          d="M12 44C18 52 46 52 52 44"
          stroke="#B45309"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cx="32" cy="30" r="15" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.2" />
        <polygon points="32,22 37.5,26.2 35.5,33 28.5,33 26.5,26.2" fill="#B45309" />
        <path
          d="M32 22V15M37.5 26.2L44.5 24M35.5 33L40 40M28.5 33L24 40M26.5 26.2L19.5 24"
          stroke="#B45309"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="16" fill="#FFFFFF" stroke="#727973" strokeWidth="2.2" />
      <polygon points="32,24 38,28.5 35.8,35.5 28.2,35.5 26,28.5" fill="#727973" />
      <path
        d="M32 24V16M38 28.5L46 26M35.8 35.5L41 43M28.2 35.5L23 43M26 28.5L18 26"
        stroke="#727973"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function PuertoCupSvg({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true">
      <rect x="24" y="64" width="32" height="6" rx="2" fill="#111C2D" />
      <rect x="30" y="58" width="20" height="6" rx="1" fill="#00497F" />
      <rect x="36" y="46" width="8" height="12" fill="#0061A6" />
      <path
        d="M22 20 C12 20 12 36 24 38"
        fill="none"
        stroke="#00497F"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M58 20 C68 20 68 36 56 38"
        fill="none"
        stroke="#00497F"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M22 14 H58 L54 36 C52 44 46 48 40 48 C34 48 28 44 26 36 Z"
        fill="#00497F"
      />
      <rect x="20" y="12" width="40" height="5" rx="2.5" fill="#0061A6" />
      <path
        d="M28 32 Q34 28 40 32 T52 32"
        fill="none"
        stroke="#C1DBFF"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <polygon
        points="40,19 42,24 47,24 43,27 44,32 40,29 36,32 37,27 33,24 38,24"
        fill="#93000B"
      />
    </svg>
  );
}

export function GoogleLogo({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} shrink-0`} aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}
