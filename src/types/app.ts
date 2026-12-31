export type TabId =
  | 'dashboard'
  | 'routine'
  | 'trading'
  | 'habits'
  | 'notes'
  | 'settings';

export type AppleColorKey = 'blue' | 'green' | 'orange' | 'red' | 'indigo' | 'teal';

export type FocusAreaKey =
  | 'study'
  | 'body'
  | 'trading'
  | 'growth'
  | 'health'
  | 'money';

export interface FocusArea {
  key: FocusAreaKey;
  label: string;
  subtitle: string;
  color: AppleColorKey;
  score: number; // 0 to 100
  dailyTarget: string;
}

export type RoutineCategory = 'Study' | 'Body' | 'Trading' | 'Routine';

export interface RoutineBlock {
  id: string;
  startTime: string; // HH:MM (24h)
  endTime: string;   // HH:MM (24h)
  title: string;
  category: RoutineCategory;
  completed: boolean;
}

export type RuleStatus = 'pending' | 'followed' | 'missed';

export interface TradingRule {
  id: string;
  label: string;
  checked?: boolean; // kept for backward compatibility with older exports
  status: RuleStatus;
}

export interface TradingRuleResult {
  label: string;
  status: RuleStatus;
}

export interface TradingSessionLog {
  id: string;
  date: string; // YYYY-MM-DD
  durationMinutes: number;
  capMinutes: number;
  rulesFollowed: number;
  rulesMissed?: number;
  totalRules: number;
  ruleResults?: TradingRuleResult[];
  note: string;
  completedAt: string; // ISO string
}

export interface Habit {
  id: string;
  name: string;
  color: AppleColorKey;
  category: string;
  // Map of 'YYYY-MM-DD' -> true
  completedDates: Record<string, boolean>;
  createdAt: string;
}

export type NoteCategory = 'Study' | 'Trading' | 'Body' | 'Journal';

export interface NoteItem {
  id: string;
  title: string;
  category: NoteCategory;
  tags: string[];
  body: string;
  updatedAt: string; // ISO string
}

export interface AppSettings {
  theme: 'dark' | 'light';
  defaultTradingMinutes: number;
  soundAlerts: boolean;
}

export interface AppState {
  version: number;
  focusAreas: FocusArea[];
  routines: RoutineBlock[];
  routineDate: string;
  tradingRules: TradingRule[];
  tradingLogs: TradingSessionLog[];
  habits: Habit[];
  notes: NoteItem[];
  settings: AppSettings;
}

export const APPLE_COLORS: Record<
  AppleColorKey,
  { hex: string; name: string; softBg: string; softBgLight: string }
> = {
  blue: {
    hex: '#0A84FF',
    name: 'Blue',
    softBg: 'rgba(10, 132, 255, 0.14)',
    softBgLight: 'rgba(10, 132, 255, 0.10)',
  },
  green: {
    hex: '#30D158',
    name: 'Green',
    softBg: 'rgba(48, 209, 88, 0.14)',
    softBgLight: 'rgba(48, 209, 88, 0.12)',
  },
  orange: {
    hex: '#FF9F0A',
    name: 'Orange',
    softBg: 'rgba(255, 159, 10, 0.14)',
    softBgLight: 'rgba(255, 159, 10, 0.12)',
  },
  red: {
    hex: '#FF453A',
    name: 'Red',
    softBg: 'rgba(255, 69, 58, 0.14)',
    softBgLight: 'rgba(255, 69, 58, 0.10)',
  },
  indigo: {
    hex: '#5E5CE6',
    name: 'Indigo',
    softBg: 'rgba(94, 92, 230, 0.16)',
    softBgLight: 'rgba(94, 92, 230, 0.10)',
  },
  teal: {
    hex: '#32ADE6',
    name: 'Teal',
    softBg: 'rgba(50, 173, 230, 0.14)',
    softBgLight: 'rgba(50, 173, 230, 0.12)',
  },
};

export const ROUTINE_CATEGORY_COLOR: Record<RoutineCategory, AppleColorKey> = {
  Study: 'blue',
  Body: 'green',
  Trading: 'orange',
  Routine: 'indigo',
};
