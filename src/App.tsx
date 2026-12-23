import React from 'react';
import { VerifyEmailView } from './components/auth/VerifyEmailView';
import { ToastBanner } from './components/layout/AppShell';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { TapRippleLayer } from './components/ui/TapRippleLayer';
import { AppProvider, useApp } from './context/AppContext';
import { AdminScreen } from './screens/AdminScreen';
import { ClubScreen } from './screens/ClubScreen';
import { CreateMatchScreen } from './screens/CreateMatchScreen';
import { CreateTeamScreen } from './screens/CreateTeamScreen';
import { EditProfileScreen } from './screens/EditProfileScreen';
import { ExploreScreen } from './screens/ExploreScreen';
import { HomeScreen } from './screens/HomeScreen';
import { JoinMatchRequestScreen } from './screens/JoinMatchRequestScreen';
import { LiveMatchScreen } from './screens/LiveMatchScreen';
import { LoginScreen } from './screens/LoginScreen';
import { MatchChatScreen } from './screens/MatchChatScreen';
import { MatchDetailScreen } from './screens/MatchDetailScreen';
import { PostMatchScreen } from './screens/PostMatchScreen';
import { ReviewJoinRequestScreen } from './screens/ReviewJoinRequestScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { PublicProfileScreen } from './screens/PublicProfileScreen';
import { RankingsScreen } from './screens/RankingsScreen';
import { RegisterScreen } from './screens/RegisterScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { TeamChatScreen } from './screens/TeamChatScreen';
import { TeamsScreen } from './screens/TeamsScreen';
import { TournamentDetailScreen } from './screens/TournamentDetailScreen';
import { TournamentsScreen } from './screens/TournamentsScreen';

function AppRouter() {
  const { screen, authReady, user, needsEmailVerification } = useApp();

  if (authReady && user && needsEmailVerification) {
    return <VerifyEmailView />;
  }

  switch (screen) {
    case 'login':
      return <LoginScreen />;
    case 'register':
      return <RegisterScreen />;
    case 'home':
      return <HomeScreen />;
    case 'explore':
      return <ExploreScreen />;
    case 'create-match':
      return <CreateMatchScreen />;
    case 'match-detail':
      return <MatchDetailScreen />;
    case 'live-match':
      return <LiveMatchScreen />;
    case 'match-chat':
      return <MatchChatScreen />;
    case 'post-match':
      return <PostMatchScreen />;
    case 'join-match-request':
      return <JoinMatchRequestScreen />;
    case 'review-join-request':
      return <ReviewJoinRequestScreen />;
    case 'club':
      return <ClubScreen />;
    case 'teams':
      return <TeamsScreen />;
    case 'create-team':
      return <CreateTeamScreen />;
    case 'tournaments':
      return <TournamentsScreen />;
    case 'tournament-detail':
      return <TournamentDetailScreen />;
    case 'rankings':
      return <RankingsScreen />;
    case 'profile':
      return <ProfileScreen />;
    case 'edit-profile':
      return <EditProfileScreen />;
    case 'public-profile':
      return <PublicProfileScreen />;
    case 'team-chat':
      return <TeamChatScreen />;
    case 'settings':
      return <SettingsScreen />;
    case 'admin':
      return <AdminScreen />;
    default:
      return <HomeScreen />;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <TapRippleLayer />
        <ToastBanner />
        <AppRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
