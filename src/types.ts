export type Position = 'Arquero' | 'Defensa' | 'Mediocampista' | 'Delantero';
export type Modality = 'baby' | 'f7' | 'f11';
export type MatchKind = 'falta-uno' | 'busca-rival';
export type MatchType = 'ranked' | 'casual';
export type MatchStatus = 'open' | 'confirmed' | 'completed';
export type TournamentStatus = 'abierto' | 'en-curso' | 'finalizado';

export type ScreenId =
  | 'login'
  | 'register'
  | 'home'
  | 'explore'
  | 'create-match'
  | 'match-detail'
  | 'live-match'
  | 'match-chat'
  | 'post-match'
  | 'join-match-request'
  | 'review-join-request'
  | 'club'
  | 'teams'
  | 'create-team'
  | 'tournaments'
  | 'tournament-detail'
  | 'rankings'
  | 'profile'
  | 'edit-profile'
  | 'public-profile'
  | 'team-chat'
  | 'settings'
  | 'admin';

export type CrestShape = 'classic' | 'hexagon' | 'crown' | 'circle';

export interface PublicProfile {
  uid: string;
  username: string;
  initials: string;
  position: Position;
  city: string;
  league: string;
  points: number;
  reputation: number;
  attendanceRate: number;
  matchesPlayed: number;
  cupsWon: number;
  starsWon: number;
  verified: boolean;
  teamId?: string;
  teamName?: string;
  tags?: string[];
}

export interface PrivateUser {
  uid: string;
  fullName: string;
  email: string;
  rut?: string;
  comuna?: string;
  phone?: string;
  role: 'user';
  theme: 'light' | 'dark';
  preferredModality: Modality;
  searchRadiusKm: number;
  notificationsEnabled: boolean;
}

export interface TeamTrophy {
  title: string;
  year: number;
  icon: 'emoji_events' | 'military_tech' | 'workspace_premium';
  accent: 'error' | 'lime' | 'primary';
}

export interface Team {
  id: string;
  name: string;
  acronym: string;
  modality: Modality;
  city: string;
  league: string;
  points: number;
  color?: string;
  ownerId: string;
  captainUsername: string;
  memberCount: number;
  trophies?: TeamTrophy[];
  isDemo?: boolean;
}

export interface TeamMember {
  uid: string;
  username: string;
  initials: string;
  position: Position;
  role: 'captain' | 'member';
  verified: boolean;
}

export interface Match {
  id: string;
  title: string;
  location: string;
  city: string;
  distanceKm?: number;
  dateLabel: string;
  timeLabel: string;
  modality: Modality;
  kind: MatchKind;
  matchType: MatchType;
  feeClp: number;
  totalSpots: number;
  filledSpots: number;
  openSpots: number;
  openToNearby: boolean;
  homeTeamName: string;
  homeTeamAcronym: string;
  homeTeamLeague?: string;
  awayTeamName?: string;
  awayTeamAcronym?: string;
  awayTeamLeague?: string;
  organizerUid: string;
  organizerName: string;
  organizerRating: number;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
  isDemo?: boolean;
}

export interface MatchParticipant {
  uid: string;
  username: string;
  initials: string;
  teamSide: 'home' | 'away';
  position: Position;
  status: 'confirmed' | 'pending';
  verified: boolean;
}

export interface MatchMessage {
  id: string;
  matchId: string;
  authorUid: string;
  authorName: string;
  authorInitials: string;
  text: string;
  timeLabel: string;
}

export interface Tournament {
  id: string;
  name: string;
  cupName: string;
  modality: Modality;
  dateLabel: string;
  venue: string;
  organizerLabel: string;
  status: TournamentStatus;
  totalTeams: number;
  enrolledCount: number;
  champion?: string;
  pointsMultiplier: number;
  bracketNote?: string;
  isDemo?: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  unread: boolean;
  targetScreen?: ScreenId;
  targetMatchId?: string;
}

export interface ReportItem {
  id: string;
  reporterUid: string;
  targetType: 'match' | 'player' | 'team';
  targetId: string;
  reason: string;
  status: 'open' | 'reviewed';
  createdAtLabel?: string;
  isDemo?: boolean;
}

export type CardThemeId = 'clasico' | 'mediocampo' | 'nocturno' | 'tactico';

export interface ProfileCustomization {
  bg: CardThemeId;
  title: string;
  badges: [string, string, string];
}

export interface FriendEntry {
  friendshipId: string;
  uid: string;
  username: string;
  initials: string;
  position?: Position;
  city?: string;
  verified?: boolean;
  status: 'connected' | 'pending';
  direction?: 'incoming' | 'outgoing';
}

export interface TeamChatMessage {
  id: string;
  teamId: string;
  authorUid: string;
  authorName: string;
  authorInitials: string;
  authorPosition?: Position;
  text: string;
  timeLabel: string;
}

export interface TeamInviteEntry {
  id: string;
  teamId: string;
  teamName: string;
  teamAcronym: string;
  teamModality: Modality;
  teamCity: string;
  teamColor?: string;
  inviterUid: string;
  inviterUsername: string;
  recipientUid: string;
  recipientUsername: string;
  recipientInitials: string;
  recipientPosition: Position;
  recipientVerified: boolean;
  status: 'pending' | 'accepted';
}
