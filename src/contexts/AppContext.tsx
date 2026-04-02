import React, { createContext, useContext, useState, useCallback } from 'react';
import { useLanguage } from './LanguageContext';
import {
  CURRENT_USER,
  USERS,
  SESSIONS,
  MATCH_SUGGESTIONS,
  NOTIFICATIONS,
  FACILITIES,
  GROUPS,
} from '../data/mockData';
import type {
  UserProfile,
  Session,
  MatchSuggestion,
  Notification,
  Facility,
  Group,
  SportProfile,
  Availability,
  SportType,
} from '../types';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface AppContextType {
  // State
  currentUser: UserProfile;
  users: UserProfile[];
  sessions: Session[];
  matchSuggestions: MatchSuggestion[];
  notifications: Notification[];
  facilities: Facility[];
  groups: Group[];
  invitedUserIds: string[];
  toasts: Toast[];

  // Session actions
  joinSession: (sessionId: string) => void;
  leaveSession: (sessionId: string) => void;

  // Notification actions
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  dismissSmartSuggestion: () => void;
  showSmartSuggestion: boolean;

  // Profile actions
  updateBio: (bio: string) => void;
  updateFirstName: (name: string) => void;
  addSport: (sport: SportProfile) => void;
  removeSport: (sportId: SportType) => void;
  updateSportLevel: (sportId: SportType, level: SportProfile['level']) => void;
  updateAvailability: (availability: Availability[]) => void;
  toggleConnectedApp: (app: 'strava' | 'garmin' | 'apple_health') => void;

  // Match actions
  sendInvite: (userId: string, sport: SportType) => void;

  // Chat
  sessionMessages: Record<string, ChatMessage[]>;
  sendMessage: (sessionId: string, text: string) => void;

  // Toast
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;

  // Helpers
  getUserById: (id: string) => UserProfile | undefined;
  getSessionById: (id: string) => Session | undefined;
  isUserInSession: (sessionId: string) => boolean;
}

interface ChatMessage {
  id: string;
  user: UserProfile;
  text: string;
  time: string;
}

const AppContext = createContext<AppContextType>({} as AppContextType);

// Deep clone helper
function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

// Generate initial chat messages for sessions
function generateInitialChats(sessions: Session[]): Record<string, ChatMessage[]> {
  const chats: Record<string, ChatMessage[]> = {};
  sessions.forEach((s) => {
    chats[s.id] = [
      { id: `${s.id}-1`, user: s.host, text: 'Qui est chaud pour cette session ?', time: '17:30' },
      {
        id: `${s.id}-2`,
        user: s.participants[1] || s.host,
        text: s.participants.length > 1 ? 'Moi je suis là !' : 'En attente de joueurs...',
        time: '17:42',
      },
    ];
  });
  return chats;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { t } = useLanguage();
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => clone(CURRENT_USER));
  const [users] = useState<UserProfile[]>(() => clone(USERS));
  const [sessions, setSessions] = useState<Session[]>(() => clone(SESSIONS));
  const [matchSuggestions] = useState<MatchSuggestion[]>(() => clone(MATCH_SUGGESTIONS));
  const [notifications, setNotifications] = useState<Notification[]>(() => clone(NOTIFICATIONS));
  const [facilities] = useState<Facility[]>(() => clone(FACILITIES));
  const [groups] = useState<Group[]>(() => clone(GROUPS));
  const [invitedUserIds, setInvitedUserIds] = useState<string[]>([]);
  const [showSmartSuggestion, setShowSmartSuggestion] = useState(true);
  const [sessionMessages, setSessionMessages] = useState<Record<string, ChatMessage[]>>(() =>
    generateInitialChats(clone(SESSIONS)),
  );
  const [toasts, setToasts] = useState<Toast[]>([]);

  // ── Toast ──────────────────────────────────────
  const showToast = useCallback((message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Session actions ────────────────────────────
  const joinSession = useCallback(
    (sessionId: string) => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== sessionId) return s;
          if (s.participants.some((p) => p.id === currentUser.id)) return s;
          if (s.participants.length >= s.maxParticipants) return s;
          return {
            ...s,
            participants: [...s.participants, currentUser],
            status: s.participants.length + 1 >= s.maxParticipants ? 'full' : s.status,
          };
        }),
      );
      showToast(t('toast_joined'));
    },
    [currentUser, showToast, t],
  );

  const leaveSession = useCallback(
    (sessionId: string) => {
      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== sessionId) return s;
          return {
            ...s,
            participants: s.participants.filter((p) => p.id !== currentUser.id),
            status: 'open',
          };
        }),
      );
      showToast(t('toast_left'), 'info');
    },
    [currentUser.id, showToast, t],
  );

  // ── Notification actions ───────────────────────
  const markNotificationRead = useCallback((notifId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notifId ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast(t('toast_all_read'), 'info');
  }, [showToast, t]);

  const dismissSmartSuggestion = useCallback(() => {
    setShowSmartSuggestion(false);
  }, []);

  // ── Profile actions ────────────────────────────
  const updateBio = useCallback(
    (bio: string) => {
      setCurrentUser((prev) => ({ ...prev, bio }));
      showToast(t('toast_bio_updated'));
    },
    [showToast, t],
  );

  const updateFirstName = useCallback(
    (firstName: string) => {
      setCurrentUser((prev) => ({ ...prev, firstName }));
      showToast(t('toast_name_updated'));
    },
    [showToast, t],
  );

  const addSport = useCallback(
    (sport: SportProfile) => {
      setCurrentUser((prev) => {
        if (prev.sports.some((s) => s.sport === sport.sport)) return prev;
        return { ...prev, sports: [...prev.sports, sport] };
      });
      showToast(t('toast_sport_added'));
    },
    [showToast, t],
  );

  const removeSport = useCallback(
    (sportId: SportType) => {
      setCurrentUser((prev) => ({
        ...prev,
        sports: prev.sports.filter((s) => s.sport !== sportId),
      }));
      showToast(t('toast_sport_removed'), 'info');
    },
    [showToast, t],
  );

  const updateSportLevel = useCallback(
    (sportId: SportType, level: SportProfile['level']) => {
      setCurrentUser((prev) => ({
        ...prev,
        sports: prev.sports.map((s) => (s.sport === sportId ? { ...s, level } : s)),
      }));
      showToast(t('toast_level_updated'));
    },
    [showToast, t],
  );

  const updateAvailability = useCallback(
    (availability: Availability[]) => {
      setCurrentUser((prev) => ({ ...prev, availability }));
      showToast(t('toast_avail_updated'));
    },
    [showToast, t],
  );

  const toggleConnectedApp = useCallback(
    (app: 'strava' | 'garmin' | 'apple_health') => {
      setCurrentUser((prev) => {
        const apps = prev.connectedApps.includes(app)
          ? prev.connectedApps.filter((a) => a !== app)
          : [...prev.connectedApps, app];
        return { ...prev, connectedApps: apps };
      });
      showToast(t('toast_apps_updated'));
    },
    [showToast, t],
  );

  // ── Match actions ──────────────────────────────
  const sendInvite = useCallback(
    (userId: string, _sport: SportType) => {
      if (invitedUserIds.includes(userId)) return;
      setInvitedUserIds((prev) => [...prev, userId]);
      const user = users.find((u) => u.id === userId);
      showToast(t('toast_invite_sent', { name: user?.firstName || '?' }));
    },
    [invitedUserIds, users, showToast, t],
  );

  // ── Chat ───────────────────────────────────────
  const sendMessage = useCallback(
    (sessionId: string, text: string) => {
      if (!text.trim()) return;
      const now = new Date();
      const time = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
      const msg: ChatMessage = {
        id: Date.now().toString(),
        user: currentUser,
        text: text.trim(),
        time,
      };
      setSessionMessages((prev) => ({
        ...prev,
        [sessionId]: [...(prev[sessionId] || []), msg],
      }));
    },
    [currentUser],
  );

  // ── Helpers ────────────────────────────────────
  const getUserById = useCallback(
    (id: string) => {
      if (id === 'me' || id === currentUser.id) return currentUser;
      return users.find((u) => u.id === id);
    },
    [currentUser, users],
  );

  const getSessionById = useCallback(
    (id: string) => sessions.find((s) => s.id === id),
    [sessions],
  );

  const isUserInSession = useCallback(
    (sessionId: string) => {
      const session = sessions.find((s) => s.id === sessionId);
      return session?.participants.some((p) => p.id === currentUser.id) ?? false;
    },
    [sessions, currentUser.id],
  );

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        sessions,
        matchSuggestions,
        notifications,
        facilities,
        groups,
        invitedUserIds,
        toasts,
        joinSession,
        leaveSession,
        markNotificationRead,
        markAllNotificationsRead,
        dismissSmartSuggestion,
        showSmartSuggestion,
        updateBio,
        updateFirstName,
        addSport,
        removeSport,
        updateSportLevel,
        updateAvailability,
        toggleConnectedApp,
        sendInvite,
        sessionMessages,
        sendMessage,
        showToast,
        dismissToast,
        getUserById,
        getSessionById,
        isUserInSession,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
