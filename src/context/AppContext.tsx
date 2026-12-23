import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  INITIAL_MATCHES,
  INITIAL_MESSAGES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTICIPANTS,
  INITIAL_PROFILES,
  INITIAL_TEAM_MEMBERS,
  INITIAL_TEAMS,
  INITIAL_TOURNAMENTS,
} from '../data/seedData';
import { DEFAULT_PROFILE_CUSTOMIZATION } from '../data/profileCustomization';
import {
  FriendEntry,
  Match,
  MatchMessage,
  MatchParticipant,
  Modality,
  NotificationItem,
  Position,
  PrivateUser,
  ProfileCustomization,
  PublicProfile,
  ReportItem,
  ScreenId,
  Team,
  TeamChatMessage,
  TeamInviteEntry,
  TeamMember,
  Tournament,
  TournamentStatus,
} from '../types';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'info' | 'error';
}

interface CreateMatchInput {
  title: string;
  location: string;
  city: string;
  dateLabel: string;
  timeLabel: string;
  modality: Modality;
  kind: 'falta-uno' | 'busca-rival';
  matchType: 'ranked' | 'casual';
  feeClp: number;
  totalSpots: number;
  openSpots: number;
  openToNearby: boolean;
  awayTeamName?: string;
  awayTeamAcronym?: string;
}

interface AppContextValue {
  // Navigation
  screen: ScreenId;
  navDirection: 'forward' | 'back' | 'tab';
  navigate: (next: ScreenId, options?: { matchId?: string; tournamentId?: string; playerUid?: string }) => void;
  goBack: () => void;
  selectedMatchId: string;
  selectedTournamentId: string;
  selectedPlayerUid: string;

  // Auth & Theme
  authReady: boolean;
  user: User | null;
  needsEmailVerification: boolean;
  isGuest: boolean;
  isAdmin: boolean;
  adminMode: boolean;
  setAdminMode: (active: boolean) => void;
  adminInspectTeamId: string | null;
  setAdminInspectTeamId: (teamId: string | null) => void;
  enterAsGuest: () => void;
  signInWithGoogle: (options?: { asAdmin?: boolean }) => Promise<boolean>;
  signInWithEmail: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  registerWithEmail: (input: {
    fullName: string;
    username: string;
    email: string;
    password: string;
    comuna: string;
    position: Position;
  }) => Promise<{ ok: boolean; message?: string }>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  resendVerificationEmail: () => Promise<{ ok: boolean; message: string }>;
  checkEmailVerified: () => Promise<{ ok: boolean; message?: string }>;
  signOutUser: () => Promise<void>;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  setTheme: (next: 'light' | 'dark') => void;

  // User data
  profile: PublicProfile;
  privateUser: PrivateUser;
  updateProfileData: (updates: {
    fullName?: string;
    username?: string;
    rut?: string;
    comuna?: string;
    phone?: string;
    position?: Position;
    preferredModality?: Modality;
    searchRadiusKm?: number;
    notificationsEnabled?: boolean;
    resetForNewUser?: boolean;
  }) => Promise<{ ok: boolean; message?: string }>;
  deleteMyProfile: () => Promise<boolean>;

  // Domain data
  profiles: PublicProfile[];
  teams: Team[];
  myTeam: Team;
  teamMembers: TeamMember[];
  matches: Match[];
  participantsByMatch: Record<string, MatchParticipant[]>;
  messagesByMatch: Record<string, MatchMessage[]>;
  tournaments: Tournament[];
  enrolledTournamentIds: string[];
  joinedMatchIds: string[];
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;

  // Mutations
  createMatch: (input: CreateMatchInput) => Promise<Match | null>;
  joinOrLeaveMatch: (matchId: string) => Promise<void>;
  submitJoinRequest: (matchId: string, position: Position, message: string) => Promise<boolean>;
  cancelJoinRequest: (matchId: string) => Promise<void>;
  decideJoinRequest: (
    matchId: string,
    applicantUid: string,
    decision: 'accept' | 'reject' | 'undo',
    previousStatus?: 'pending' | 'confirmed' | 'rejected',
    applicantSnapshot?: MatchParticipant,
  ) => Promise<void>;
  joinRequestNotes: Record<string, string>;
  attendanceByMatch: Record<string, 'present' | 'absent'>;
  startedMatches: Record<string, { startedAt: number; durationMin: number; pausedRemainingSec?: number | null }>;
  setPlayerAttendance: (matchId: string, uid: string, status: 'present' | 'absent') => void;
  markTeamAllPresent: (matchId: string, side: 'home' | 'away') => void;
  startLiveMatch: (matchId: string, durationMin?: number) => void;
  toggleLiveTimerPause: (matchId: string) => void;
  updateLiveScore: (matchId: string, homeScore: number, awayScore: number) => Promise<void>;
  sendMatchMessage: (matchId: string, text: string) => Promise<void>;
  submitPostMatch: (payload: {
    matchId: string;
    honoredRival: boolean;
    honorTags: string[];
    mvpPlayer: string;
    homeScore: number;
    awayScore: number;
  }) => Promise<void>;
  submitReport: (targetType: 'match' | 'player' | 'team', targetId: string, reason: string) => Promise<void>;
  createTeam: (input: {
    name: string;
    acronym: string;
    modality: Modality;
    city: string;
    color: string;
  }) => Promise<Team | null>;
  joinTeamByCode: (code: string) => Promise<{ ok: boolean; message: string; team?: Team }>;
  updateTeamDetails: (updates: {
    name: string;
    acronym: string;
    city: string;
    modality: Modality;
    color?: string;
  }) => Promise<void>;
  inviteTeamMember: (username: string, position?: Position, teamIdOverride?: string) => Promise<{ ok: boolean; message: string }>;
  removeTeamMember: (uid: string) => Promise<void>;
  leaveMyTeam: (teamId: string) => Promise<boolean>;
  deleteMyTeam: (teamId: string) => Promise<boolean>;
  incomingTeamInvites: TeamInviteEntry[];
  sentTeamInvites: TeamInviteEntry[];
  acceptTeamInvite: (inviteId: string) => Promise<boolean>;
  rejectTeamInvite: (inviteId: string) => Promise<boolean>;
  toggleTournamentEnrollment: (tournamentId: string) => Promise<void>;
  seedInitialCloudData: () => Promise<void>;
  refreshCloudData: () => Promise<void>;

  // Profile customization (localStorage-persisted per UID)
  profileCustomization: ProfileCustomization;
  saveProfileCustomization: (next: ProfileCustomization) => void;
  // Friends & friend requests (real-time Firestore-backed)
  friends: FriendEntry[];
  incomingFriendRequests: FriendEntry[];
  outgoingFriendRequests: FriendEntry[];
  addFriend: (rawInput: string) => Promise<{ ok: boolean; message: string }>;
  acceptFriendRequest: (friendshipId: string) => Promise<boolean>;
  rejectFriendRequest: (friendshipId: string) => Promise<boolean>;
  removeFriend: (friendshipId: string) => Promise<void>;
  // Team chat (real-time Firestore-backed)
  teamMessagesByTeam: Record<string, TeamChatMessage[]>;
  teamChatLoading: boolean;
  teamChatError: string | null;
  sendTeamMessage: (teamId: string, text: string) => Promise<boolean>;

  // Admin panel
  reports: ReportItem[];
  adminUpdateMatch: (matchId: string, updates: Partial<Match>) => Promise<void>;
  adminDeleteMatch: (matchId: string) => Promise<void>;
  adminClearAllMatches: () => Promise<void>;
  adminCreateTeam: (input: {
    name: string;
    acronym: string;
    modality: Modality;
    city: string;
    league: string;
    points: number;
    captainUsername: string;
    color?: string;
  }) => Promise<void>;
  adminUpdateTeam: (teamId: string, updates: Partial<Team>) => Promise<void>;
  adminDeleteTeam: (teamId: string) => Promise<void>;
  adminClearAllTeams: () => Promise<void>;
  adminCreateTournament: (input: {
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
  adminUpdateTournament: (tournamentId: string, updates: Partial<Tournament>) => Promise<void>;
  adminDeleteTournament: (tournamentId: string) => Promise<void>;
  adminClearAllTournaments: () => Promise<void>;
  adminUpdatePlayer: (uid: string, updates: Partial<PublicProfile>) => Promise<void>;
  adminDeletePlayer: (uid: string) => Promise<void>;
  adminClearExamplePlayers: () => Promise<void>;
  adminUpdateReportStatus: (reportId: string, status: 'open' | 'reviewed') => Promise<void>;
  adminDeleteReport: (reportId: string) => Promise<void>;

  // Toast
  toast: ToastMessage | null;
  showToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
  clearToast: () => void;
}

const DEFAULT_PROFILE: PublicProfile = {
  uid: 'guest',
  username: '@Invitado',
  initials: 'CG',
  position: 'Mediocampista',
  city: 'Talcahuano',
  league: 'Sin liga',
  points: 0,
  reputation: 0,
  attendanceRate: 0,
  matchesPlayed: 0,
  cupsWon: 0,
  starsWon: 0,
  verified: false,
  tags: [],
};
const DEFAULT_PRIVATE_USER: PrivateUser = {
  uid: 'guest',
  fullName: 'Invitado',
  email: '',
  rut: '',
  comuna: 'Talcahuano',
  phone: '',
  role: 'user',
  theme: 'light',
  preferredModality: 'f7',
  searchRadiusKm: 5,
  notificationsEnabled: true,
};

function isProtectedPlayerProfile(p: PublicProfile, adminUid?: string): boolean {
  if (adminUid && p.uid === adminUid) return true;
  const normalized = p.username.trim().replace(/^@+/, '').toLowerCase();
  return (
    normalized === 'diego' ||
    normalized === 'olivia' ||
    normalized.startsWith('diego ') ||
    normalized.startsWith('olivia ')
  );
}

const AppContext = createContext<AppContextValue | null>(null);

function makeInitials(name: string): string {
  const cleaned = name.replace(/^@/, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return cleaned.slice(0, 2).toUpperCase() || 'CG';
}

function safeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function formatNowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const TAB_SCREENS = new Set<ScreenId>(['home', 'explore', 'rankings', 'club', 'teams', 'profile']);
const PENDING_REG_KEY = 'cg-pending-reg-profile';

interface PendingRegistrationProfile {
  email: string;
  fullName: string;
  username: string;
  comuna: string;
  position: Position;
}

function mapAuthError(error: unknown, fallback: string): string {
  const code = (error as { code?: string })?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'El acceso con correo y contraseña aún no está habilitado en Firebase Console. Actívalo en Authentication → Sign-in method → Email/Password.';
    case 'auth/email-already-in-use':
      return 'Ya existe una cuenta registrada con ese correo. Inicia sesión o recupera tu contraseña.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo o contraseña incorrectos.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Demasiados intentos seguidos. Espera un par de minutos e intenta nuevamente.';
    case 'auth/network-request-failed':
      return 'Sin conexión a internet. Revisa tu red e intenta otra vez.';
    case 'auth/user-disabled':
      return 'Esta cuenta fue deshabilitada.';
    default:
      return fallback;
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [screen, setScreen] = useState<ScreenId>('login');
  const [navDirection, setNavDirection] = useState<'forward' | 'back' | 'tab'>('tab');
  const [history, setHistory] = useState<ScreenId[]>([]);
  const [selectedMatchId, setSelectedMatchId] = useState<string>('');
  const [selectedTournamentId, setSelectedTournamentId] = useState<string>(INITIAL_TOURNAMENTS[0]?.id || '');
  const [selectedPlayerUid, setSelectedPlayerUid] = useState<string>('');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [emailVerified, setEmailVerified] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    try {
      const saved = localStorage.getItem('cg-theme');
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [profile, setProfile] = useState<PublicProfile>(DEFAULT_PROFILE);
  const [privateUser, setPrivateUser] = useState<PrivateUser>(DEFAULT_PRIVATE_USER);
  const [profiles, setProfiles] = useState<PublicProfile[]>(INITIAL_PROFILES);
  const [teams, setTeams] = useState<Team[]>(INITIAL_TEAMS);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(INITIAL_TEAM_MEMBERS);
  const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);
  const [participantsByMatch, setParticipantsByMatch] =
    useState<Record<string, MatchParticipant[]>>(INITIAL_PARTICIPANTS);
  const [messagesByMatch, setMessagesByMatch] =
    useState<Record<string, MatchMessage[]>>(INITIAL_MESSAGES);
  const [tournaments, setTournaments] = useState<Tournament[]>(INITIAL_TOURNAMENTS);
  const [enrolledTournamentIds, setEnrolledTournamentIds] = useState<string[]>([]);
  const [joinedMatchIds, setJoinedMatchIds] = useState<string[]>([]);
  const [joinRequestNotes, setJoinRequestNotes] = useState<Record<string, string>>(() => {
    try {
      const raw = localStorage.getItem('cg-join-request-notes');
      return raw ? (JSON.parse(raw) as Record<string, string>) : {};
    } catch {
      return {};
    }
  });
  const [attendanceByMatch, setAttendanceByMatch] = useState<Record<string, 'present' | 'absent'>>(() => {
    try {
      const raw = localStorage.getItem('cg-match-attendance');
      return raw ? (JSON.parse(raw) as Record<string, 'present' | 'absent'>) : {};
    } catch {
      return {};
    }
  });
  const [startedMatches, setStartedMatches] = useState<
    Record<string, { startedAt: number; durationMin: number; pausedRemainingSec?: number | null }>
  >(() => {
    try {
      const raw = localStorage.getItem('cg-started-matches');
      return raw
        ? (JSON.parse(raw) as Record<
            string,
            { startedAt: number; durationMin: number; pausedRemainingSec?: number | null }
          >)
        : {};
    } catch {
      return {};
    }
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    try {
      const raw = localStorage.getItem('cg-read-notifications');
      const readIds = new Set<string>(raw ? JSON.parse(raw) : []);
      return INITIAL_NOTIFICATIONS.map((n) => (readIds.has(n.id) ? { ...n, unread: false } : n));
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [customizationByUid, setCustomizationByUid] = useState<Record<string, ProfileCustomization>>(() => {
    try {
      const raw = localStorage.getItem('cg-profile-customization');
      return raw ? (JSON.parse(raw) as Record<string, ProfileCustomization>) : {};
    } catch {
      return {};
    }
  });
  const [friendshipDocs, setFriendshipDocs] = useState<
    Array<{
      id: string;
      users: string[];
      requesterUid: string;
      requesterUsername: string;
      requesterInitials: string;
      requesterPosition: Position;
      requesterCity: string;
      requesterVerified: boolean;
      recipientUid: string;
      recipientUsername: string;
      recipientInitials: string;
      recipientPosition: Position;
      recipientCity: string;
      recipientVerified: boolean;
      status: 'pending' | 'accepted';
    }>
  >([]);
  const [teamMessagesByTeam, setTeamMessagesByTeam] = useState<Record<string, TeamChatMessage[]>>({});
  const [teamChatLoading, setTeamChatLoading] = useState(false);
  const [teamChatError, setTeamChatError] = useState<string | null>(null);
  const [incomingTeamInvites, setIncomingTeamInvites] = useState<TeamInviteEntry[]>([]);
  const [sentTeamInvites, setSentTeamInvites] = useState<TeamInviteEntry[]>([]);
  const [adminDocFound, setAdminDocFound] = useState(false);
  const [adminModeState, setAdminModeState] = useState<boolean>(() => {
    try {
      const saved = sessionStorage.getItem('cg-admin-mode');
      return saved !== 'false';
    } catch {
      return true;
    }
  });
  const [adminInspectTeamId, setAdminInspectTeamId] = useState<string | null>(null);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const needsEmailVerification = Boolean(user && !emailVerified);
  const isAdmin = Boolean(
    user && emailVerified && (user.email === ADMIN_EMAIL || adminDocFound),
  );
  const adminMode = isAdmin && adminModeState;

  const setAdminMode = useCallback((active: boolean) => {
    setAdminModeState(active);
    try {
      sessionStorage.setItem('cg-admin-mode', String(active));
    } catch {
      // ignore storage errors
    }
  }, []);

  const showToast = useCallback((text: string, tone: 'success' | 'info' | 'error' = 'info') => {
    const id = Date.now();
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3200);
  }, []);

  const clearToast = useCallback(() => setToast(null), []);

  // Apply dark mode class to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('cg-theme', theme);
    } catch {
      // ignore storage errors
    }
  }, [theme]);

  // Initial Firestore connectivity probe
  useEffect(() => {
    void testConnection();
  }, []);

  // Ensure user docs exist on Google login and load initial cloud state
  const hydrateSignedInUser = useCallback(async (u: User) => {
    let activeOp = OperationType.GET;
    let activePath = `users/${u.uid}`;
    try {
      const pubRef = doc(db, 'publicProfiles', u.uid);
      const privRef = doc(db, 'users', u.uid);
      const adminRef = doc(db, 'admins', u.uid);
      const [pubSnap, privSnap, adminSnap] = await Promise.all([
        getDoc(pubRef),
        getDoc(privRef),
        getDoc(adminRef).catch(() => null),
      ]);
      const userIsAdmin = Boolean(
        u.emailVerified && (u.email === ADMIN_EMAIL || adminSnap?.exists()),
      );
      setAdminDocFound(Boolean(adminSnap?.exists()));

      let currentPub: PublicProfile;
      let currentPriv: PrivateUser;

      let pendingReg: PendingRegistrationProfile | null = null;
      try {
        const rawPending = sessionStorage.getItem(PENDING_REG_KEY);
        if (rawPending) {
          const parsed = JSON.parse(rawPending) as PendingRegistrationProfile;
          if (parsed?.email && u.email && parsed.email.toLowerCase() === u.email.toLowerCase()) {
            pendingReg = parsed;
          }
        }
      } catch {
        pendingReg = null;
      }

      const rawDisplay =
        pendingReg?.fullName?.trim() || u.displayName?.trim() || u.email?.split('@')[0] || 'Jugador';
      const initials = makeInitials(rawDisplay);

      if (pubSnap.exists()) {
        const d = pubSnap.data();
        currentPub = {
          uid: d.uid,
          username: d.username,
          initials: d.initials,
          position: d.position,
          city: d.city,
          league: d.league,
          points: d.points,
          reputation: d.reputation,
          attendanceRate: d.attendanceRate,
          matchesPlayed: d.matchesPlayed,
          cupsWon: d.cupsWon,
          starsWon: d.starsWon,
          verified: d.verified,
          teamId: d.teamId,
          teamName: d.teamName,
          tags: Array.isArray(d.tags) ? d.tags : [],
        };
      } else {
        const desiredBase = pendingReg?.username
          ? pendingReg.username.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '')
          : rawDisplay.split(/\s+/)[0].replace(/[^a-zA-Z0-9_]/g, '');
        const baseCore = desiredBase.slice(0, 18) || 'Jugador';
        let uniqueHandle = baseCore.length >= 2 ? `@${baseCore}` : '@Jugador';
        if (u.emailVerified) {
          try {
            const existingSnap = await getDocs(query(collection(db, 'publicProfiles'), limit(100)));
            const taken = new Set(
              existingSnap.docs
                .filter((ds) => ds.id !== u.uid)
                .map((ds) => String(ds.data().username || '').trim().replace(/^@+/, '').toLowerCase())
                .filter(Boolean),
            );
            if (taken.has(uniqueHandle.slice(1).toLowerCase())) {
              let found = '';
              for (let i = 2; i <= 99; i += 1) {
                const candidate = `${baseCore}${i}`.slice(0, 22);
                if (!taken.has(candidate.toLowerCase())) {
                  found = `@${candidate}`;
                  break;
                }
              }
              uniqueHandle = found || `@${baseCore.slice(0, 14)}_${u.uid.slice(0, 4)}`;
            }
          } catch {
            // fallback to base handle if directory read fails
          }
        }
        const initialPos: Position =
          pendingReg?.position === 'Arquero' ||
          pendingReg?.position === 'Defensa' ||
          pendingReg?.position === 'Mediocampista' ||
          pendingReg?.position === 'Delantero'
            ? pendingReg.position
            : 'Mediocampista';
        const initialCity = (pendingReg?.comuna || 'Talcahuano').trim().slice(0, 40) || 'Talcahuano';
        currentPub = {
          uid: u.uid,
          username: uniqueHandle.slice(0, 40),
          initials,
          position: initialPos,
          city: initialCity,
          league: 'Sin liga',
          points: 0,
          reputation: 0,
          attendanceRate: 0,
          matchesPlayed: 0,
          cupsWon: 0,
          starsWon: 0,
          verified: false,
          tags: [],
        };
        if (u.emailVerified) {
          activeOp = OperationType.CREATE;
          activePath = `publicProfiles/${u.uid}`;
          await setDoc(pubRef, {
            ...currentPub,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      if (privSnap.exists()) {
        const p = privSnap.data();
        currentPriv = {
          uid: p.uid,
          fullName: p.fullName,
          email: p.email,
          rut: p.rut || '',
          comuna: p.comuna || 'Talcahuano',
          phone: p.phone || '',
          role: 'user',
          theme: p.theme === 'dark' ? 'dark' : 'light',
          preferredModality: p.preferredModality || 'f7',
          searchRadiusKm: typeof p.searchRadiusKm === 'number' ? p.searchRadiusKm : 5,
          notificationsEnabled: p.notificationsEnabled !== false,
        };
        setThemeState(currentPriv.theme);
      } else {
        const initialComuna = (pendingReg?.comuna || 'Talcahuano').trim().slice(0, 40) || 'Talcahuano';
        currentPriv = {
          uid: u.uid,
          fullName: rawDisplay.slice(0, 80),
          email: (u.email || '').slice(0, 120),
          rut: '',
          comuna: initialComuna,
          phone: '',
          role: 'user',
          theme: theme,
          preferredModality: 'f7',
          searchRadiusKm: 5,
          notificationsEnabled: true,
        };
        if (u.emailVerified) {
          activeOp = OperationType.CREATE;
          activePath = `users/${u.uid}`;
          await setDoc(privRef, {
            uid: currentPriv.uid,
            fullName: currentPriv.fullName,
            email: currentPriv.email,
            rut: currentPriv.rut,
            comuna: currentPriv.comuna,
            phone: currentPriv.phone,
            role: 'user',
            theme: currentPriv.theme,
            preferredModality: currentPriv.preferredModality,
            searchRadiusKm: currentPriv.searchRadiusKm,
            notificationsEnabled: currentPriv.notificationsEnabled,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      if (pendingReg && u.emailVerified) {
        try {
          sessionStorage.removeItem(PENDING_REG_KEY);
        } catch {
          // ignore storage errors
        }
      }

      setProfile(currentPub);
      setPrivateUser(currentPriv);

      // Load shared collections (one-time bounded getDocs to preserve quota)
      activeOp = OperationType.LIST;
      activePath = 'matches|teams|tournaments|publicProfiles';
      const [matchSnap, teamSnap, tourneySnap, profileSnap] = await Promise.all([
        getDocs(query(collection(db, 'matches'), limit(50))),
        getDocs(query(collection(db, 'teams'), limit(30))),
        getDocs(query(collection(db, 'tournaments'), limit(20))),
        getDocs(query(collection(db, 'publicProfiles'), limit(50))),
      ]);

      setMatches(
        matchSnap.docs.map((ds) => {
          const m = ds.data();
          return {
            id: m.id || ds.id,
            title: m.title,
            location: m.location,
            city: m.city,
            distanceKm: m.distanceKm ?? 1.5,
            dateLabel: m.dateLabel,
            timeLabel: m.timeLabel,
            modality: m.modality,
            kind: m.kind,
            matchType: m.matchType,
            feeClp: m.feeClp,
            totalSpots: m.totalSpots,
            filledSpots: m.filledSpots,
            openSpots: m.openSpots,
            openToNearby: Boolean(m.openToNearby),
            homeTeamName: m.homeTeamName,
            homeTeamAcronym: m.homeTeamAcronym,
            homeTeamLeague: m.homeTeamLeague,
            awayTeamName: m.awayTeamName,
            awayTeamAcronym: m.awayTeamAcronym,
            awayTeamLeague: m.awayTeamLeague,
            organizerUid: m.organizerUid,
            organizerName: m.organizerName,
            organizerRating: m.organizerRating,
            status: m.status,
            homeScore: m.homeScore,
            awayScore: m.awayScore,
            isDemo: false,
          };
        }),
      );

      const cloudTeams: Team[] = teamSnap.docs.map((ds) => {
        const t = ds.data();
        return {
          id: t.id || ds.id,
          name: t.name,
          acronym: t.acronym,
          modality: t.modality,
          city: t.city,
          league: t.league,
          points: t.points,
          color: t.color,
          ownerId: t.ownerId,
          captainUsername: t.captainUsername,
          memberCount: t.memberCount,
          trophies: Array.isArray(t.trophies) ? t.trophies : [],
          isDemo: false,
        };
      });
      setTeams(cloudTeams);

      const userTeam =
        (currentPub.teamId ? cloudTeams.find((t) => t.id === currentPub.teamId) : undefined) ||
        cloudTeams.find(
          (t) =>
            t.ownerId === currentPub.uid ||
            t.captainUsername.toLowerCase() === currentPub.username.toLowerCase(),
        );
      if (userTeam) {
        try {
          const memSnap = await getDocs(
            query(collection(db, 'teams', userTeam.id, 'members'), limit(40)),
          );
          if (!memSnap.empty) {
            setTeamMembers(
              memSnap.docs.map((ds) => {
                const m = ds.data();
                return {
                  uid: m.uid || ds.id,
                  username: m.username,
                  initials: m.initials,
                  position: m.position,
                  role: m.role === 'captain' ? 'captain' : 'member',
                  verified: Boolean(m.verified),
                };
              }),
            );
          } else {
            setTeamMembers([
              {
                uid: userTeam.ownerId,
                username: userTeam.captainUsername,
                initials: makeInitials(userTeam.captainUsername),
                position: currentPub.position,
                role: 'captain',
                verified: currentPub.uid === userTeam.ownerId ? currentPub.verified : false,
              },
            ]);
          }
        } catch {
          setTeamMembers([]);
        }
      } else {
        setTeamMembers([]);
      }

      setTournaments(
        tourneySnap.docs.map((ds) => {
          const t = ds.data();
          return {
            id: t.id || ds.id,
            name: t.name,
            cupName: t.cupName,
            modality: t.modality,
            dateLabel: t.dateLabel,
            venue: t.venue,
            organizerLabel: t.organizerLabel,
            status: t.status,
            totalTeams: t.totalTeams,
            enrolledCount: t.enrolledCount,
            champion: t.champion,
            pointsMultiplier: t.pointsMultiplier,
            isDemo: false,
          };
        }),
      );

      if (!profileSnap.empty) {
        const cloudProfiles: PublicProfile[] = profileSnap.docs.map((ds) => {
          const p = ds.data();
          return {
            uid: p.uid || ds.id,
            username: p.username,
            initials: p.initials,
            position: p.position,
            city: p.city,
            league: p.league,
            points: p.points,
            reputation: p.reputation,
            attendanceRate: p.attendanceRate,
            matchesPlayed: p.matchesPlayed,
            cupsWon: p.cupsWon,
            starsWon: p.starsWon,
            verified: Boolean(p.verified),
            teamId: p.teamId,
            teamName: p.teamName,
            tags: Array.isArray(p.tags) ? p.tags : [],
          };
        });
        const cloudIds = new Set(cloudProfiles.map((p) => p.uid));
        const mergedProfiles = [
          ...cloudProfiles,
          ...INITIAL_PROFILES.filter((p) => !cloudIds.has(p.uid)),
        ];
        if (!mergedProfiles.some((p) => p.uid === currentPub.uid)) {
          mergedProfiles.push(currentPub);
        }
        setProfiles(mergedProfiles);
      } else {
        setProfiles((prev) =>
          prev.some((p) => p.uid === currentPub.uid) ? prev : [...prev, currentPub],
        );
      }

      if (userIsAdmin) {
        try {
          const repSnap = await getDocs(query(collection(db, 'reports'), limit(50)));
          const cloudReps: ReportItem[] = repSnap.docs.map((ds) => {
            const r = ds.data();
            const ts = r.createdAt?.toDate?.();
            return {
              id: r.id || ds.id,
              reporterUid: r.reporterUid,
              targetType: r.targetType,
              targetId: r.targetId,
              reason: r.reason,
              status: r.status === 'reviewed' ? 'reviewed' : 'open',
              createdAtLabel: ts ? ts.toLocaleDateString('es-CL') : 'Reciente',
            };
          });
          setReports(cloudReps);
        } catch {
          // keep empty if none yet
        }
      }
    } catch (error) {
      handleFirestoreError(error, activeOp, activePath);
    }
  }, [theme]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setEmailVerified(Boolean(u?.emailVerified));
      setAuthReady(true);
      if (u) {
        setIsGuest(false);
        if (!u.emailVerified) {
          // Wait until user verifies email before hydrating or navigating to home
          return;
        }
        const wantsAdmin =
          window.location.hash === '#admin' ||
          new URLSearchParams(window.location.search).get('panel') === 'admin';
        if (wantsAdmin && u.email === ADMIN_EMAIL) {
          setScreen('admin');
        } else {
          setScreen((prev) => (prev === 'login' || prev === 'register' ? 'home' : prev));
        }
        void hydrateSignedInUser(u);
      }
    });
    return unsubscribe;
  }, [hydrateSignedInUser]);

  // Live listener strictly for active match chat messages when viewing match-chat and signed in
  useEffect(() => {
    if (!authReady || !user || !emailVerified || screen !== 'match-chat') return;
    const match = matches.find((m) => m.id === selectedMatchId);
    if (!match || match.isDemo) return;
    const path = `matches/${selectedMatchId}/messages`;
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(50));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const msgs: MatchMessage[] = snapshot.docs.map((ds) => {
          const d = ds.data();
          const ts = d.createdAt?.toDate?.();
          const timeLabel = ts
            ? `${String(ts.getHours()).padStart(2, '0')}:${String(ts.getMinutes()).padStart(2, '0')}`
            : 'Ahora';
          return {
            id: d.id || ds.id,
            matchId: selectedMatchId,
            authorUid: d.authorUid,
            authorName: d.authorName,
            authorInitials: d.authorInitials,
            text: d.text,
            timeLabel,
          };
        });
        setMessagesByMatch((prev) => ({ ...prev, [selectedMatchId]: msgs }));
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, path);
      },
    );
    return unsubscribe;
  }, [authReady, user, emailVerified, screen, selectedMatchId, matches]);

  // Live listener for active match participants when viewing match screens
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !emailVerified ||
      !selectedMatchId ||
      (screen !== 'match-detail' &&
        screen !== 'live-match' &&
        screen !== 'join-match-request' &&
        screen !== 'review-join-request' &&
        screen !== 'post-match' &&
        screen !== 'match-chat')
    ) {
      return;
    }
    const match = matches.find((m) => m.id === selectedMatchId);
    if (!match || match.isDemo) return;
    const path = `matches/${selectedMatchId}/participants`;
    const unsubscribe = onSnapshot(
      query(collection(db, path), limit(60)),
      (snapshot) => {
        const list: MatchParticipant[] = snapshot.docs.map((ds) => {
          const d = ds.data();
          return {
            uid: d.uid || ds.id,
            username: d.username || '@Jugador',
            initials: d.initials || 'JG',
            teamSide: d.teamSide === 'away' ? 'away' : 'home',
            position: d.position || 'Mediocampista',
            status: d.status === 'pending' ? 'pending' : 'confirmed',
            verified: Boolean(d.verified),
          };
        });
        setParticipantsByMatch((prev) => ({ ...prev, [selectedMatchId]: list }));
      },
      () => {
        // ignore passive participant read issues
      },
    );
    return unsubscribe;
  }, [authReady, user, emailVerified, screen, selectedMatchId, matches]);

  // Real-time listener for current user's friendships & friend requests
  useEffect(() => {
    if (!authReady || !user || !emailVerified) {
      setFriendshipDocs([]);
      return;
    }
    const path = 'friendships';
    const q = query(
      collection(db, path),
      where('users', 'array-contains', user.uid),
      limit(100),
    );
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list = snapshot.docs.map((ds) => {
          const d = ds.data();
          return {
            id: d.id || ds.id,
            users: Array.isArray(d.users) ? (d.users as string[]) : [],
            requesterUid: String(d.requesterUid || ''),
            requesterUsername: String(d.requesterUsername || '@Jugador'),
            requesterInitials: String(d.requesterInitials || 'JG'),
            requesterPosition: (d.requesterPosition || 'Mediocampista') as Position,
            requesterCity: String(d.requesterCity || 'Talcahuano'),
            requesterVerified: Boolean(d.requesterVerified),
            recipientUid: String(d.recipientUid || ''),
            recipientUsername: String(d.recipientUsername || '@Jugador'),
            recipientInitials: String(d.recipientInitials || 'JG'),
            recipientPosition: (d.recipientPosition || 'Mediocampista') as Position,
            recipientCity: String(d.recipientCity || 'Talcahuano'),
            recipientVerified: Boolean(d.recipientVerified),
            status: (d.status === 'accepted' ? 'accepted' : 'pending') as 'pending' | 'accepted',
          };
        });
        setFriendshipDocs(list);
      },
      (error) => {
        console.warn('Friendships listener error:', error);
      },
    );
    return unsubscribe;
  }, [authReady, user, emailVerified]);

  const navigate = useCallback(
    (
      next: ScreenId,
      options?: { matchId?: string; tournamentId?: string; playerUid?: string },
    ) => {
      if (options?.matchId) setSelectedMatchId(options.matchId);
      if (options?.tournamentId) setSelectedTournamentId(options.tournamentId);
      if (options?.playerUid) setSelectedPlayerUid(options.playerUid);
      setScreen((current) => {
        if (current !== next) {
          setNavDirection(TAB_SCREENS.has(next) && TAB_SCREENS.has(current) ? 'tab' : 'forward');
          setHistory((prev) => [...prev.slice(-15), current]);
        }
        return next;
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [],
  );

  const goBack = useCallback(() => {
    setNavDirection('back');
    setHistory((prev) => {
      if (prev.length === 0) {
        setScreen(user || isGuest ? 'home' : 'login');
        return prev;
      }
      const next = prev[prev.length - 1];
      setScreen(next);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [user, isGuest]);

  const enterAsGuest = useCallback(() => {
    setIsGuest(true);
    setScreen('home');
    showToast('Modo vista previa activo. Inicia sesión con Google para guardar en la nube.', 'info');
  }, [showToast]);

  const signInWithGoogle = useCallback(
    async (options?: { asAdmin?: boolean }): Promise<boolean> => {
      try {
        const cred = await signInWithPopup(auth, googleProvider);
        const u = cred.user;
        let hasAdminDoc = false;
        try {
          const adm = await getDoc(doc(db, 'admins', u.uid));
          hasAdminDoc = adm.exists();
        } catch {
          hasAdminDoc = false;
        }
        const verifiedAdmin = Boolean(
          u.emailVerified && (u.email === ADMIN_EMAIL || hasAdminDoc),
        );
        setAdminDocFound(hasAdminDoc);

        if (options?.asAdmin) {
          if (verifiedAdmin) {
            setScreen('admin');
            showToast('Sesión iniciada.', 'success');
            return true;
          }
          setScreen('home');
          showToast('Sesión iniciada con Google.', 'success');
          return false;
        }

        if (
          verifiedAdmin &&
          (window.location.hash === '#admin' ||
            new URLSearchParams(window.location.search).get('panel') === 'admin')
        ) {
          setScreen('admin');
        }
        showToast('Sesión iniciada con Google.', 'success');
        return true;
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'No se pudo iniciar sesión.';
        showToast(
          msg.includes('popup-closed')
            ? 'Inicio de sesión cancelado.'
            : 'Error al iniciar sesión con Google.',
          'error',
        );
        return false;
      }
    },
    [showToast],
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string): Promise<{ ok: boolean; message?: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !password) {
        const msg = 'Ingresa tu correo y contraseña.';
        return { ok: false, message: msg };
      }
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const u = cred.user;
        setUser(u);
        setEmailVerified(Boolean(u.emailVerified));
        if (!u.emailVerified) {
          showToast('Verifica tu correo para activar tu cuenta.', 'info');
          return { ok: true };
        }
        setScreen('home');
        showToast('Sesión iniciada.', 'success');
        return { ok: true };
      } catch (error) {
        const msg = mapAuthError(error, 'No se pudo iniciar sesión. Intenta nuevamente.');
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
    },
    [showToast],
  );

  const registerWithEmail = useCallback(
    async (input: {
      fullName: string;
      username: string;
      email: string;
      password: string;
      comuna: string;
      position: Position;
    }): Promise<{ ok: boolean; message?: string }> => {
      const cleanName = input.fullName.trim().slice(0, 80);
      const cleanEmail = input.email.trim().toLowerCase();
      const cleanUser = input.username.trim().replace(/^@+/, '').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 18);
      const cleanComuna = input.comuna.trim().slice(0, 40) || 'Talcahuano';

      if (cleanName.length < 2) {
        return { ok: false, message: 'Ingresa tu nombre completo.' };
      }
      if (cleanUser.length < 2) {
        return { ok: false, message: 'Tu @apodo debe tener al menos 2 letras o números.' };
      }
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return { ok: false, message: 'Ingresa un correo electrónico válido.' };
      }
      if (input.password.length < 6) {
        return { ok: false, message: 'La contraseña debe tener al menos 6 caracteres.' };
      }

      try {
        auth.languageCode = 'es';
        const pending: PendingRegistrationProfile = {
          email: cleanEmail,
          fullName: cleanName,
          username: `@${cleanUser}`,
          comuna: cleanComuna,
          position: input.position,
        };
        try {
          sessionStorage.setItem(PENDING_REG_KEY, JSON.stringify(pending));
        } catch {
          // ignore storage errors
        }

        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, input.password);
        try {
          await updateProfile(cred.user, { displayName: cleanName });
        } catch {
          // non-fatal
        }
        try {
          await sendEmailVerification(cred.user);
        } catch {
          // user can resend from verification view
        }
        setUser(cred.user);
        setEmailVerified(Boolean(cred.user.emailVerified));
        showToast('Cuenta creada. Te enviamos un correo de verificación.', 'success');
        return { ok: true };
      } catch (error) {
        try {
          sessionStorage.removeItem(PENDING_REG_KEY);
        } catch {
          // ignore
        }
        const msg = mapAuthError(error, 'No se pudo crear la cuenta. Intenta nuevamente.');
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
    },
    [showToast],
  );

  const sendPasswordReset = useCallback(
    async (email: string): Promise<{ ok: boolean; message: string }> => {
      const cleanEmail = email.trim().toLowerCase();
      if (!cleanEmail || !cleanEmail.includes('@')) {
        return { ok: false, message: 'Escribe tu correo en el campo de arriba y vuelve a intentarlo.' };
      }
      try {
        auth.languageCode = 'es';
        await sendPasswordResetEmail(auth, cleanEmail);
        const msg = `Enviamos un enlace de recuperación a ${cleanEmail}. Revisa tu bandeja o spam.`;
        showToast('Correo de recuperación enviado.', 'success');
        return { ok: true, message: msg };
      } catch (error) {
        const msg = mapAuthError(error, 'No se pudo enviar el correo de recuperación.');
        return { ok: false, message: msg };
      }
    },
    [showToast],
  );

  const resendVerificationEmail = useCallback(async (): Promise<{ ok: boolean; message: string }> => {
    const current = auth.currentUser;
    if (!current) {
      return { ok: false, message: 'No hay una sesión activa.' };
    }
    try {
      auth.languageCode = 'es';
      await sendEmailVerification(current);
      const msg = 'Correo de verificación reenviado. Revisa tu bandeja de entrada y spam.';
      showToast('Correo reenviado.', 'success');
      return { ok: true, message: msg };
    } catch (error) {
      const msg = mapAuthError(error, 'No se pudo reenviar el correo. Espera un momento e intenta otra vez.');
      return { ok: false, message: msg };
    }
  }, [showToast]);

  const checkEmailVerified = useCallback(async (): Promise<{ ok: boolean; message?: string }> => {
    const current = auth.currentUser;
    if (!current) {
      return { ok: false, message: 'No hay una sesión activa.' };
    }
    try {
      await current.reload();
      await current.getIdToken(true);
      if (current.emailVerified) {
        setUser(current);
        setEmailVerified(true);
        setScreen('home');
        await hydrateSignedInUser(current);
        showToast('¡Correo verificado! Bienvenido a CompetiGol.', 'success');
        return { ok: true };
      }
      return {
        ok: false,
        message: 'Aún no detectamos la verificación. Abre el enlace de tu correo (revisa spam) y vuelve a presionar este botón.',
      };
    } catch (error) {
      const msg = mapAuthError(error, 'No se pudo comprobar tu verificación. Intenta nuevamente.');
      return { ok: false, message: msg };
    }
  }, [hydrateSignedInUser, showToast]);

  const signOutUser = useCallback(async () => {
    if (user) {
      await signOut(auth);
    }
    try {
      sessionStorage.removeItem(PENDING_REG_KEY);
    } catch {
      // ignore
    }
    setUser(null);
    setEmailVerified(false);
    setAdminDocFound(false);
    setIsGuest(false);
    setReports([]);
    setMatches([]);
    setTeams([]);
    setTournaments([]);
    setTeamMembers([]);
    setParticipantsByMatch({});
    setMessagesByMatch({});
    setJoinedMatchIds([]);
    setEnrolledTournamentIds([]);
    setProfiles([]);
    setFriendshipDocs([]);
    setTeamMessagesByTeam({});
    setTeamChatError(null);
    setIncomingTeamInvites([]);
    setSentTeamInvites([]);
    setProfile(DEFAULT_PROFILE);
    setPrivateUser(DEFAULT_PRIVATE_USER);
    setHistory([]);
    setScreen('login');
    showToast('Sesión cerrada.', 'info');
  }, [user, showToast]);

  const deleteMyProfile = useCallback(async (): Promise<boolean> => {
    if (user && user.emailVerified) {
      try {
        await deleteDoc(doc(db, 'publicProfiles', user.uid));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `publicProfiles/${user.uid}`);
        return false;
      }
      try {
        await deleteDoc(doc(db, 'users', user.uid));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${user.uid}`);
        return false;
      }
      try {
        await deleteUser(user);
      } catch {
        // If Firebase requires recent login for Auth deletion, sign out cleanly.
        try {
          await signOut(auth);
        } catch {
          // ignore
        }
      }
    }

    setUser(null);
    setEmailVerified(false);
    setAdminDocFound(false);
    setAdminModeState(false);
    setIsGuest(false);
    setReports([]);
    setMatches([]);
    setTeams([]);
    setTournaments([]);
    setTeamMembers([]);
    setParticipantsByMatch({});
    setMessagesByMatch({});
    setJoinedMatchIds([]);
    setEnrolledTournamentIds([]);
    setProfiles([]);
    setFriendshipDocs([]);
    setTeamMessagesByTeam({});
    setTeamChatError(null);
    setIncomingTeamInvites([]);
    setSentTeamInvites([]);
    setProfile(DEFAULT_PROFILE);
    setPrivateUser(DEFAULT_PRIVATE_USER);
    setHistory([]);
    setScreen('login');
    showToast('Tu perfil fue eliminado.', 'info');
    return true;
  }, [user, showToast]);

  const setTheme = useCallback(
    (next: 'light' | 'dark') => {
      setThemeState(next);
      setPrivateUser((prev) => ({ ...prev, theme: next }));
      if (user && user.emailVerified) {
        const ref = doc(db, 'users', user.uid);
        void updateDoc(ref, { theme: next, updatedAt: serverTimestamp() }).catch((err) => {
          console.warn('Could not persist theme:', err);
        });
      }
    },
    [user],
  );

  const toggleTheme = useCallback(() => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  }, [theme, setTheme]);

  const myTeam: Team =
    (profile.teamId ? teams.find((t) => t.id === profile.teamId) : undefined) ||
    teams.find(
      (t) =>
        (profile.uid && t.ownerId === profile.uid) ||
        (profile.username &&
          t.captainUsername.toLowerCase() === profile.username.toLowerCase()),
    ) || {
      id: '',
      name: 'Sin equipo',
      acronym: 'EQ',
      modality: 'f7',
      city: profile.city || 'Talcahuano',
      league: 'Sin liga',
      points: 0,
      color: 'c|1E3A2B|D6FC52',
      ownerId: user?.uid || profile.uid,
      captainUsername: profile.username,
      memberCount: 0,
      trophies: [],
    };

  // Real-time listener for active team chat messages when viewing team-chat and signed in
  const activeTeamChatId = (adminMode && adminInspectTeamId) ? adminInspectTeamId : myTeam.id;
  useEffect(() => {
    if (!authReady || !user || !emailVerified || screen !== 'team-chat' || !activeTeamChatId) {
      setTeamChatLoading(false);
      setTeamChatError(null);
      return;
    }
    const targetTeam = teams.find((t) => t.id === activeTeamChatId);
    if (!targetTeam || targetTeam.isDemo) {
      setTeamChatLoading(false);
      setTeamChatError(null);
      return;
    }

    const path = `teams/${activeTeamChatId}/messages`;
    setTeamChatLoading(true);
    setTeamChatError(null);
    const q = query(collection(db, path), orderBy('createdAt', 'asc'), limit(100));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const msgs: TeamChatMessage[] = snapshot.docs.map((ds) => {
          const d = ds.data();
          const ts = d.createdAt?.toDate?.();
          const timeLabel = ts
            ? `${String(ts.getHours()).padStart(2, '0')}:${String(ts.getMinutes()).padStart(2, '0')}`
            : 'Ahora';
          return {
            id: String(d.id || ds.id),
            teamId: activeTeamChatId,
            authorUid: String(d.authorUid || ''),
            authorName: String(d.authorName || '@Jugador'),
            authorInitials: String(d.authorInitials || 'JG'),
            authorPosition: d.authorPosition as Position | undefined,
            text: String(d.text || ''),
            timeLabel,
          };
        });
        setTeamMessagesByTeam((prev) => ({ ...prev, [activeTeamChatId]: msgs }));
        setTeamChatLoading(false);
        setTeamChatError(null);
      },
      (error) => {
        console.warn('Team chat listener error:', error);
        setTeamChatLoading(false);
        const code = (error as { code?: string })?.code || '';
        setTeamChatError(
          code === 'permission-denied'
            ? 'Necesitas estar en el plantel oficial del equipo para ver y enviar mensajes.'
            : 'No se pudo cargar el chat del equipo en este momento.',
        );
      },
    );
    return unsubscribe;
  }, [authReady, user, emailVerified, screen, activeTeamChatId, teams]);

  // Real-time listener for active team roster when viewing teams or team-chat
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !emailVerified ||
      !activeTeamChatId ||
      (screen !== 'teams' && screen !== 'team-chat')
    ) {
      return;
    }
    const targetTeam = teams.find((t) => t.id === activeTeamChatId);
    if (!targetTeam || targetTeam.isDemo) return;
    const path = `teams/${activeTeamChatId}/members`;
    const unsubscribe = onSnapshot(
      query(collection(db, path), limit(40)),
      (snapshot) => {
        const list: TeamMember[] = snapshot.docs.map((ds) => {
          const m = ds.data();
          return {
            uid: String(m.uid || ds.id),
            username: String(m.username || '@Jugador'),
            initials: String(m.initials || 'JG'),
            position: (m.position || 'Mediocampista') as Position,
            role: m.role === 'captain' ? 'captain' : 'member',
            verified: Boolean(m.verified),
          };
        });
        list.sort((a, b) => (a.role === 'captain' ? -1 : b.role === 'captain' ? 1 : a.username.localeCompare(b.username)));
        setTeamMembers(list);
      },
      (error) => {
        console.warn('Team members listener error:', error);
      },
    );
    return unsubscribe;
  }, [authReady, user, emailVerified, screen, activeTeamChatId, teams]);

  // Real-time listeners for incoming and sent team roster invitations
  useEffect(() => {
    if (!authReady || !user || !emailVerified) {
      setIncomingTeamInvites([]);
      setSentTeamInvites([]);
      return;
    }
    const mapDoc = (ds: { id: string; data: () => Record<string, unknown> }): TeamInviteEntry => {
      const d = ds.data();
      return {
        id: String(d.id || ds.id),
        teamId: String(d.teamId || ''),
        teamName: String(d.teamName || 'Equipo'),
        teamAcronym: String(d.teamAcronym || 'EQ'),
        teamModality: (d.teamModality || 'f7') as Modality,
        teamCity: String(d.teamCity || 'Talcahuano'),
        teamColor: d.teamColor ? String(d.teamColor) : undefined,
        inviterUid: String(d.inviterUid || ''),
        inviterUsername: String(d.inviterUsername || '@Capitan'),
        recipientUid: String(d.recipientUid || ''),
        recipientUsername: String(d.recipientUsername || '@Jugador'),
        recipientInitials: String(d.recipientInitials || 'JG'),
        recipientPosition: (d.recipientPosition || 'Mediocampista') as Position,
        recipientVerified: Boolean(d.recipientVerified),
        status: d.status === 'accepted' ? 'accepted' : 'pending',
      };
    };

    const unsubIn = onSnapshot(
      query(collection(db, 'teamInvites'), where('recipientUid', '==', user.uid), limit(50)),
      (snap) => {
        setIncomingTeamInvites(snap.docs.map(mapDoc).filter((i) => i.status === 'pending'));
      },
      (err) => {
        console.warn('Incoming teamInvites listener error:', err);
      },
    );

    const unsubSent = onSnapshot(
      query(collection(db, 'teamInvites'), where('inviterUid', '==', user.uid), limit(50)),
      (snap) => {
        setSentTeamInvites(snap.docs.map(mapDoc).filter((i) => i.status === 'pending'));
      },
      (err) => {
        console.warn('Sent teamInvites listener error:', err);
      },
    );

    return () => {
      unsubIn();
      unsubSent();
    };
  }, [authReady, user, emailVerified]);

  const updateProfileData: AppContextValue['updateProfileData'] = useCallback(
    async (updates) => {
      let normalizedUsername: string | undefined;
      if (updates.username !== undefined) {
        const cleanedCore = updates.username.trim().replace(/^@+/, '').replace(/\s+/g, '');
        if (cleanedCore.length < 2) {
          const msg = 'El apodo debe tener al menos 2 caracteres.';
          showToast(msg, 'error');
          return { ok: false, message: msg };
        }
        normalizedUsername = `@${cleanedCore}`.slice(0, 40);

        if (user && user.emailVerified) {
          try {
            const snap = await getDocs(query(collection(db, 'publicProfiles'), limit(100)));
            const targetLower = cleanedCore.toLowerCase();
            const duplicate = snap.docs.some((ds) => {
              if (ds.id === user.uid) return false;
              const other = String(ds.data().username || '').trim().replace(/^@+/, '').toLowerCase();
              return other === targetLower;
            });
            if (duplicate) {
              const msg = `El apodo ${normalizedUsername} ya está en uso. Elige otro.`;
              showToast(msg, 'error');
              return { ok: false, message: msg };
            }
          } catch (error) {
            console.error('Error checking username uniqueness:', error);
            const msg = 'No se pudo verificar si el apodo está disponible. Intenta nuevamente.';
            showToast(msg, 'error');
            return { ok: false, message: msg };
          }
        }
      }

      const basePub: PublicProfile = updates.resetForNewUser
        ? {
            uid: safeId('local'),
            username: normalizedUsername ?? '@Jugador',
            initials: normalizedUsername ? makeInitials(normalizedUsername) : 'JG',
            position: updates.position ?? 'Mediocampista',
            city: updates.comuna ? updates.comuna.slice(0, 60) : 'Talcahuano',
            league: 'Sin liga',
            points: 0,
            reputation: 0,
            attendanceRate: 0,
            matchesPlayed: 0,
            cupsWon: 0,
            starsWon: 0,
            verified: false,
            tags: [],
          }
        : profile;

      const nextPub: PublicProfile = {
        ...basePub,
        username: normalizedUsername ?? basePub.username,
        initials: normalizedUsername ? makeInitials(normalizedUsername) : basePub.initials,
        position: updates.position ?? basePub.position,
        city: updates.comuna ? updates.comuna.slice(0, 60) : basePub.city,
      };
      const nextPriv: PrivateUser = {
        ...privateUser,
        fullName: updates.fullName !== undefined ? updates.fullName.slice(0, 80) : privateUser.fullName,
        rut: updates.resetForNewUser
          ? updates.rut ?? ''
          : updates.rut !== undefined
            ? updates.rut.slice(0, 20)
            : privateUser.rut,
        comuna: updates.comuna !== undefined ? updates.comuna.slice(0, 60) : privateUser.comuna,
        phone: updates.resetForNewUser
          ? updates.phone ?? ''
          : updates.phone !== undefined
            ? updates.phone.slice(0, 30)
            : privateUser.phone,
        preferredModality: updates.preferredModality ?? privateUser.preferredModality,
        searchRadiusKm: updates.searchRadiusKm ?? privateUser.searchRadiusKm,
        notificationsEnabled:
          updates.notificationsEnabled !== undefined
            ? updates.notificationsEnabled
            : privateUser.notificationsEnabled,
      };

      if (user && user.emailVerified) {
        try {
          await updateDoc(doc(db, 'publicProfiles', user.uid), {
            username: nextPub.username,
            initials: nextPub.initials,
            position: nextPub.position,
            city: nextPub.city,
            updatedAt: serverTimestamp(),
          });
          await updateDoc(doc(db, 'users', user.uid), {
            fullName: nextPriv.fullName,
            rut: nextPriv.rut,
            comuna: nextPriv.comuna,
            phone: nextPriv.phone,
            preferredModality: nextPriv.preferredModality,
            searchRadiusKm: nextPriv.searchRadiusKm,
            notificationsEnabled: nextPriv.notificationsEnabled,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `users/${user.uid}`);
          return { ok: false, message: 'No se pudieron guardar los cambios.' };
        }
      }

      setProfile(nextPub);
      setPrivateUser(nextPriv);
      if (updates.resetForNewUser) {
        setProfiles((prev) =>
          prev.some((p) => p.uid === nextPub.uid)
            ? prev.map((p) => (p.uid === nextPub.uid ? nextPub : p))
            : [...prev, nextPub],
        );
      } else {
        setProfiles((prev) => prev.map((p) => (p.uid === nextPub.uid ? nextPub : p)));
      }

      if (user && user.emailVerified) {
        showToast('Datos guardados en tu cuenta.', 'success');
      } else {
        showToast('Cambios guardados en esta sesión.', 'success');
      }
      return { ok: true };
    },
    [profile, privateUser, user, showToast],
  );

  const createMatch = useCallback(
    async (input: CreateMatchInput): Promise<Match | null> => {
      const id = safeId('match');
      const filled = Math.max(0, input.totalSpots - input.openSpots);
      const newMatch: Match = {
        id,
        title: input.title.trim().slice(0, 80),
        location: input.location.trim().slice(0, 100),
        city: input.city.trim().slice(0, 60) || 'Talcahuano',
        distanceKm: 1.2,
        dateLabel: input.dateLabel.trim().slice(0, 40),
        timeLabel: input.timeLabel.trim().slice(0, 20),
        modality: input.modality,
        kind: input.kind,
        matchType: input.matchType,
        feeClp: Math.max(0, Math.min(100000, Math.round(input.feeClp))),
        totalSpots: input.totalSpots,
        filledSpots: filled,
        openSpots: input.openSpots,
        openToNearby: input.openToNearby,
        homeTeamName: myTeam.name,
        homeTeamAcronym: myTeam.acronym,
        homeTeamLeague: myTeam.league,
        awayTeamName: input.awayTeamName || '',
        awayTeamAcronym: input.awayTeamAcronym || '',
        awayTeamLeague: '',
        organizerUid: user?.uid || profile.uid,
        organizerName: profile.username,
        organizerRating: profile.reputation,
        status: input.openSpots === 0 ? 'confirmed' : 'open',
        isDemo: !user,
      };

      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'matches', id), {
            id: newMatch.id,
            title: newMatch.title,
            location: newMatch.location,
            city: newMatch.city,
            distanceKm: newMatch.distanceKm,
            dateLabel: newMatch.dateLabel,
            timeLabel: newMatch.timeLabel,
            modality: newMatch.modality,
            kind: newMatch.kind,
            matchType: newMatch.matchType,
            feeClp: newMatch.feeClp,
            totalSpots: newMatch.totalSpots,
            filledSpots: newMatch.filledSpots,
            openSpots: newMatch.openSpots,
            openToNearby: newMatch.openToNearby,
            homeTeamName: newMatch.homeTeamName,
            homeTeamAcronym: newMatch.homeTeamAcronym,
            homeTeamLeague: newMatch.homeTeamLeague,
            awayTeamName: newMatch.awayTeamName || '',
            awayTeamAcronym: newMatch.awayTeamAcronym || '',
            awayTeamLeague: '',
            organizerUid: user.uid,
            organizerName: newMatch.organizerName,
            organizerRating: newMatch.organizerRating,
            status: newMatch.status,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await setDoc(doc(db, 'matches', id, 'participants', user.uid), {
            uid: user.uid,
            username: profile.username,
            initials: profile.initials,
            teamSide: 'home',
            position: profile.position,
            status: 'confirmed',
            verified: profile.verified,
            joinedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `matches/${id}`);
        }
      }

      setMatches((prev) => [newMatch, ...prev]);
      setJoinedMatchIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
      setParticipantsByMatch((prev) => ({
        ...prev,
        [id]: [
          {
            uid: user?.uid || profile.uid,
            username: profile.username,
            initials: profile.initials,
            teamSide: 'home',
            position: profile.position,
            status: 'confirmed',
            verified: profile.verified,
          },
        ],
      }));
      setMessagesByMatch((prev) => ({ ...prev, [id]: [] }));
      showToast('Partido publicado correctamente.', 'success');
      return newMatch;
    },
    [myTeam, profile, user, showToast],
  );

  const joinOrLeaveMatch = useCallback(
    async (matchId: string) => {
      const target = matches.find((m) => m.id === matchId);
      if (!target) return;
      const alreadyJoined = joinedMatchIds.includes(matchId);
      const nextFilled = alreadyJoined
        ? Math.max(0, target.filledSpots - 1)
        : Math.min(target.totalSpots, target.filledSpots + 1);
      const nextOpen = target.totalSpots - nextFilled;
      const nextStatus = nextOpen === 0 ? 'confirmed' : 'open';

      if (user && user.emailVerified && !target.isDemo) {
        try {
          await updateDoc(doc(db, 'matches', matchId), {
            filledSpots: nextFilled,
            openSpots: nextOpen,
            status: nextStatus,
            updatedAt: serverTimestamp(),
          });
          if (alreadyJoined) {
            await deleteDoc(doc(db, 'matches', matchId, 'participants', user.uid));
          } else {
            await setDoc(doc(db, 'matches', matchId, 'participants', user.uid), {
              uid: user.uid,
              username: profile.username,
              initials: profile.initials,
              teamSide: 'home',
              position: profile.position,
              status: 'confirmed',
              verified: profile.verified,
              joinedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `matches/${matchId}`);
        }
      }

      setMatches((prev) =>
        prev.map((m) =>
          m.id === matchId
            ? { ...m, filledSpots: nextFilled, openSpots: nextOpen, status: nextStatus }
            : m,
        ),
      );
      setJoinedMatchIds((prev) =>
        alreadyJoined ? prev.filter((id) => id !== matchId) : [...prev, matchId],
      );
      setParticipantsByMatch((prev) => {
        const list = prev[matchId] ? [...prev[matchId]] : [];
        const idx = list.findIndex((p) => p.uid === (user?.uid || profile.uid) || p.username === profile.username);
        if (idx >= 0) {
          list[idx] = { ...list[idx], status: alreadyJoined ? 'pending' : 'confirmed' };
        } else if (!alreadyJoined) {
          list.unshift({
            uid: user?.uid || profile.uid,
            username: profile.username,
            initials: profile.initials,
            teamSide: 'home',
            position: profile.position,
            status: 'confirmed',
            verified: profile.verified,
          });
        }
        return { ...prev, [matchId]: list };
      });

      showToast(
        alreadyJoined ? 'Asistencia cancelada.' : 'Asistencia confirmada. ¡Nos vemos en la cancha!',
        alreadyJoined ? 'info' : 'success',
      );
    },
    [matches, joinedMatchIds, user, profile, showToast],
  );

  const submitJoinRequest = useCallback(
    async (matchId: string, position: Position, message: string): Promise<boolean> => {
      const target = matches.find((m) => m.id === matchId);
      if (!target) return false;
      const uid = user?.uid || profile.uid;
      const participant: MatchParticipant = {
        uid,
        username: profile.username,
        initials: profile.initials,
        teamSide: 'home',
        position,
        status: 'pending',
        verified: profile.verified,
      };

      if (user && user.emailVerified && !target.isDemo) {
        try {
          await setDoc(doc(db, 'matches', matchId, 'participants', user.uid), {
            uid: user.uid,
            username: profile.username,
            initials: profile.initials,
            teamSide: 'home',
            position,
            status: 'pending',
            verified: profile.verified,
            joinedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.CREATE,
            `matches/${matchId}/participants/${user.uid}`,
          );
          return false;
        }
      }

      const cleanMsg = message.trim().slice(0, 160);
      if (cleanMsg) {
        setJoinRequestNotes((prev) => {
          const next = { ...prev, [`${matchId}:${uid}`]: cleanMsg };
          try {
            localStorage.setItem('cg-join-request-notes', JSON.stringify(next));
          } catch {
            // ignore storage errors
          }
          return next;
        });
      }

      setParticipantsByMatch((prev) => {
        const list = prev[matchId] ? [...prev[matchId]] : [];
        const idx = list.findIndex((p) => p.uid === uid);
        if (idx >= 0) {
          list[idx] = participant;
        } else {
          list.unshift(participant);
        }
        return { ...prev, [matchId]: list };
      });
      setJoinedMatchIds((prev) => prev.filter((id) => id !== matchId));
      showToast('Solicitud enviada al organizador.', 'success');
      return true;
    },
    [matches, user, profile, showToast],
  );

  const cancelJoinRequest = useCallback(
    async (matchId: string) => {
      const target = matches.find((m) => m.id === matchId);
      const uid = user?.uid || profile.uid;
      if (user && user.emailVerified && target && !target.isDemo) {
        try {
          await deleteDoc(doc(db, 'matches', matchId, 'participants', user.uid));
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.DELETE,
            `matches/${matchId}/participants/${user.uid}`,
          );
        }
      }
      setParticipantsByMatch((prev) => ({
        ...prev,
        [matchId]: (prev[matchId] || []).filter((p) => p.uid !== uid),
      }));
      setJoinedMatchIds((prev) => prev.filter((id) => id !== matchId));
      showToast('Solicitud cancelada.', 'info');
    },
    [matches, user, profile.uid, showToast],
  );

  const decideJoinRequest = useCallback(
    async (
      matchId: string,
      applicantUid: string,
      decision: 'accept' | 'reject' | 'undo',
      previousStatus?: 'pending' | 'confirmed' | 'rejected',
      applicantSnapshot?: MatchParticipant,
    ) => {
      const target = matches.find((m) => m.id === matchId);
      if (!target) return;
      const list = participantsByMatch[matchId] || [];
      const existing = list.find((p) => p.uid === applicantUid) || applicantSnapshot;
      if (!existing) return;

      let nextFilled = target.filledSpots;
      if (decision === 'accept' && existing.status !== 'confirmed') {
        nextFilled = Math.min(target.totalSpots, target.filledSpots + 1);
      } else if (decision === 'undo' && previousStatus === 'confirmed') {
        nextFilled = Math.max(0, target.filledSpots - 1);
      }
      const nextOpen = Math.max(0, target.totalSpots - nextFilled);
      const nextStatus = nextOpen === 0 ? 'confirmed' : 'open';

      if (user && user.emailVerified && !target.isDemo) {
        try {
          const partRef = doc(db, 'matches', matchId, 'participants', applicantUid);
          if (decision === 'accept') {
            await updateDoc(partRef, { status: 'confirmed', teamSide: existing.teamSide });
            await updateDoc(doc(db, 'matches', matchId), {
              filledSpots: nextFilled,
              openSpots: nextOpen,
              status: nextStatus,
              updatedAt: serverTimestamp(),
            });
          } else if (decision === 'reject') {
            await deleteDoc(partRef);
          } else {
            await setDoc(partRef, {
              uid: existing.uid,
              username: existing.username,
              initials: existing.initials,
              teamSide: existing.teamSide,
              position: existing.position,
              status: 'pending',
              verified: existing.verified,
              joinedAt: serverTimestamp(),
            });
            if (previousStatus === 'confirmed') {
              await updateDoc(doc(db, 'matches', matchId), {
                filledSpots: nextFilled,
                openSpots: nextOpen,
                status: nextStatus,
                updatedAt: serverTimestamp(),
              });
            }
          }
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.UPDATE,
            `matches/${matchId}/participants/${applicantUid}`,
          );
        }
      }

      if (decision === 'accept') {
        setMatches((prev) =>
          prev.map((m) =>
            m.id === matchId
              ? { ...m, filledSpots: nextFilled, openSpots: nextOpen, status: nextStatus }
              : m,
          ),
        );
        setParticipantsByMatch((prev) => ({
          ...prev,
          [matchId]: (prev[matchId] || []).map((p) =>
            p.uid === applicantUid ? { ...p, status: 'confirmed' } : p,
          ),
        }));
        showToast(`${existing.username} quedó confirmado en el partido.`, 'success');
      } else if (decision === 'reject') {
        setParticipantsByMatch((prev) => ({
          ...prev,
          [matchId]: (prev[matchId] || []).filter((p) => p.uid !== applicantUid),
        }));
        showToast(`Solicitud de ${existing.username} rechazada.`, 'info');
      } else {
        setMatches((prev) =>
          prev.map((m) =>
            m.id === matchId
              ? { ...m, filledSpots: nextFilled, openSpots: nextOpen, status: nextStatus }
              : m,
          ),
        );
        setParticipantsByMatch((prev) => {
          const curr = prev[matchId] || [];
          const has = curr.some((p) => p.uid === applicantUid);
          return {
            ...prev,
            [matchId]: has
              ? curr.map((p) => (p.uid === applicantUid ? { ...p, status: 'pending' } : p))
              : [{ ...existing, status: 'pending' }, ...curr],
          };
        });
        showToast('Decisión deshecha.', 'info');
      }
    },
    [matches, participantsByMatch, user, showToast],
  );

  const sendMatchMessage = useCallback(
    async (matchId: string, text: string) => {
      const clean = text.trim().slice(0, 400);
      if (!clean) return;
      const target = matches.find((m) => m.id === matchId);
      const id = safeId('msg');
      const newMsg: MatchMessage = {
        id,
        matchId,
        authorUid: user?.uid || profile.uid,
        authorName: profile.username,
        authorInitials: profile.initials,
        text: clean,
        timeLabel: formatNowTime(),
      };

      if (user && user.emailVerified && target && !target.isDemo) {
        try {
          await setDoc(doc(db, 'matches', matchId, 'messages', id), {
            id,
            matchId,
            authorUid: user.uid,
            authorName: profile.username,
            authorInitials: profile.initials,
            text: clean,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `matches/${matchId}/messages/${id}`);
        }
      } else {
        setMessagesByMatch((prev) => ({
          ...prev,
          [matchId]: [...(prev[matchId] || []), newMsg],
        }));
      }
    },
    [matches, user, profile],
  );

  const submitPostMatch: AppContextValue['submitPostMatch'] = useCallback(
    async (payload) => {
      const target = matches.find((m) => m.id === payload.matchId);
      if (user && user.emailVerified && target && !target.isDemo) {
        try {
          await setDoc(doc(db, 'matches', payload.matchId, 'ratings', user.uid), {
            id: user.uid,
            matchId: payload.matchId,
            authorUid: user.uid,
            honoredRival: payload.honoredRival,
            honorTags: payload.honorTags.slice(0, 6),
            mvpPlayer: payload.mvpPlayer.slice(0, 50),
            homeScore: payload.homeScore,
            awayScore: payload.awayScore,
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(
            error,
            OperationType.CREATE,
            `matches/${payload.matchId}/ratings/${user.uid}`,
          );
        }
      }
      setMatches((prev) =>
        prev.map((m) =>
          m.id === payload.matchId
            ? { ...m, homeScore: payload.homeScore, awayScore: payload.awayScore }
            : m,
        ),
      );
      showToast(
        `Marcador ${payload.homeScore} – ${payload.awayScore} registrado. Esperando confirmación rival.`,
        'success',
      );
    },
    [matches, user, showToast],
  );

  const setPlayerAttendance = useCallback(
    (matchId: string, uid: string, status: 'present' | 'absent') => {
      setAttendanceByMatch((prev) => {
        const next = { ...prev, [`${matchId}:${uid}`]: status };
        try {
          localStorage.setItem('cg-match-attendance', JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
    },
    [],
  );

  const markTeamAllPresent = useCallback(
    (matchId: string, side: 'home' | 'away') => {
      const list = (participantsByMatch[matchId] || []).filter(
        (p) => p.teamSide === side && p.status !== 'pending',
      );
      if (list.length === 0) return;
      setAttendanceByMatch((prev) => {
        const next = { ...prev };
        for (const p of list) {
          next[`${matchId}:${p.uid}`] = 'present';
        }
        try {
          localStorage.setItem('cg-match-attendance', JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      showToast('Todos los jugadores marcados como presentes.', 'success');
    },
    [participantsByMatch, showToast],
  );

  const startLiveMatch = useCallback(
    (matchId: string, durationMin = 60) => {
      setStartedMatches((prev) => {
        if (prev[matchId]) return prev;
        const next = {
          ...prev,
          [matchId]: {
            startedAt: Date.now(),
            durationMin,
            pausedRemainingSec: null,
          },
        };
        try {
          localStorage.setItem('cg-started-matches', JSON.stringify(next));
        } catch {
          // ignore storage errors
        }
        return next;
      });
      showToast('Partido iniciado. Reloj en vivo activado.', 'success');
    },
    [showToast],
  );

  const toggleLiveTimerPause = useCallback((matchId: string) => {
    setStartedMatches((prev) => {
      const current = prev[matchId];
      if (!current) return prev;
      const totalSec = current.durationMin * 60;
      const isPaused =
        typeof current.pausedRemainingSec === 'number' &&
        current.pausedRemainingSec !== null;
      let nextEntry: { startedAt: number; durationMin: number; pausedRemainingSec?: number | null };
      if (isPaused) {
        const rem = Math.max(0, current.pausedRemainingSec ?? totalSec);
        nextEntry = {
          ...current,
          startedAt: Date.now() - (totalSec - rem) * 1000,
          pausedRemainingSec: null,
        };
      } else {
        const elapsed = Math.floor((Date.now() - current.startedAt) / 1000);
        const rem = Math.max(0, totalSec - elapsed);
        nextEntry = {
          ...current,
          pausedRemainingSec: rem,
        };
      }
      const next = { ...prev, [matchId]: nextEntry };
      try {
        localStorage.setItem('cg-started-matches', JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const updateLiveScore = useCallback(
    async (matchId: string, homeScore: number, awayScore: number) => {
      const safeHome = Math.max(0, Math.min(99, Math.round(homeScore)));
      const safeAway = Math.max(0, Math.min(99, Math.round(awayScore)));
      setMatches((prev) =>
        prev.map((m) =>
          m.id === matchId ? { ...m, homeScore: safeHome, awayScore: safeAway } : m,
        ),
      );
      const target = matches.find((m) => m.id === matchId);
      const canWrite =
        user &&
        user.emailVerified &&
        target &&
        !target.isDemo &&
        target.status !== 'completed' &&
        (target.organizerUid === user.uid || isAdmin);
      if (canWrite) {
        try {
          await updateDoc(doc(db, 'matches', matchId), {
            homeScore: safeHome,
            awayScore: safeAway,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `matches/${matchId}`);
        }
      }
    },
    [matches, user, isAdmin],
  );

  const submitReport = useCallback(
    async (targetType: 'match' | 'player' | 'team', targetId: string, reason: string) => {
      const id = safeId('rep');
      const localItem: ReportItem = {
        id,
        reporterUid: user?.uid || profile.uid,
        targetType,
        targetId: targetId.slice(0, 128),
        reason: reason.slice(0, 120),
        status: 'open',
        createdAtLabel: 'Ahora',
        isDemo: !user,
      };
      if (user && user.emailVerified) {
        try {
          await setDoc(doc(db, 'reports', id), {
            id,
            reporterUid: user.uid,
            targetType,
            targetId: localItem.targetId,
            reason: localItem.reason,
            status: 'open',
            createdAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `reports/${id}`);
        }
      }
      setReports((prev) => [localItem, ...prev]);
      showToast('Reporte enviado al equipo de moderación.', 'info');
    },
    [user, profile.uid, showToast],
  );

  const createTeam: AppContextValue['createTeam'] = useCallback(
    async (input) => {
      const cleanName = input.name.trim().slice(0, 60);
      const cleanAcronym =
        input.acronym.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'EQP';
      const cleanCity = input.city.trim().slice(0, 60) || profile.city || 'Talcahuano';
      const cleanColor = input.color.trim().slice(0, 20) || 'c|1E3A2B|D6FC52';
      if (cleanName.length < 2) {
        showToast('Ingresa un nombre válido para tu equipo.', 'error');
        return null;
      }
      if (cleanAcronym.length < 2) {
        showToast('El acrónimo debe tener al menos 2 caracteres.', 'error');
        return null;
      }

      const id = safeId('team');
      const ownerId = user?.uid || profile.uid;
      const newTeam: Team = {
        id,
        name: cleanName,
        acronym: cleanAcronym,
        modality: input.modality,
        city: cleanCity,
        league: 'Sin liga',
        points: 0,
        color: cleanColor,
        ownerId,
        captainUsername: profile.username,
        memberCount: 1,
        trophies: [],
        isDemo: !user,
      };
      const captainMember: TeamMember = {
        uid: ownerId,
        username: profile.username,
        initials: profile.initials,
        position: profile.position,
        role: 'captain',
        verified: profile.verified,
      };

      if (user && user.emailVerified) {
        try {
          // Create parent team doc first so security rules on members subcollection pass exists()/get()
          await setDoc(doc(db, 'teams', id), {
            id: newTeam.id,
            name: newTeam.name,
            acronym: newTeam.acronym,
            modality: newTeam.modality,
            city: newTeam.city,
            league: newTeam.league,
            points: newTeam.points,
            color: newTeam.color,
            ownerId: newTeam.ownerId,
            captainUsername: newTeam.captainUsername,
            memberCount: newTeam.memberCount,
            trophies: [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await Promise.all([
            setDoc(doc(db, 'teams', id, 'members', ownerId), {
              uid: captainMember.uid,
              username: captainMember.username,
              initials: captainMember.initials,
              position: captainMember.position,
              role: 'captain',
              verified: captainMember.verified,
              joinedAt: serverTimestamp(),
            }),
            updateDoc(doc(db, 'publicProfiles', user.uid), {
              teamId: id,
              teamName: newTeam.name,
              updatedAt: serverTimestamp(),
            }),
          ]);
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, `teams/${id}`);
          return null;
        }
      }

      setTeams((prev) => [newTeam, ...prev]);
      setTeamMembers([captainMember]);
      setProfile((prev) => ({ ...prev, teamId: id, teamName: newTeam.name }));
      setProfiles((prev) =>
        prev.map((p) =>
          p.uid === ownerId ? { ...p, teamId: id, teamName: newTeam.name } : p,
        ),
      );
      showToast(`Equipo ${newTeam.name} creado con éxito.`, 'success');
      return newTeam;
    },
    [user, profile, showToast],
  );

  const joinTeamByCode: AppContextValue['joinTeamByCode'] = useCallback(
    async (rawCode) => {
      const normalized = rawCode.trim().toUpperCase().replace(/[^A-Z0-9-]/g, '');
      if (!normalized) {
        return { ok: false, message: 'Ingresa un código válido o crea tu propio equipo.' };
      }

      if (!user || !user.emailVerified) {
        return {
          ok: false,
          message: 'Inicia sesión con Google para unirte a un equipo oficial.',
        };
      }

      let serverTeams: Team[] = [];
      try {
        const snap = await getDocs(query(collection(db, 'teams'), limit(100)));
        serverTeams = snap.docs.map((ds) => {
          const t = ds.data();
          return {
            id: String(t.id || ds.id),
            name: String(t.name || ''),
            acronym: String(t.acronym || 'EQ'),
            modality: (t.modality || 'f7') as Modality,
            city: String(t.city || 'Talcahuano'),
            league: String(t.league || 'Sin liga'),
            points: Number(t.points || 0),
            color: t.color ? String(t.color) : undefined,
            ownerId: String(t.ownerId || ''),
            captainUsername: String(t.captainUsername || '@Capitan'),
            memberCount: Number(t.memberCount || 1),
            trophies: Array.isArray(t.trophies) ? t.trophies : [],
            isDemo: false,
          };
        });
        setTeams(serverTeams);
      } catch (error) {
        console.error('Error querying teams by code:', error);
        return { ok: false, message: 'No se pudo consultar el servidor. Intenta nuevamente.' };
      }

      const year = String(new Date().getFullYear());
      const matched = serverTeams.find((t) => {
        const acr = t.acronym.toUpperCase();
        return (
          `${acr}-${year}` === normalized ||
          `${acr}-2026` === normalized ||
          acr === normalized ||
          t.id.toUpperCase() === normalized
        );
      });
      if (!matched) {
        return {
          ok: false,
          message: `No encontramos un club con el código ${normalized}. Verifica con tu capitán o crea tu propio equipo.`,
        };
      }

      const safeStr = (val: string, fallback: string, min: number, max: number) => {
        const trimmed = (val || '').trim();
        return (trimmed.length >= min ? trimmed : fallback).slice(0, max);
      };
      const safePos: Position =
        profile.position === 'Arquero' ||
        profile.position === 'Defensa' ||
        profile.position === 'Mediocampista' ||
        profile.position === 'Delantero'
          ? profile.position
          : 'Mediocampista';

      try {
        const memberRef = doc(db, 'teams', matched.id, 'members', user.uid);
        const existingMemberSnap = await getDoc(memberRef);
        const alreadyMember = existingMemberSnap.exists();

        if (!alreadyMember && matched.memberCount >= 40) {
          return { ok: false, message: `${matched.name} ya alcanzó el máximo de jugadores.` };
        }

        const batch = writeBatch(db);
        if (!alreadyMember) {
          batch.set(memberRef, {
            uid: user.uid,
            username: safeStr(profile.username, '@Jugador', 2, 40),
            initials: safeStr(profile.initials, 'JG', 1, 4),
            position: safePos,
            role: 'member',
            verified: Boolean(profile.verified),
            joinedAt: serverTimestamp(),
          });
          batch.update(doc(db, 'teams', matched.id), {
            memberCount: Math.min(40, Math.max(0, matched.memberCount) + 1),
            updatedAt: serverTimestamp(),
          });
        }
        batch.update(doc(db, 'publicProfiles', user.uid), {
          teamId: matched.id,
          teamName: safeStr(matched.name, 'Equipo', 2, 60),
          updatedAt: serverTimestamp(),
        });
        await batch.commit();

        const nextCount = alreadyMember ? matched.memberCount : Math.min(40, Math.max(0, matched.memberCount) + 1);
        setTeams((prev) =>
          prev.map((t) => (t.id === matched.id ? { ...t, memberCount: nextCount } : t)),
        );
        setProfile((prev) => ({ ...prev, teamId: matched.id, teamName: matched.name }));
        setProfiles((prev) =>
          prev.map((p) =>
            p.uid === user.uid ? { ...p, teamId: matched.id, teamName: matched.name } : p,
          ),
        );

        const memSnap = await getDocs(
          query(collection(db, 'teams', matched.id, 'members'), limit(40)),
        );
        if (!memSnap.empty) {
          const list: TeamMember[] = memSnap.docs.map((ds) => {
            const m = ds.data();
            return {
              uid: String(m.uid || ds.id),
              username: String(m.username || '@Jugador'),
              initials: String(m.initials || 'JG'),
              position: (m.position || 'Mediocampista') as Position,
              role: m.role === 'captain' ? 'captain' : 'member',
              verified: Boolean(m.verified),
            };
          });
          list.sort((a, b) => (a.role === 'captain' ? -1 : b.role === 'captain' ? 1 : a.username.localeCompare(b.username)));
          setTeamMembers(list);
        }

        const msg = alreadyMember
          ? `Ya formas parte del plantel de ${matched.name}.`
          : `Te uniste al plantel oficial de ${matched.name} (${matched.acronym}).`;
        showToast(msg, 'success');
        return { ok: true, message: msg, team: { ...matched, memberCount: nextCount } };
      } catch (error) {
        console.error('Error joining team by code:', error);
        return { ok: false, message: 'No pudimos completar tu ingreso al plantel. Intenta nuevamente.' };
      }
    },
    [user, profile.username, profile.initials, profile.position, profile.verified, showToast],
  );

  const updateTeamDetails: AppContextValue['updateTeamDetails'] = useCallback(
    async (updates) => {
      const target = myTeam;
      if (!target.id) return;
      const cleanAcronym =
        updates.acronym.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'EQP';
      const nextColor = updates.color ? updates.color.slice(0, 20) : target.color;
      setTeams((prev) =>
        prev.map((t) =>
          t.id === target.id
            ? {
                ...t,
                name: updates.name.slice(0, 60),
                acronym: cleanAcronym,
                city: updates.city.slice(0, 60),
                modality: updates.modality,
                color: nextColor,
              }
            : t,
        ),
      );
      if (profile.teamId === target.id) {
        setProfile((prev) => ({ ...prev, teamName: updates.name.slice(0, 60) }));
      }
      if (user && user.emailVerified && target.ownerId === user.uid) {
        try {
          await updateDoc(doc(db, 'teams', target.id), {
            name: updates.name.slice(0, 60),
            acronym: cleanAcronym,
            city: updates.city.slice(0, 60),
            modality: updates.modality,
            ...(nextColor ? { color: nextColor } : {}),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `teams/${target.id}`);
        }
      }
      showToast('Datos del equipo actualizados.', 'success');
    },
    [myTeam, profile.teamId, user, showToast],
  );

  const deleteMyTeam: AppContextValue['deleteMyTeam'] = useCallback(
    async (teamId) => {
      const target = teams.find((t) => t.id === teamId);
      if (!target) return false;
      const canDelete = isAdmin || (user && target.ownerId === user.uid) || (!user && target.ownerId === profile.uid);
      if (!canDelete) {
        showToast('Solo el capitán o un administrador puede eliminar el equipo.', 'error');
        return false;
      }

      if (user && user.emailVerified) {
        try {
          const memSnap = await getDocs(
            query(collection(db, 'teams', teamId, 'members'), limit(100)),
          );
          if (!memSnap.empty) {
            const batch = writeBatch(db);
            memSnap.docs.forEach((ds) => batch.delete(ds.ref));
            await batch.commit();
          }
          await deleteDoc(doc(db, 'teams', teamId));
          if (profile.teamId === teamId) {
            await updateDoc(doc(db, 'publicProfiles', user.uid), {
              teamId: deleteField(),
              teamName: deleteField(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `teams/${teamId}`);
          return false;
        }
      }

      setTeams((prev) => prev.filter((t) => t.id !== teamId));
      setTeamMembers([]);
      if (profile.teamId === teamId) {
        setProfile((prev) => ({ ...prev, teamId: undefined, teamName: undefined }));
        setProfiles((prev) =>
          prev.map((p) =>
            p.uid === profile.uid ? { ...p, teamId: undefined, teamName: undefined } : p,
          ),
        );
      }
      showToast(`Equipo ${target.name} eliminado.`, 'info');
      return true;
    },
    [teams, isAdmin, user, profile.uid, profile.teamId, showToast],
  );

  const inviteTeamMember: AppContextValue['inviteTeamMember'] = useCallback(
    async (rawUsername, positionOverride, teamIdOverride) => {
      const targetTeamId = teamIdOverride || myTeam.id;
      const targetTeam = teams.find((t) => t.id === targetTeamId) || (myTeam.id === targetTeamId ? myTeam : null);
      if (!targetTeam || !targetTeam.id) {
        return { ok: false, message: 'No hay un equipo activo para enviar la invitación.' };
      }
      if (!user || !user.emailVerified) {
        const msg = 'Inicia sesión con Google para invitar jugadores registrados.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
      if (targetTeam.ownerId !== user.uid && !isAdmin) {
        const msg = 'Solo el capitán del equipo puede enviar invitaciones.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      const cleaned = rawUsername.trim();
      const targetCore = cleaned.replace(/^@+/, '').trim().toLowerCase();
      if (!targetCore || targetCore.length < 2) {
        return { ok: false, message: 'Ingresa un @apodo válido (mínimo 2 caracteres).' };
      }
      const displayHandle = `@${cleaned.replace(/^@+/, '').trim()}`;
      const normalizeHandle = (value: string) => value.trim().replace(/^@+/, '').toLowerCase();

      if (targetCore === normalizeHandle(profile.username)) {
        const msg = 'Ya formas parte de este equipo.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      let serverProfiles: PublicProfile[] = [];
      try {
        const snap = await getDocs(query(collection(db, 'publicProfiles'), limit(100)));
        serverProfiles = snap.docs.map((ds) => {
          const p = ds.data();
          return {
            uid: String(p.uid || ds.id),
            username: String(p.username || ''),
            initials: String(p.initials || 'JG'),
            position: (p.position || 'Mediocampista') as Position,
            city: String(p.city || 'Talcahuano'),
            league: String(p.league || 'Sin liga'),
            points: Number(p.points || 0),
            reputation: Number(p.reputation || 0),
            attendanceRate: Number(p.attendanceRate || 0),
            matchesPlayed: Number(p.matchesPlayed || 0),
            cupsWon: Number(p.cupsWon || 0),
            starsWon: Number(p.starsWon || 0),
            verified: Boolean(p.verified),
            teamId: p.teamId,
            teamName: p.teamName,
            tags: Array.isArray(p.tags) ? p.tags : [],
          };
        });
        if (serverProfiles.length > 0) {
          setProfiles(serverProfiles);
        }
      } catch (error) {
        console.error('Error querying publicProfiles for team invite:', error);
        const msg = 'No se pudo consultar el servidor. Intenta nuevamente.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      const matched = serverProfiles.find((p) => normalizeHandle(p.username) === targetCore);
      if (!matched) {
        const msg = `El usuario ${displayHandle} no existe o no está registrado.`;
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
      if (matched.uid === user.uid) {
        return { ok: false, message: 'No puedes invitarte a ti mismo.' };
      }

      const inviteId = `${targetTeam.id}__${matched.uid}`;
      const inviteRef = doc(db, 'teamInvites', inviteId);
      const safeStr = (val: string, fallback: string, min: number, max: number) => {
        const trimmed = (val || '').trim();
        return (trimmed.length >= min ? trimmed : fallback).slice(0, max);
      };
      const safePos = (val: string): Position =>
        val === 'Arquero' || val === 'Defensa' || val === 'Mediocampista' || val === 'Delantero'
          ? val
          : 'Mediocampista';

      try {
        const memberSnap = await getDoc(doc(db, 'teams', targetTeam.id, 'members', matched.uid));
        if (memberSnap.exists()) {
          const msg = `${matched.username} ya es parte del plantel de ${targetTeam.name}.`;
          showToast(msg, 'info');
          return { ok: false, message: msg };
        }
        const existingInvite = await getDoc(inviteRef);
        if (existingInvite.exists() && existingInvite.data().status === 'pending') {
          const msg = `Ya hay una invitación pendiente para ${matched.username}.`;
          showToast(msg, 'info');
          return { ok: false, message: msg };
        }

        await setDoc(inviteRef, {
          id: inviteId,
          teamId: targetTeam.id,
          teamName: safeStr(targetTeam.name, 'Equipo', 2, 60),
          teamAcronym: safeStr(targetTeam.acronym, 'EQ', 2, 4),
          teamModality: targetTeam.modality,
          teamCity: safeStr(targetTeam.city, 'Talcahuano', 2, 60),
          ...(targetTeam.color ? { teamColor: targetTeam.color.slice(0, 20) } : {}),
          inviterUid: user.uid,
          inviterUsername: safeStr(profile.username, '@Capitan', 2, 40),
          recipientUid: matched.uid,
          recipientUsername: safeStr(matched.username, '@Jugador', 2, 40),
          recipientInitials: safeStr(matched.initials, 'JG', 1, 4),
          recipientPosition: safePos(positionOverride || matched.position),
          recipientVerified: Boolean(matched.verified),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const msg = `Invitación enviada a ${matched.username}. Esperando que acepte.`;
        showToast(msg, 'success');
        return { ok: true, message: msg };
      } catch (error) {
        console.error('Error creating team invite:', error);
        const msg = 'No se pudo enviar la invitación al equipo.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
    },
    [myTeam, teams, user, isAdmin, profile.username, showToast],
  );

  const acceptTeamInvite = useCallback(
    async (inviteId: string): Promise<boolean> => {
      if (!user || !user.emailVerified || !inviteId) return false;
      const invite = incomingTeamInvites.find((i) => i.id === inviteId);
      if (!invite) return false;

      const safeStr = (val: string, fallback: string, min: number, max: number) => {
        const trimmed = (val || '').trim();
        return (trimmed.length >= min ? trimmed : fallback).slice(0, max);
      };
      const safePos: Position =
        invite.recipientPosition === 'Arquero' ||
        invite.recipientPosition === 'Defensa' ||
        invite.recipientPosition === 'Mediocampista' ||
        invite.recipientPosition === 'Delantero'
          ? invite.recipientPosition
          : profile.position;

      try {
        const teamSnap = await getDoc(doc(db, 'teams', invite.teamId));
        if (!teamSnap.exists()) {
          await deleteDoc(doc(db, 'teamInvites', inviteId));
          showToast('Este equipo ya no existe.', 'error');
          return false;
        }
        const td = teamSnap.data();
        const currentCount = Number(td.memberCount || 0);
        const memberRef = doc(db, 'teams', invite.teamId, 'members', user.uid);
        const memberSnap = await getDoc(memberRef);
        const alreadyMember = memberSnap.exists();

        const batch = writeBatch(db);
        if (!alreadyMember) {
          batch.set(memberRef, {
            uid: user.uid,
            username: safeStr(profile.username, '@Jugador', 2, 40),
            initials: safeStr(profile.initials, 'JG', 1, 4),
            position: safePos,
            role: 'member',
            verified: Boolean(profile.verified),
            joinedAt: serverTimestamp(),
          });
          batch.update(doc(db, 'teams', invite.teamId), {
            memberCount: Math.min(40, Math.max(0, currentCount) + 1),
            updatedAt: serverTimestamp(),
          });
        }
        batch.update(doc(db, 'publicProfiles', user.uid), {
          teamId: invite.teamId,
          teamName: safeStr(String(td.name || invite.teamName), 'Equipo', 2, 60),
          updatedAt: serverTimestamp(),
        });
        batch.delete(doc(db, 'teamInvites', inviteId));
        await batch.commit();

        const nextCount = alreadyMember ? currentCount : Math.min(40, Math.max(0, currentCount) + 1);
        setTeams((prev) =>
          prev.map((t) => (t.id === invite.teamId ? { ...t, memberCount: nextCount } : t)),
        );
        setProfile((prev) => ({
          ...prev,
          teamId: invite.teamId,
          teamName: String(td.name || invite.teamName),
        }));
        setProfiles((prev) =>
          prev.map((p) =>
            p.uid === user.uid
              ? { ...p, teamId: invite.teamId, teamName: String(td.name || invite.teamName) }
              : p,
          ),
        );
        showToast(`¡Bienvenido a ${String(td.name || invite.teamName)}!`, 'success');
        return true;
      } catch (error) {
        console.error('Error accepting team invite:', error);
        showToast('No se pudo aceptar la invitación al equipo.', 'error');
        return false;
      }
    },
    [user, incomingTeamInvites, profile.username, profile.initials, profile.position, profile.verified, showToast],
  );

  const rejectTeamInvite = useCallback(
    async (inviteId: string): Promise<boolean> => {
      if (!user || !user.emailVerified || !inviteId) return false;
      const isOutgoing = sentTeamInvites.some((i) => i.id === inviteId);
      try {
        await deleteDoc(doc(db, 'teamInvites', inviteId));
        showToast(isOutgoing ? 'Invitación cancelada.' : 'Invitación rechazada.', 'info');
        return true;
      } catch (error) {
        console.error('Error deleting team invite:', error);
        showToast('No se pudo actualizar la invitación.', 'error');
        return false;
      }
    },
    [user, sentTeamInvites, showToast],
  );

  const leaveMyTeam = useCallback(
    async (teamId: string): Promise<boolean> => {
      if (!user || !user.emailVerified || !teamId) return false;
      const target = teams.find((t) => t.id === teamId);
      if (!target) return false;
      if (target.ownerId === user.uid) {
        showToast('Como capitán, puedes eliminar el equipo desde Editar.', 'info');
        return false;
      }
      try {
        const teamSnap = await getDoc(doc(db, 'teams', teamId));
        const currentCount = teamSnap.exists() ? Number(teamSnap.data().memberCount || 1) : 1;
        const memberRef = doc(db, 'teams', teamId, 'members', user.uid);
        const memberSnap = await getDoc(memberRef);

        const batch = writeBatch(db);
        if (memberSnap.exists()) {
          batch.delete(memberRef);
          batch.update(doc(db, 'teams', teamId), {
            memberCount: Math.max(0, currentCount - 1),
            updatedAt: serverTimestamp(),
          });
        }
        if (profile.teamId === teamId) {
          batch.update(doc(db, 'publicProfiles', user.uid), {
            teamId: deleteField(),
            teamName: deleteField(),
            updatedAt: serverTimestamp(),
          });
        }
        await batch.commit();

        setTeams((prev) =>
          prev.map((t) =>
            t.id === teamId
              ? { ...t, memberCount: memberSnap.exists() ? Math.max(0, currentCount - 1) : t.memberCount }
              : t,
          ),
        );
        if (profile.teamId === teamId) {
          setProfile((prev) => ({ ...prev, teamId: undefined, teamName: undefined }));
          setProfiles((prev) =>
            prev.map((p) =>
              p.uid === user.uid ? { ...p, teamId: undefined, teamName: undefined } : p,
            ),
          );
          setTeamMembers([]);
        }
        showToast(`Saliste de ${target.name}.`, 'info');
        return true;
      } catch (error) {
        console.error('Error leaving team:', error);
        showToast('No se pudo salir del equipo.', 'error');
        return false;
      }
    },
    [user, teams, profile.teamId, showToast],
  );

  const removeTeamMember = useCallback(
    async (uid: string) => {
      const targetTeamId = (adminMode && adminInspectTeamId) ? adminInspectTeamId : myTeam.id;
      const targetTeam = teams.find((t) => t.id === targetTeamId) || myTeam;
      if (!targetTeam.id) return;
      const nextCount = Math.max(1, teamMembers.length - 1);
      setTeamMembers((prev) => prev.filter((m) => m.uid !== uid));
      setTeams((prev) =>
        prev.map((t) => (t.id === targetTeam.id ? { ...t, memberCount: nextCount } : t)),
      );
      if (user && user.emailVerified && (targetTeam.ownerId === user.uid || isAdmin)) {
        try {
          const batch = writeBatch(db);
          batch.delete(doc(db, 'teams', targetTeam.id, 'members', uid));
          batch.update(doc(db, 'teams', targetTeam.id), {
            memberCount: nextCount,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        } catch {
          // ignore if member not in Firestore
        }
      }
      showToast('Jugador removido del plantel.', 'info');
    },
    [adminMode, adminInspectTeamId, myTeam, teams, teamMembers.length, user, isAdmin, showToast],
  );

  const toggleTournamentEnrollment = useCallback(
    async (tournamentId: string) => {
      const target = tournaments.find((t) => t.id === tournamentId);
      if (!target) return;
      const already = enrolledTournamentIds.includes(tournamentId);
      const nextCount = already
        ? Math.max(0, target.enrolledCount - 1)
        : Math.min(target.totalTeams, target.enrolledCount + 1);

      if (user && user.emailVerified && !target.isDemo) {
        try {
          const batch = writeBatch(db);
          batch.update(doc(db, 'tournaments', tournamentId), {
            enrolledCount: nextCount,
            updatedAt: serverTimestamp(),
          });
          const enrollRef = doc(db, 'tournaments', tournamentId, 'enrollments', myTeam.id);
          if (already) {
            batch.delete(enrollRef);
          } else {
            batch.set(enrollRef, {
              teamId: myTeam.id,
              teamName: myTeam.name,
              ownerId: user.uid,
              enrolledAt: serverTimestamp(),
            });
          }
          await batch.commit();
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `tournaments/${tournamentId}`);
        }
      }

      setTournaments((prev) =>
        prev.map((t) => (t.id === tournamentId ? { ...t, enrolledCount: nextCount } : t)),
      );
      setEnrolledTournamentIds((prev) =>
        already ? prev.filter((id) => id !== tournamentId) : [...prev, tournamentId],
      );
      showToast(
        already ? `${myTeam.name} retirado del torneo.` : `¡${myTeam.name} inscrito en ${target.name}!`,
        already ? 'info' : 'success',
      );
    },
    [tournaments, enrolledTournamentIds, myTeam, user, showToast],
  );

  const refreshCloudData = useCallback(async () => {
    if (!user) return;
    await hydrateSignedInUser(user);
    showToast('Datos actualizados desde Firestore.', 'success');
  }, [user, hydrateSignedInUser, showToast]);

  const seedInitialCloudData = useCallback(async () => {
    if (!user || !isAdmin) {
      showToast('Solo administración puede sincronizar los datos.', 'info');
      return;
    }
    await refreshCloudData();
  }, [user, isAdmin, refreshCloudData, showToast]);

  const adminUpdateMatch = useCallback(
    async (matchId: string, updates: Partial<Match>) => {
      if (!isAdmin || !user) return;
      const existingMatch = matches.find((m) => m.id === matchId);
      if (!existingMatch) return;
      const totalSpots = Math.max(2, Math.min(44, updates.totalSpots ?? existingMatch.totalSpots));
      const filledSpots = Math.max(0, Math.min(totalSpots, updates.filledSpots ?? existingMatch.filledSpots));
      const next: Match = {
        ...existingMatch,
        ...updates,
        totalSpots,
        filledSpots,
        openSpots: Math.max(0, totalSpots - filledSpots),
        feeClp: Math.max(0, Math.min(100000, Math.round(updates.feeClp ?? existingMatch.feeClp))),
        isDemo: false,
      };
      try {
        const ref = doc(db, 'matches', matchId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            title: next.title.trim().slice(0, 80),
            location: next.location.trim().slice(0, 100),
            city: next.city.trim().slice(0, 60) || 'Talcahuano',
            dateLabel: next.dateLabel.trim().slice(0, 40),
            timeLabel: next.timeLabel.trim().slice(0, 20),
            feeClp: next.feeClp,
            totalSpots: next.totalSpots,
            filledSpots: next.filledSpots,
            openSpots: next.openSpots,
            status: next.status,
            homeScore: next.homeScore ?? 0,
            awayScore: next.awayScore ?? 0,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            id: next.id,
            title: next.title.trim().slice(0, 80),
            location: next.location.trim().slice(0, 100),
            city: next.city.trim().slice(0, 60) || 'Talcahuano',
            distanceKm: next.distanceKm ?? 1.5,
            dateLabel: next.dateLabel.trim().slice(0, 40),
            timeLabel: next.timeLabel.trim().slice(0, 20),
            modality: next.modality,
            kind: next.kind,
            matchType: next.matchType,
            feeClp: next.feeClp,
            totalSpots: next.totalSpots,
            filledSpots: next.filledSpots,
            openSpots: next.openSpots,
            openToNearby: next.openToNearby,
            homeTeamName: next.homeTeamName.trim().slice(0, 60),
            homeTeamAcronym: next.homeTeamAcronym.trim().toUpperCase().slice(0, 4) || 'LOC',
            homeTeamLeague: next.homeTeamLeague || '',
            awayTeamName: next.awayTeamName || '',
            awayTeamAcronym: next.awayTeamAcronym || '',
            awayTeamLeague: next.awayTeamLeague || '',
            organizerUid: existingMatch.organizerUid.startsWith('seed_') ? user.uid : existingMatch.organizerUid,
            organizerName: next.organizerName,
            organizerRating: next.organizerRating,
            status: next.status,
            homeScore: next.homeScore ?? 0,
            awayScore: next.awayScore ?? 0,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setMatches((prev) => prev.map((m) => (m.id === matchId ? next : m)));
        showToast('Partido actualizado.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `matches/${matchId}`);
      }
    },
    [isAdmin, user, matches, showToast],
  );

  const adminDeleteMatch = useCallback(
    async (matchId: string) => {
      if (!isAdmin || !user) return;
      try {
        await deleteDoc(doc(db, 'matches', matchId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `matches/${matchId}`);
      }
      setMatches((prev) => prev.filter((m) => m.id !== matchId));
      setParticipantsByMatch((prev) => {
        const next = { ...prev };
        delete next[matchId];
        return next;
      });
      setMessagesByMatch((prev) => {
        const next = { ...prev };
        delete next[matchId];
        return next;
      });
      setJoinedMatchIds((prev) => prev.filter((id) => id !== matchId));
      setSelectedMatchId((prev) => (prev === matchId ? '' : prev));
      showToast('Partido eliminado.', 'info');
    },
    [isAdmin, user, showToast],
  );

  const adminClearAllMatches = useCallback(async () => {
    if (!isAdmin || !user) return;
    try {
      const snap = await getDocs(query(collection(db, 'matches'), limit(100)));
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((ds) => batch.delete(ds.ref));
        await batch.commit();
      }
      setMatches([]);
      setParticipantsByMatch({});
      setMessagesByMatch({});
      setJoinedMatchIds([]);
      setSelectedMatchId('');
      showToast('Todos los partidos fueron eliminados.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'matches');
    }
  }, [isAdmin, user, showToast]);

  const adminCreateTeam: AppContextValue['adminCreateTeam'] = useCallback(
    async (input) => {
      if (!isAdmin || !user) return;
      const id = safeId('team');
      const acronym = input.acronym.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4) || 'EQP';
      const newTeam: Team = {
        id,
        name: input.name.trim().slice(0, 60),
        acronym,
        modality: input.modality,
        city: input.city.trim().slice(0, 60) || 'Talcahuano',
        league: input.league.trim().slice(0, 40) || 'Liga Oro II',
        points: Math.max(0, Math.min(100000, Math.round(input.points))),
        color: (input.color || 'c|1E3A2B|D6FC52').slice(0, 20),
        ownerId: user.uid,
        captainUsername: (input.captainUsername.trim().startsWith('@')
          ? input.captainUsername.trim()
          : `@${input.captainUsername.trim() || 'Capitan'}`).slice(0, 40),
        memberCount: 1,
        trophies: [],
        isDemo: false,
      };
      try {
        await setDoc(doc(db, 'teams', id), {
          ...newTeam,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setTeams((prev) => [newTeam, ...prev]);
        showToast('Equipo creado en Firestore.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `teams/${id}`);
      }
    },
    [isAdmin, user, showToast],
  );

  const adminUpdateTeam = useCallback(
    async (teamId: string, updates: Partial<Team>) => {
      if (!isAdmin || !user) return;
      const existingTeam = teams.find((t) => t.id === teamId);
      if (!existingTeam) return;
      const acronym = (updates.acronym ?? existingTeam.acronym)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, '')
        .slice(0, 4) || 'EQP';
      const next: Team = {
        ...existingTeam,
        ...updates,
        acronym,
        points: Math.max(0, Math.min(100000, Math.round(updates.points ?? existingTeam.points))),
        isDemo: false,
      };
      try {
        const ref = doc(db, 'teams', teamId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            name: next.name.trim().slice(0, 60),
            acronym: next.acronym,
            modality: next.modality,
            city: next.city.trim().slice(0, 60),
            league: next.league.trim().slice(0, 40),
            points: next.points,
            color: (next.color || 'c|1E3A2B|D6FC52').slice(0, 20),
            captainUsername: next.captainUsername.trim().slice(0, 40),
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            id: next.id,
            name: next.name.trim().slice(0, 60),
            acronym: next.acronym,
            modality: next.modality,
            city: next.city.trim().slice(0, 60),
            league: next.league.trim().slice(0, 40),
            points: next.points,
            color: next.color || '#132A1E',
            ownerId: existingTeam.ownerId.startsWith('seed_') ? user.uid : existingTeam.ownerId,
            captainUsername: next.captainUsername.trim().slice(0, 40),
            memberCount: next.memberCount,
            trophies: next.trophies || [],
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setTeams((prev) => prev.map((t) => (t.id === teamId ? next : t)));
        showToast('Equipo actualizado.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `teams/${teamId}`);
      }
    },
    [isAdmin, user, teams, showToast],
  );

  const adminDeleteTeam = useCallback(
    async (teamId: string) => {
      if (!isAdmin || !user) return;
      try {
        await deleteDoc(doc(db, 'teams', teamId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `teams/${teamId}`);
        return;
      }
      setTeams((prev) => prev.filter((t) => t.id !== teamId));
      if (profile.teamId === teamId) {
        setProfile((prev) => ({ ...prev, teamId: undefined, teamName: undefined }));
        setTeamMembers([]);
      }
      showToast('Equipo eliminado de Firestore.', 'info');
    },
    [isAdmin, user, profile.teamId, showToast],
  );

  const adminClearAllTeams = useCallback(async () => {
    if (!isAdmin || !user) return;
    try {
      const snap = await getDocs(query(collection(db, 'teams'), limit(100)));
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((ds) => batch.delete(ds.ref));
        await batch.commit();
      }
      setTeams([]);
      setTeamMembers([]);
      setProfile((prev) => ({ ...prev, teamId: undefined, teamName: undefined }));
      showToast('Todos los equipos fueron eliminados de Firestore.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'teams');
    }
  }, [isAdmin, user, showToast]);

  const adminCreateTournament: AppContextValue['adminCreateTournament'] = useCallback(
    async (input) => {
      if (!isAdmin || !user) return;
      const id = safeId('tourney');
      const totalTeams = Math.max(2, Math.min(64, Math.round(input.totalTeams)));
      const enrolledCount = Math.max(0, Math.min(totalTeams, Math.round(input.enrolledCount)));
      const newT: Tournament = {
        id,
        name: input.name.trim().slice(0, 80),
        cupName: input.cupName.trim().slice(0, 60) || input.name.trim().slice(0, 60),
        modality: input.modality,
        dateLabel: input.dateLabel.trim().slice(0, 40),
        venue: input.venue.trim().slice(0, 60),
        organizerLabel: input.organizerLabel.trim().slice(0, 60) || 'Administración',
        status: input.status,
        totalTeams,
        enrolledCount,
        champion: input.champion?.trim().slice(0, 60) || '',
        pointsMultiplier: Math.max(1, Math.min(5, Number(input.pointsMultiplier) || 2)),
        isDemo: false,
      };
      try {
        await setDoc(doc(db, 'tournaments', id), {
          id: newT.id,
          name: newT.name,
          cupName: newT.cupName,
          modality: newT.modality,
          dateLabel: newT.dateLabel,
          venue: newT.venue,
          organizerLabel: newT.organizerLabel,
          status: newT.status,
          totalTeams: newT.totalTeams,
          enrolledCount: newT.enrolledCount,
          champion: newT.champion || '',
          pointsMultiplier: newT.pointsMultiplier,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setTournaments((prev) => [newT, ...prev]);
        showToast('Torneo creado en Firestore.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `tournaments/${id}`);
      }
    },
    [isAdmin, user, showToast],
  );

  const adminUpdateTournament = useCallback(
    async (tournamentId: string, updates: Partial<Tournament>) => {
      if (!isAdmin || !user) return;
      const existingT = tournaments.find((t) => t.id === tournamentId);
      if (!existingT) return;
      const totalTeams = Math.max(2, Math.min(64, Math.round(updates.totalTeams ?? existingT.totalTeams)));
      const enrolledCount = Math.max(0, Math.min(totalTeams, Math.round(updates.enrolledCount ?? existingT.enrolledCount)));
      const next: Tournament = {
        ...existingT,
        ...updates,
        totalTeams,
        enrolledCount,
        pointsMultiplier: Math.max(1, Math.min(5, Number(updates.pointsMultiplier ?? existingT.pointsMultiplier) || 2)),
        isDemo: false,
      };
      try {
        const ref = doc(db, 'tournaments', tournamentId);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          await updateDoc(ref, {
            name: next.name.trim().slice(0, 80),
            cupName: next.cupName.trim().slice(0, 60),
            modality: next.modality,
            dateLabel: next.dateLabel.trim().slice(0, 40),
            venue: next.venue.trim().slice(0, 60),
            organizerLabel: next.organizerLabel.trim().slice(0, 60),
            status: next.status,
            totalTeams: next.totalTeams,
            enrolledCount: next.enrolledCount,
            champion: next.champion?.trim().slice(0, 60) || '',
            pointsMultiplier: next.pointsMultiplier,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(ref, {
            id: next.id,
            name: next.name.trim().slice(0, 80),
            cupName: next.cupName.trim().slice(0, 60),
            modality: next.modality,
            dateLabel: next.dateLabel.trim().slice(0, 40),
            venue: next.venue.trim().slice(0, 60),
            organizerLabel: next.organizerLabel.trim().slice(0, 60),
            status: next.status,
            totalTeams: next.totalTeams,
            enrolledCount: next.enrolledCount,
            champion: next.champion?.trim().slice(0, 60) || '',
            pointsMultiplier: next.pointsMultiplier,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        setTournaments((prev) => prev.map((t) => (t.id === tournamentId ? next : t)));
        showToast('Torneo actualizado.', 'success');
      } catch (error) {
        handleFirestoreError(error, OperationType.WRITE, `tournaments/${tournamentId}`);
      }
    },
    [isAdmin, user, tournaments, showToast],
  );

  const adminDeleteTournament = useCallback(
    async (tournamentId: string) => {
      if (!isAdmin || !user) return;
      try {
        await deleteDoc(doc(db, 'tournaments', tournamentId));
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `tournaments/${tournamentId}`);
        return;
      }
      setTournaments((prev) => prev.filter((t) => t.id !== tournamentId));
      setEnrolledTournamentIds((prev) => prev.filter((id) => id !== tournamentId));
      setSelectedTournamentId((prev) => (prev === tournamentId ? '' : prev));
      showToast('Torneo eliminado de Firestore.', 'info');
    },
    [isAdmin, user, showToast],
  );

  const adminClearAllTournaments = useCallback(async () => {
    if (!isAdmin || !user) return;
    try {
      const snap = await getDocs(query(collection(db, 'tournaments'), limit(100)));
      if (!snap.empty) {
        const batch = writeBatch(db);
        snap.docs.forEach((ds) => batch.delete(ds.ref));
        await batch.commit();
      }
      setTournaments([]);
      setEnrolledTournamentIds([]);
      setSelectedTournamentId('');
      showToast('Todos los torneos fueron eliminados de Firestore.', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'tournaments');
    }
  }, [isAdmin, user, showToast]);

  const adminUpdatePlayer = useCallback(
    async (uid: string, updates: Partial<PublicProfile>) => {
      if (!isAdmin || !user) return;
      const existingP = profiles.find((p) => p.uid === uid);
      if (!existingP) return;
      const next: PublicProfile = {
        ...existingP,
        ...updates,
        points: Math.max(0, Math.min(100000, Math.round(updates.points ?? existingP.points))),
        reputation: Math.max(0, Math.min(5, Number(updates.reputation ?? existingP.reputation))),
      };
      if (!uid.startsWith('seed_')) {
        try {
          await updateDoc(doc(db, 'publicProfiles', uid), {
            league: next.league.trim().slice(0, 40),
            points: next.points,
            reputation: next.reputation,
            verified: Boolean(next.verified),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `publicProfiles/${uid}`);
        }
      }
      setProfiles((prev) => prev.map((p) => (p.uid === uid ? next : p)));
      if (profile.uid === uid) {
        setProfile(next);
      }
      showToast(`Perfil ${next.username} actualizado.`, 'success');
    },
    [isAdmin, user, profiles, profile.uid, showToast],
  );

  const adminDeletePlayer = useCallback(
    async (uid: string) => {
      if (!isAdmin || !user) return;
      if (uid === user.uid) {
        showToast('No puedes eliminar tu perfil de administrador.', 'error');
        return;
      }
      if (!uid.startsWith('seed_') && uid !== 'guest') {
        try {
          await deleteDoc(doc(db, 'publicProfiles', uid));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `publicProfiles/${uid}`);
          return;
        }
      }
      setProfiles((prev) => prev.filter((p) => p.uid !== uid));
      setSelectedPlayerUid((prev) => (prev === uid ? '' : prev));
      showToast('Perfil eliminado.', 'info');
    },
    [isAdmin, user, showToast],
  );

  const adminClearExamplePlayers = useCallback(async () => {
    if (!isAdmin || !user) return;
    const toRemove = profiles.filter((p) => !isProtectedPlayerProfile(p, user.uid));
    if (toRemove.length === 0) {
      showToast('No hay usuarios adicionales para limpiar.', 'info');
      return;
    }
    try {
      const cloudToDelete = toRemove.filter((p) => !p.uid.startsWith('seed_') && p.uid !== 'guest');
      if (cloudToDelete.length > 0) {
        const batch = writeBatch(db);
        cloudToDelete.forEach((p) => batch.delete(doc(db, 'publicProfiles', p.uid)));
        await batch.commit();
      }
      const removedIds = new Set(toRemove.map((p) => p.uid));
      setProfiles((prev) => prev.filter((p) => !removedIds.has(p.uid)));
      setSelectedPlayerUid((prev) => (removedIds.has(prev) ? '' : prev));
      showToast(`Se eliminaron ${toRemove.length} perfiles. @Diego, @Olivia y tu cuenta siguen intactos.`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'publicProfiles');
    }
  }, [isAdmin, user, profiles, showToast]);

  const adminUpdateReportStatus = useCallback(
    async (reportId: string, status: 'open' | 'reviewed') => {
      if (!isAdmin || !user) return;
      const target = reports.find((r) => r.id === reportId);
      if (target && !target.isDemo) {
        try {
          await updateDoc(doc(db, 'reports', reportId), { status });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, `reports/${reportId}`);
        }
      }
      setReports((prev) => prev.map((r) => (r.id === reportId ? { ...r, status } : r)));
      showToast(status === 'reviewed' ? 'Reporte marcado como revisado.' : 'Reporte reabierto.', 'success');
    },
    [isAdmin, user, reports, showToast],
  );

  const adminDeleteReport = useCallback(
    async (reportId: string) => {
      if (!isAdmin || !user) return;
      const target = reports.find((r) => r.id === reportId);
      if (target && !target.isDemo) {
        try {
          await deleteDoc(doc(db, 'reports', reportId));
        } catch (error) {
          handleFirestoreError(error, OperationType.DELETE, `reports/${reportId}`);
        }
      }
      setReports((prev) => prev.filter((r) => r.id !== reportId));
      showToast('Reporte eliminado.', 'info');
    },
    [isAdmin, user, reports, showToast],
  );

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => {
      const next = prev.map((n) => ({ ...n, unread: false }));
      try {
        const raw = localStorage.getItem('cg-read-notifications');
        const readIds = new Set<string>(raw ? JSON.parse(raw) : []);
        next.forEach((n) => readIds.add(n.id));
        localStorage.setItem('cg-read-notifications', JSON.stringify(Array.from(readIds)));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  const activeStorageUid = user?.uid || profile.uid || 'guest';
  const profileCustomization: ProfileCustomization =
    customizationByUid[activeStorageUid] || DEFAULT_PROFILE_CUSTOMIZATION;

  const { friends, incomingFriendRequests, outgoingFriendRequests } = React.useMemo(() => {
    const accepted: FriendEntry[] = [];
    const incoming: FriendEntry[] = [];
    const outgoing: FriendEntry[] = [];
    const myUid = user?.uid || '';
    if (!myUid) {
      return { friends: accepted, incomingFriendRequests: incoming, outgoingFriendRequests: outgoing };
    }
    const profileMap = new Map(profiles.map((p) => [p.uid, p]));
    friendshipDocs.forEach((docItem) => {
      const iAmRequester = docItem.requesterUid === myUid;
      const otherUid = iAmRequester ? docItem.recipientUid : docItem.requesterUid;
      const liveOther = profileMap.get(otherUid);
      const entry: FriendEntry = {
        friendshipId: docItem.id,
        uid: otherUid,
        username: liveOther?.username || (iAmRequester ? docItem.recipientUsername : docItem.requesterUsername),
        initials: liveOther?.initials || (iAmRequester ? docItem.recipientInitials : docItem.requesterInitials),
        position: liveOther?.position || (iAmRequester ? docItem.recipientPosition : docItem.requesterPosition),
        city: liveOther?.city || (iAmRequester ? docItem.recipientCity : docItem.requesterCity),
        verified: liveOther?.verified ?? (iAmRequester ? docItem.recipientVerified : docItem.requesterVerified),
        status: docItem.status === 'accepted' ? 'connected' : 'pending',
        direction: iAmRequester ? 'outgoing' : 'incoming',
      };
      if (docItem.status === 'accepted') {
        accepted.push(entry);
      } else if (iAmRequester) {
        outgoing.push(entry);
      } else {
        incoming.push(entry);
      }
    });
    return {
      friends: accepted,
      incomingFriendRequests: incoming,
      outgoingFriendRequests: outgoing,
    };
  }, [friendshipDocs, profiles, user?.uid]);

  const combinedNotifications: NotificationItem[] = React.useMemo(() => {
    const reqItems: NotificationItem[] = incomingFriendRequests.map((req) => ({
      id: `freq_${req.friendshipId}`,
      title: 'Solicitud de amistad',
      subtitle: `${req.username} quiere agregarte a su lista de amigos.`,
      time: 'Nueva',
      unread: true,
      targetScreen: 'club',
    }));
    const teamReqItems: NotificationItem[] = incomingTeamInvites.map((inv) => ({
      id: `tinv_${inv.id}`,
      title: 'Invitación a equipo',
      subtitle: `${inv.inviterUsername} te invitó a unirte a ${inv.teamName}.`,
      time: 'Nueva',
      unread: true,
      targetScreen: 'club',
    }));
    return [...teamReqItems, ...reqItems, ...notifications];
  }, [incomingFriendRequests, incomingTeamInvites, notifications]);

  const saveProfileCustomization = useCallback(
    (next: ProfileCustomization) => {
      const key = user?.uid || profile.uid || 'guest';
      setCustomizationByUid((prev) => {
        const updated = { ...prev, [key]: next };
        try {
          localStorage.setItem('cg-profile-customization', JSON.stringify(updated));
        } catch {
          // ignore storage errors
        }
        return updated;
      });
      showToast('Tarjeta de perfil actualizada.', 'success');
    },
    [user?.uid, profile.uid, showToast],
  );

  const addFriend = useCallback(
    async (rawInput: string): Promise<{ ok: boolean; message: string }> => {
      if (!user || !user.emailVerified) {
        const msg = 'Inicia sesión con Google para enviar solicitudes de amistad.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      const cleaned = rawInput.trim();
      const targetCore = cleaned.replace(/^@+/, '').trim().toLowerCase();
      if (!targetCore || targetCore.length < 2) {
        const msg = 'Ingresa un @apodo válido (mínimo 2 caracteres).';
        return { ok: false, message: msg };
      }
      const displayHandle = `@${cleaned.replace(/^@+/, '').trim()}`;

      const normalizeHandle = (value: string) =>
        value.trim().replace(/^@+/, '').toLowerCase();

      if (targetCore === normalizeHandle(profile.username)) {
        const msg = 'No puedes agregarte a ti mismo.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      let serverProfiles: PublicProfile[] = [];
      try {
        const snap = await getDocs(query(collection(db, 'publicProfiles'), limit(100)));
        serverProfiles = snap.docs.map((ds) => {
          const p = ds.data();
          return {
            uid: String(p.uid || ds.id),
            username: String(p.username || ''),
            initials: String(p.initials || 'JG'),
            position: (p.position || 'Mediocampista') as Position,
            city: String(p.city || 'Talcahuano'),
            league: String(p.league || 'Sin liga'),
            points: Number(p.points || 0),
            reputation: Number(p.reputation || 0),
            attendanceRate: Number(p.attendanceRate || 0),
            matchesPlayed: Number(p.matchesPlayed || 0),
            cupsWon: Number(p.cupsWon || 0),
            starsWon: Number(p.starsWon || 0),
            verified: Boolean(p.verified),
            teamId: p.teamId,
            teamName: p.teamName,
            tags: Array.isArray(p.tags) ? p.tags : [],
          };
        });
        if (serverProfiles.length > 0) {
          setProfiles(serverProfiles);
        }
      } catch (error) {
        console.error('Error querying publicProfiles for friend request:', error);
        const msg = 'No se pudo consultar el servidor. Intenta nuevamente.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      const matched = serverProfiles.find(
        (p) => normalizeHandle(p.username) === targetCore,
      );

      if (!matched) {
        const msg = `El usuario ${displayHandle} no existe o no está registrado.`;
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      if (matched.uid === user.uid) {
        const msg = 'No puedes agregarte a ti mismo.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }

      const sortedUsers = [user.uid, matched.uid].sort();
      const friendshipId = `${sortedUsers[0]}__${sortedUsers[1]}`;
      const friendshipRef = doc(db, 'friendships', friendshipId);

      try {
        const existingSnap = await getDoc(friendshipRef);
        if (existingSnap.exists()) {
          const ex = existingSnap.data();
          if (ex.status === 'accepted') {
            const msg = `${matched.username} ya es tu amigo.`;
            showToast(msg, 'info');
            return { ok: false, message: msg };
          }
          if (ex.requesterUid === user.uid) {
            const msg = `Ya le enviaste una solicitud a ${matched.username}.`;
            showToast(msg, 'info');
            return { ok: false, message: msg };
          }
          const msg = `${matched.username} ya te envió una solicitud. Acéptala en «Solicitudes recibidas».`;
          showToast(msg, 'info');
          return { ok: false, message: msg };
        }

        const safeStr = (val: string, fallback: string, min: number, max: number) => {
          const trimmed = (val || '').trim();
          const base = trimmed.length >= min ? trimmed : fallback;
          return base.slice(0, max);
        };
        const safePos = (val: string): Position =>
          val === 'Arquero' || val === 'Defensa' || val === 'Mediocampista' || val === 'Delantero'
            ? val
            : 'Mediocampista';

        await setDoc(friendshipRef, {
          id: friendshipId,
          users: sortedUsers,
          requesterUid: user.uid,
          requesterUsername: safeStr(profile.username, '@Jugador', 2, 40),
          requesterInitials: safeStr(profile.initials, 'JG', 1, 4),
          requesterPosition: safePos(profile.position),
          requesterCity: safeStr(profile.city, 'Talcahuano', 2, 60),
          requesterVerified: Boolean(profile.verified),
          recipientUid: matched.uid,
          recipientUsername: safeStr(matched.username, '@Jugador', 2, 40),
          recipientInitials: safeStr(matched.initials, 'JG', 1, 4),
          recipientPosition: safePos(matched.position),
          recipientCity: safeStr(matched.city, 'Talcahuano', 2, 60),
          recipientVerified: Boolean(matched.verified),
          status: 'pending',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        const msg = `Solicitud enviada a ${matched.username}. Esperando que la acepte.`;
        showToast(msg, 'success');
        return { ok: true, message: msg };
      } catch (error) {
        console.error('Error creating friend request:', error);
        const msg = 'No se pudo enviar la solicitud de amistad.';
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
    },
    [user, profile, showToast],
  );

  const acceptFriendRequest = useCallback(
    async (friendshipId: string): Promise<boolean> => {
      if (!user || !user.emailVerified || !friendshipId) return false;
      try {
        await updateDoc(doc(db, 'friendships', friendshipId), {
          status: 'accepted',
          updatedAt: serverTimestamp(),
        });
        showToast('Solicitud aceptada. ¡Ahora son amigos!', 'success');
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `friendships/${friendshipId}`);
        return false;
      }
    },
    [user, showToast],
  );

  const rejectFriendRequest = useCallback(
    async (friendshipId: string): Promise<boolean> => {
      if (!user || !user.emailVerified || !friendshipId) return false;
      const target = friendshipDocs.find((d) => d.id === friendshipId);
      const isOutgoing = target?.requesterUid === user.uid;
      try {
        await deleteDoc(doc(db, 'friendships', friendshipId));
        showToast(isOutgoing ? 'Solicitud cancelada.' : 'Solicitud rechazada.', 'info');
        return true;
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `friendships/${friendshipId}`);
        return false;
      }
    },
    [user, friendshipDocs, showToast],
  );

  const removeFriend = useCallback(
    async (friendshipId: string): Promise<void> => {
      if (!user || !user.emailVerified || !friendshipId) return;
      const target = friends.find((f) => f.friendshipId === friendshipId);
      try {
        await deleteDoc(doc(db, 'friendships', friendshipId));
        showToast(
          target ? `${target.username} eliminado de tus amigos.` : 'Amigo eliminado.',
          'info',
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `friendships/${friendshipId}`);
      }
    },
    [user, friends, showToast],
  );

  const sendTeamMessage = useCallback(
    async (teamId: string, text: string): Promise<boolean> => {
      const clean = text.trim().slice(0, 400);
      if (!teamId || !clean) return false;
      const targetTeam = teams.find((t) => t.id === teamId);
      const id = safeId('tmsg');
      const safeStr = (val: string, fallback: string, min: number, max: number) => {
        const trimmed = (val || '').trim();
        return (trimmed.length >= min ? trimmed : fallback).slice(0, max);
      };
      const safePos: Position =
        profile.position === 'Arquero' ||
        profile.position === 'Defensa' ||
        profile.position === 'Mediocampista' ||
        profile.position === 'Delantero'
          ? profile.position
          : 'Mediocampista';

      if (user && user.emailVerified && targetTeam && !targetTeam.isDemo) {
        try {
          await setDoc(doc(db, 'teams', teamId, 'messages', id), {
            id,
            teamId,
            authorUid: user.uid,
            authorName: safeStr(profile.username, '@Jugador', 2, 40),
            authorInitials: safeStr(profile.initials, 'JG', 1, 4),
            authorPosition: safePos,
            text: clean,
            createdAt: serverTimestamp(),
          });
          setTeamChatError(null);
          return true;
        } catch (error) {
          console.error('Error sending team message:', error);
          const code = (error as { code?: string })?.code || '';
          const msg =
            code === 'permission-denied'
              ? 'Necesitas estar en el plantel oficial del equipo para enviar mensajes.'
              : 'No se pudo enviar el mensaje. Intenta nuevamente.';
          setTeamChatError(msg);
          showToast(msg, 'error');
          return false;
        }
      }

      const localMsg: TeamChatMessage = {
        id,
        teamId,
        authorUid: user?.uid || profile.uid,
        authorName: profile.username,
        authorInitials: profile.initials,
        authorPosition: safePos,
        text: clean,
        timeLabel: formatNowTime(),
      };
      setTeamMessagesByTeam((prev) => ({
        ...prev,
        [teamId]: [...(prev[teamId] || []), localMsg],
      }));
      return true;
    },
    [teams, user, profile.uid, profile.username, profile.initials, profile.position, showToast],
  );

  return (
    <AppContext.Provider
      value={{
        screen,
        navDirection,
        navigate,
        goBack,
        selectedMatchId,
        selectedTournamentId,
        selectedPlayerUid,
        authReady,
        user,
        needsEmailVerification,
        isGuest,
        isAdmin,
        adminMode,
        setAdminMode,
        adminInspectTeamId,
        setAdminInspectTeamId,
        enterAsGuest,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        checkEmailVerified,
        signOutUser,
        theme,
        toggleTheme,
        setTheme,
        profile,
        privateUser,
        updateProfileData,
        deleteMyProfile,
        profiles,
        teams,
        myTeam,
        teamMembers,
        matches,
        participantsByMatch,
        messagesByMatch,
        tournaments,
        enrolledTournamentIds,
        joinedMatchIds,
        notifications: combinedNotifications,
        markAllNotificationsRead,
        createMatch,
        joinOrLeaveMatch,
        submitJoinRequest,
        cancelJoinRequest,
        decideJoinRequest,
        joinRequestNotes,
        attendanceByMatch,
        startedMatches,
        setPlayerAttendance,
        markTeamAllPresent,
        startLiveMatch,
        toggleLiveTimerPause,
        updateLiveScore,
        sendMatchMessage,
        submitPostMatch,
        submitReport,
        createTeam,
        joinTeamByCode,
        updateTeamDetails,
        inviteTeamMember,
        removeTeamMember,
        leaveMyTeam,
        deleteMyTeam,
        incomingTeamInvites,
        sentTeamInvites,
        acceptTeamInvite,
        rejectTeamInvite,
        toggleTournamentEnrollment,
        seedInitialCloudData,
        refreshCloudData,
        profileCustomization,
        saveProfileCustomization,
        friends,
        incomingFriendRequests,
        outgoingFriendRequests,
        addFriend,
        acceptFriendRequest,
        rejectFriendRequest,
        removeFriend,
        teamMessagesByTeam,
        teamChatLoading,
        teamChatError,
        sendTeamMessage,
        reports,
        adminUpdateMatch,
        adminDeleteMatch,
        adminClearAllMatches,
        adminCreateTeam,
        adminUpdateTeam,
        adminDeleteTeam,
        adminClearAllTeams,
        adminCreateTournament,
        adminUpdateTournament,
        adminDeleteTournament,
        adminClearAllTournaments,
        adminUpdatePlayer,
        adminDeletePlayer,
        adminClearExamplePlayers,
        adminUpdateReportStatus,
        adminDeleteReport,
        toast,
        showToast,
        clearToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
