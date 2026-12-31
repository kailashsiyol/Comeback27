import type { LucideIcon } from 'lucide-react';
import {
  LayoutGrid,
  Clock,
  TrendingUp,
  Flame,
  NotebookPen,
  Settings,
} from 'lucide-react';
import type { AppleColorKey, TabId } from '@/src/types/app';

export interface NavTabConfig {
  id: TabId;
  label: string;
  mobileLabel: string;
  subtitle: string;
  icon: LucideIcon;
  color: AppleColorKey;
}

/**
 * Central navigation registry.
 * To add 2-3 new sections later:
 * 1. Add the new ID string to the `TabId` union in `src/types/app.ts`.
 * 2. Append an entry to `NAV_TABS` below with its icon, label, and Apple system color.
 * 3. Render its view component inside the tab switch in `src/App.tsx`.
 */
export const NAV_TABS: NavTabConfig[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    mobileLabel: 'Home',
    subtitle: 'Overview & 2027 progress',
    icon: LayoutGrid,
    color: 'blue',
  },
  {
    id: 'routine',
    label: 'Daily Routine',
    mobileLabel: 'Routine',
    subtitle: 'Custom time blocks',
    icon: Clock,
    color: 'indigo',
  },
  {
    id: 'trading',
    label: 'Trading Zone',
    mobileLabel: 'Trading',
    subtitle: 'Custom timer & rule checks',
    icon: TrendingUp,
    color: 'orange',
  },
  {
    id: 'habits',
    label: 'Habits',
    mobileLabel: 'Habits',
    subtitle: 'Streaks & consistency grid',
    icon: Flame,
    color: 'green',
  },
  {
    id: 'notes',
    label: 'Notes',
    mobileLabel: 'Notes',
    subtitle: 'Quick thoughts & journal',
    icon: NotebookPen,
    color: 'red',
  },
  {
    id: 'settings',
    label: 'Settings',
    mobileLabel: 'Settings',
    subtitle: 'Appearance & backups',
    icon: Settings,
    color: 'teal',
  },
];
