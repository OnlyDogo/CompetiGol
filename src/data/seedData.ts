import {
  Match,
  MatchMessage,
  MatchParticipant,
  NotificationItem,
  PublicProfile,
  Team,
  TeamMember,
  Tournament,
} from '../types';

export const MODALITY_LABELS: Record<'baby' | 'f7' | 'f11', string> = {
  baby: 'Baby fútbol',
  f7: 'Fútbol 7',
  f11: 'Fútbol 11',
};

export const LEAGUES = [
  {
    name: 'Champion',
    subtitle: 'Élite de la temporada',
    min: 2500,
    max: null as number | null,
    range: '2.500+ pts',
    icon: 'crown',
    nextLabel: 'Máximo rango',
  },
  {
    name: 'Diamante',
    subtitle: '2.100 – 2.499 pts',
    min: 2100,
    max: 2499,
    range: '2.100 – 2.499 pts',
    icon: 'diamond',
    nextLabel: 'Asciende: 2.500',
  },
  {
    name: 'Platino',
    subtitle: '1.700 – 2.099 pts',
    min: 1700,
    max: 2099,
    range: '1.700 – 2.099 pts',
    icon: 'workspace_premium',
    nextLabel: 'Asciende: 2.100',
  },
  {
    name: 'Oro',
    subtitle: '1.300 – 1.699 pts',
    min: 1300,
    max: 1699,
    range: '1.300 – 1.699 pts',
    icon: 'emoji_events',
    nextLabel: 'Asciende: 1.700',
  },
  {
    name: 'Plata',
    subtitle: '900 – 1.299 pts',
    min: 900,
    max: 1299,
    range: '900 – 1.299 pts',
    icon: 'military_tech',
    nextLabel: 'Superado',
  },
  {
    name: 'Bronce',
    subtitle: '500 – 899 pts',
    min: 500,
    max: 899,
    range: '500 – 899 pts',
    icon: 'shield',
    nextLabel: 'Superado',
  },
  {
    name: 'Novato',
    subtitle: '0 – 499 pts',
    min: 0,
    max: 499,
    range: '0 – 499 pts',
    icon: 'sports_soccer',
    nextLabel: 'Superado',
  },
];

export const INITIAL_PROFILES: PublicProfile[] = [];

export const INITIAL_TEAMS: Team[] = [];

export const INITIAL_TEAM_MEMBERS: TeamMember[] = [];

export const INITIAL_MATCHES: Match[] = [];

export const INITIAL_PARTICIPANTS: Record<string, MatchParticipant[]> = {};

export const INITIAL_MESSAGES: Record<string, MatchMessage[]> = {};

export const INITIAL_TOURNAMENTS: Tournament[] = [];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];

export function formatClp(value: number): string {
  return '$' + value.toLocaleString('es-CL');
}

export function getLeagueInfo(points: number, explicitLeague?: string) {
  if (explicitLeague === 'Sin liga' || points <= 0) {
    return { name: 'Sin liga', tier: 'Sin liga', nextTarget: 500, progress: 0, remaining: Math.max(0, 500 - Math.max(0, points)) };
  }
  if (points >= 2500) return { name: 'Champion', tier: 'Champion', nextTarget: 2500, progress: 100, remaining: 0 };
  if (points >= 2100) return { name: 'Diamante', tier: 'Diamante', nextTarget: 2500, progress: ((points - 2100) / 400) * 100, remaining: 2500 - points };
  if (points >= 1700) return { name: 'Platino', tier: 'Platino', nextTarget: 2100, progress: ((points - 1700) / 400) * 100, remaining: 2100 - points };
  if (points >= 1500) return { name: 'Oro I', tier: 'Oro', nextTarget: 1700, progress: ((points - 1500) / 200) * 100, remaining: 1700 - points };
  if (points >= 1300) return { name: 'Oro II', tier: 'Oro', nextTarget: 1500, progress: ((points - 1300) / 200) * 100, remaining: 1500 - points };
  if (points >= 900) return { name: 'Plata', tier: 'Plata', nextTarget: 1300, progress: ((points - 900) / 400) * 100, remaining: 1300 - points };
  if (points >= 500) return { name: 'Bronce', tier: 'Bronce', nextTarget: 900, progress: ((points - 500) / 400) * 100, remaining: 900 - points };
  return { name: 'Novato', tier: 'Novato', nextTarget: 500, progress: (points / 500) * 100, remaining: 500 - points };
}
