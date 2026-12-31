import type { AppState, RuleStatus, TradingRule } from '@/src/types/app';
import { offsetDateKey, toDateKey } from '@/src/utils/dates';

export const STORAGE_KEY = 'comeback27_state_v1';

function seedHistory(daysAgoList: number[]): Record<string, boolean> {
  const map: Record<string, boolean> = {};
  for (const d of daysAgoList) {
    map[offsetDateKey(-d)] = true;
  }
  return map;
}

function normalizeRules(rules: unknown): TradingRule[] {
  if (!Array.isArray(rules)) return [];
  return rules
    .filter((r): r is Record<string, unknown> => Boolean(r) && typeof r === 'object')
    .map((r) => {
      let status: RuleStatus = 'pending';
      if (r.status === 'followed' || r.status === 'missed' || r.status === 'pending') {
        status = r.status;
      } else if (r.checked === true) {
        status = 'followed';
      }
      return {
        id: typeof r.id === 'string' ? r.id : createId('tr'),
        label: typeof r.label === 'string' ? r.label : 'Unnamed rule',
        status,
      };
    });
}

export function createSeedState(): AppState {
  const today = toDateKey();
  const yesterday = offsetDateKey(-1);

  return {
    version: 2,
    routineDate: today,
    focusAreas: [
      {
        key: 'study',
        label: 'Study',
        subtitle: 'Deep technical learning',
        color: 'blue',
        score: 75,
        dailyTarget: '2 hrs focused',
      },
      {
        key: 'body',
        label: 'Body / Fitness',
        subtitle: 'Strength & conditioning',
        color: 'green',
        score: 80,
        dailyTarget: '60 min training',
      },
      {
        key: 'trading',
        label: 'Trading',
        subtitle: 'Custom disciplined session',
        color: 'orange',
        score: 70,
        dailyTarget: 'Custom cap',
      },
      {
        key: 'growth',
        label: 'Growth',
        subtitle: 'Reading & reflection',
        color: 'indigo',
        score: 65,
        dailyTarget: '20 pages daily',
      },
      {
        key: 'health',
        label: 'Health',
        subtitle: 'Sleep & hydration',
        color: 'red',
        score: 85,
        dailyTarget: '7.5 hrs sleep',
      },
      {
        key: 'money',
        label: 'Money',
        subtitle: 'Savings & review',
        color: 'teal',
        score: 60,
        dailyTarget: 'Weekly ledger',
      },
    ],
    routines: [
      {
        id: 'rt-1',
        startTime: '06:30',
        endTime: '07:30',
        title: 'Morning Workout',
        category: 'Body',
        completed: true,
      },
      {
        id: 'rt-2',
        startTime: '09:15',
        endTime: '10:15',
        title: 'Trading Session - Max 60m',
        category: 'Trading',
        completed: false,
      },
      {
        id: 'rt-3',
        startTime: '11:00',
        endTime: '13:00',
        title: 'Deep Study',
        category: 'Study',
        completed: false,
      },
      {
        id: 'rt-4',
        startTime: '21:00',
        endTime: '21:30',
        title: 'Journal & Next-Day Prep',
        category: 'Routine',
        completed: false,
      },
    ],
    tradingRules: [
      { id: 'tr-1', label: 'Followed Setup?', status: 'pending' },
      { id: 'tr-2', label: 'Risk Managed (≤ 1%)?', status: 'pending' },
      { id: 'tr-3', label: 'Position Size Verified?', status: 'pending' },
      { id: 'tr-4', label: 'No Revenge or FOMO Entries?', status: 'pending' },
      { id: 'tr-5', label: 'Stopped on Time?', status: 'pending' },
    ],
    tradingLogs: [
      {
        id: 'tl-1',
        date: yesterday,
        durationMinutes: 48,
        capMinutes: 60,
        rulesFollowed: 4,
        rulesMissed: 1,
        totalRules: 5,
        ruleResults: [
          { label: 'Followed Setup?', status: 'followed' },
          { label: 'Risk Managed (≤ 1%)?', status: 'followed' },
          { label: 'Position Size Verified?', status: 'followed' },
          { label: 'No Revenge or FOMO Entries?', status: 'missed' },
          { label: 'Stopped on Time?', status: 'followed' },
        ],
        note: 'Clean opening range setup. Exited slightly early on second entry.',
        completedAt: new Date(Date.now() - 86_400_000).toISOString(),
      },
    ],
    habits: [
      {
        id: 'hb-1',
        name: 'Workout',
        color: 'green',
        category: 'Body',
        completedDates: seedHistory([
          0, 1, 2, 3, 5, 6, 7, 9, 10, 11, 13, 14, 15, 16, 18, 19, 20, 22, 23, 25,
          26, 27, 29, 30, 32, 33, 35, 36, 39, 40, 42, 43, 45, 47, 49, 52, 54, 57,
          60, 62, 65, 68, 70, 73,
        ]),
        createdAt: new Date(Date.now() - 80 * 86_400_000).toISOString(),
      },
      {
        id: 'hb-2',
        name: 'Deep Study',
        color: 'blue',
        category: 'Study',
        completedDates: seedHistory([
          1, 2, 3, 4, 6, 7, 8, 10, 12, 13, 14, 16, 17, 19, 20, 21, 23, 24, 27,
          28, 30, 31, 34, 36, 37, 41, 44, 46, 48, 51, 53, 56, 59, 63, 66, 69,
        ]),
        createdAt: new Date(Date.now() - 80 * 86_400_000).toISOString(),
      },
      {
        id: 'hb-3',
        name: 'No Overtrading',
        color: 'orange',
        category: 'Trading',
        completedDates: seedHistory([
          1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 21, 22, 23, 24, 25,
          28, 29, 30, 32, 33, 35, 37, 38, 40, 42, 44, 47, 48, 50, 52, 55, 58, 61,
          64, 67, 71, 74,
        ]),
        createdAt: new Date(Date.now() - 80 * 86_400_000).toISOString(),
      },
      {
        id: 'hb-4',
        name: 'Read 20 Pages',
        color: 'indigo',
        category: 'Growth',
        completedDates: seedHistory([
          1, 2, 4, 5, 6, 9, 11, 14, 15, 18, 20, 22, 25, 26, 29, 31, 34, 38, 41,
          45, 49, 53, 58, 62, 67, 72,
        ]),
        createdAt: new Date(Date.now() - 80 * 86_400_000).toISOString(),
      },
    ],
    notes: [
      {
        id: 'nt-1',
        title: '2027 Trading Discipline Rules',
        category: 'Trading',
        tags: ['discipline', 'risk', 'custom-timer'],
        body: 'Decide your exact timer duration before opening any chart. Close the platform the moment your timer expires.\n\nChecklist before every click:\n1. Clear higher-timeframe structure\n2. Risk strictly at or below 1% of account\n3. Invalidation level written before entry\n\nProtecting attention and capital matters more than catching every move.',
        updatedAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
      },
      {
        id: 'nt-2',
        title: 'Morning Workout Split',
        category: 'Body',
        tags: ['fitness', 'consistency'],
        body: 'Upper / Lower / Conditioning rotating schedule at 6:30 AM.\n\nKeep rest intervals crisp so sessions wrap in 55 minutes. Log working sets right after leaving the floor.',
        updatedAt: new Date(Date.now() - 26 * 3_600_000).toISOString(),
      },
      {
        id: 'nt-3',
        title: 'Deep Study Protocol',
        category: 'Study',
        tags: ['focus', 'learning'],
        body: 'Phone stays in another room from 11:00 AM to 1:00 PM.\n\nSplit the block into two 55-minute sprints with a 10-minute walk away from screens. Close each block by writing one concise summary note.',
        updatedAt: new Date(Date.now() - 52 * 3_600_000).toISOString(),
      },
    ],
    settings: {
      theme: 'dark',
      defaultTradingMinutes: 60,
      soundAlerts: true,
    },
  };
}

export function createEmptyState(theme: 'dark' | 'light' = 'dark'): AppState {
  const seed = createSeedState();
  return {
    ...seed,
    focusAreas: seed.focusAreas.map((a) => ({ ...a, score: 50 })),
    routines: [],
    tradingLogs: [],
    tradingRules: seed.tradingRules.map((r) => ({ ...r, status: 'pending' })),
    habits: [],
    notes: [],
    settings: {
      ...seed.settings,
      theme,
    },
  };
}

export function loadAppState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const seed = createSeedState();
    const rawDefaultMins = Number(parsed.settings?.defaultTradingMinutes);
    const defaultTradingMinutes =
      Number.isFinite(rawDefaultMins) && rawDefaultMins >= 1 && rawDefaultMins <= 240
        ? Math.round(rawDefaultMins)
        : 60;

    return {
      version: 2,
      routineDate: typeof parsed.routineDate === 'string' ? parsed.routineDate : seed.routineDate,
      focusAreas: Array.isArray(parsed.focusAreas) && parsed.focusAreas.length > 0 ? parsed.focusAreas : seed.focusAreas,
      routines: Array.isArray(parsed.routines) ? parsed.routines : seed.routines,
      tradingRules:
        Array.isArray(parsed.tradingRules) && parsed.tradingRules.length > 0
          ? normalizeRules(parsed.tradingRules)
          : seed.tradingRules,
      tradingLogs: Array.isArray(parsed.tradingLogs) ? parsed.tradingLogs : seed.tradingLogs,
      habits: Array.isArray(parsed.habits) ? parsed.habits : seed.habits,
      notes: Array.isArray(parsed.notes) ? parsed.notes : seed.notes,
      settings: {
        theme: parsed.settings?.theme === 'light' ? 'light' : 'dark',
        defaultTradingMinutes,
        soundAlerts: parsed.settings?.soundAlerts !== false,
      },
    };
  } catch {
    return createSeedState();
  }
}

export function saveAppState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function exportStateAsJson(state: AppState): void {
  const filename = `comeback-27-backup-${toDateKey()}.json`;
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function validateImportedState(rawText: string): AppState | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<AppState>;
    if (!parsed || typeof parsed !== 'object') return null;
    if (!Array.isArray(parsed.routines) && !Array.isArray(parsed.habits) && !Array.isArray(parsed.notes)) {
      return null;
    }
    const seed = createSeedState();
    const rawDefaultMins = Number(parsed.settings?.defaultTradingMinutes);
    const defaultTradingMinutes =
      Number.isFinite(rawDefaultMins) && rawDefaultMins >= 1 && rawDefaultMins <= 240
        ? Math.round(rawDefaultMins)
        : 60;
    return {
      version: 2,
      routineDate: typeof parsed.routineDate === 'string' ? parsed.routineDate : toDateKey(),
      focusAreas: Array.isArray(parsed.focusAreas) && parsed.focusAreas.length > 0 ? parsed.focusAreas : seed.focusAreas,
      routines: Array.isArray(parsed.routines) ? parsed.routines : [],
      tradingRules:
        Array.isArray(parsed.tradingRules)
          ? normalizeRules(parsed.tradingRules)
          : seed.tradingRules,
      tradingLogs: Array.isArray(parsed.tradingLogs) ? parsed.tradingLogs : [],
      habits: Array.isArray(parsed.habits) ? parsed.habits : [],
      notes: Array.isArray(parsed.notes) ? parsed.notes : [],
      settings: {
        theme: parsed.settings?.theme === 'light' ? 'light' : 'dark',
        defaultTradingMinutes,
        soundAlerts: parsed.settings?.soundAlerts !== false,
      },
    };
  } catch {
    return null;
  }
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
