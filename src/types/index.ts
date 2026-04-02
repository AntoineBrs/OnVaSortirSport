export type SportType = 'running' | 'football' | 'basketball' | 'tennis' | 'cycling' | 'volleyball';

export interface Sport {
  id: SportType;
  name: string;
  icon: string;
  color: string;
  playersNeeded: string;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  avatar: string;
  age: number;
  bio: string;
  sports: SportProfile[];
  rating: number;
  sessionsCount: number;
  reliability: number; // 0-100
  joinedDate: string;
  connectedApps: ('strava' | 'garmin' | 'apple_health')[];
  location: {
    latitude: number;
    longitude: number;
    city: string;
    district: string;
  };
  availability: Availability[];
}

export interface SportProfile {
  sport: SportType;
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  stats: Record<string, string | number>;
  frequency: string; // e.g. "3x/semaine"
}

export interface Availability {
  day: string;
  timeSlots: string[];
}

export interface Facility {
  id: string;
  name: string;
  type: SportType[];
  address: string;
  latitude: number;
  longitude: number;
  isAvailable: boolean;
  availableUntil?: string;
  distance: string;
  rating: number;
  isPublic: boolean;
  image?: string;
}

export interface Session {
  id: string;
  sport: SportType;
  host: UserProfile;
  participants: UserProfile[];
  maxParticipants: number;
  facility: Facility;
  date: string;
  time: string;
  duration: string;
  level: string;
  status: 'open' | 'full' | 'in_progress' | 'completed';
  description?: string;
}

export interface MatchSuggestion {
  user: UserProfile;
  sport: SportType;
  compatibilityScore: number; // 0-100
  distance: string;
  availableNow: boolean;
  matchReasons: string[];
}

export interface Notification {
  id: string;
  type: 'match' | 'session' | 'reminder' | 'group' | 'rating';
  title: string;
  body: string;
  time: string;
  read: boolean;
  actionUrl?: string;
  sport?: SportType;
}

export interface Group {
  id: string;
  name: string;
  sport: SportType;
  members: UserProfile[];
  sessionsCount: number;
  nextSession?: Session;
  createdAt: string;
}
