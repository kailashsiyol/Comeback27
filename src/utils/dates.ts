export function toDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function fromDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function offsetDateKey(daysOffset: number, baseDate: Date = new Date()): string {
  const d = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate());
  d.setDate(d.getDate() + daysOffset);
  return toDateKey(d);
}

export function formatShortDate(dateInput: string | Date): string {
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatLongDate(date: Date = new Date()): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function formatTimeDisplay(time24: string): string {
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return time24;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatRelativeTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHrs = Math.floor(diffMin / 60);
  if (diffHrs < 24) return `${diffHrs}h ago`;
  return formatShortDate(date);
}

export interface ComebackCountdown {
  mode: 'countdown' | 'active' | 'completed';
  headlineNumber: number;
  headlineUnit: string;
  secondaryLabel: string;
  progressPercent: number;
  yearDayLabel: string;
  daysLeftIn2027: number;
  daysUntilStart: number;
}

export function getComebackCountdown(now: Date = new Date()): ComebackCountdown {
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const start2027 = new Date(2027, 0, 1);
  const end2027 = new Date(2027, 11, 31);
  const msPerDay = 86_400_000;

  if (todayMidnight < start2027) {
    const daysUntilStart = Math.ceil((start2027.getTime() - todayMidnight.getTime()) / msPerDay);
    const start2026 = new Date(2026, 0, 1);
    const total2026 = 365;
    const elapsed2026 = Math.max(0, Math.min(total2026, Math.floor((todayMidnight.getTime() - start2026.getTime()) / msPerDay) + 1));
    const progressPercent = Number(((elapsed2026 / total2026) * 100).toFixed(1));
    return {
      mode: 'countdown',
      headlineNumber: daysUntilStart,
      headlineUnit: daysUntilStart === 1 ? 'day to launch' : 'days to launch',
      secondaryLabel: `Year 2026 readiness · ${progressPercent}% complete`,
      progressPercent,
      yearDayLabel: 'Starts Jan 1, 2027',
      daysLeftIn2027: 365,
      daysUntilStart,
    };
  }

  if (todayMidnight <= end2027) {
    const dayOfYear = Math.floor((todayMidnight.getTime() - start2027.getTime()) / msPerDay) + 1;
    const daysLeftIn2027 = 365 - dayOfYear;
    const progressPercent = Number(((dayOfYear / 365) * 100).toFixed(1));
    return {
      mode: 'active',
      headlineNumber: daysLeftIn2027,
      headlineUnit: daysLeftIn2027 === 1 ? 'day left in 2027' : 'days left in 2027',
      secondaryLabel: `Day ${dayOfYear} of 365 · ${progressPercent}% through 2027`,
      progressPercent,
      yearDayLabel: `Day ${dayOfYear} / 365`,
      daysLeftIn2027,
      daysUntilStart: 0,
    };
  }

  return {
    mode: 'completed',
    headlineNumber: 365,
    headlineUnit: 'days completed',
    secondaryLabel: '2027 Comeback chapter completed',
    progressPercent: 100,
    yearDayLabel: '365 / 365',
    daysLeftIn2027: 0,
    daysUntilStart: 0,
  };
}

export function calculateHabitStreaks(
  completedDates: Record<string, boolean>,
  todayKey: string = toDateKey()
): { current: number; best: number; totalLast84: number } {
  // Current streak: counts back from today (or yesterday if today isn't toggled yet)
  let current = 0;
  const cursor = fromDateKey(todayKey);
  if (!completedDates[toDateKey(cursor)]) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (completedDates[toDateKey(cursor)]) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  // Best streak over the full recorded history
  const sortedKeys = Object.keys(completedDates)
    .filter((k) => completedDates[k])
    .sort();
  let best = 0;
  let run = 0;
  let prevTime: number | null = null;
  for (const key of sortedKeys) {
    const t = fromDateKey(key).getTime();
    if (prevTime !== null) {
      const diffDays = Math.round((t - prevTime) / 86_400_000);
      run = diffDays === 1 ? run + 1 : 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    prevTime = t;
  }

  // Total completed over last 84 days (12 weeks)
  let totalLast84 = 0;
  for (let i = 0; i < 84; i += 1) {
    if (completedDates[offsetDateKey(-i, fromDateKey(todayKey))]) {
      totalLast84 += 1;
    }
  }

  return { current, best, totalLast84 };
}

export interface HeatmapCell {
  dateKey: string;
  dayNumber: number;
  monthShort: string;
  label: string;
  isFuture: boolean;
  isToday: boolean;
  isCurrentMonth?: boolean;
}

/**
 * Generates a 12-week contribution matrix structured as columns (weeks) × 7 rows (Mon-Sun).
 */
export function buildHeatmapWeeks(numWeeks: number = 12): HeatmapCell[][] {
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = toDateKey(todayMidnight);

  // Convert JS Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const mondayOffset = (todayMidnight.getDay() + 6) % 7;
  const currentWeekMonday = new Date(todayMidnight);
  currentWeekMonday.setDate(todayMidnight.getDate() - mondayOffset);

  const firstMonday = new Date(currentWeekMonday);
  firstMonday.setDate(currentWeekMonday.getDate() - (numWeeks - 1) * 7);

  const weeks: HeatmapCell[][] = [];
  for (let w = 0; w < numWeeks; w += 1) {
    const col: HeatmapCell[] = [];
    for (let d = 0; d < 7; d += 1) {
      const cellDate = new Date(firstMonday);
      cellDate.setDate(firstMonday.getDate() + w * 7 + d);
      const dateKey = toDateKey(cellDate);
      col.push({
        dateKey,
        dayNumber: cellDate.getDate(),
        monthShort: cellDate.toLocaleDateString(undefined, { month: 'short' }),
        label: cellDate.toLocaleDateString(undefined, {
          weekday: 'short',
          month: 'short',
          day: 'numeric',
        }),
        isFuture: cellDate > todayMidnight,
        isToday: dateKey === todayKey,
      });
    }
    weeks.push(col);
  }
  return weeks;
}

/**
 * Generates a real Monday-first calendar grid (including leading/trailing blank padding cells)
 * for any given year and 0-indexed month.
 */
export function buildCalendarMonth(year: number, monthIndex: number): (HeatmapCell | null)[] {
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayKey = toDateKey(todayMidnight);

  const firstOfMonth = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingEmpty = (firstOfMonth.getDay() + 6) % 7; // Mon=0..Sun=6

  const cells: (HeatmapCell | null)[] = [];
  for (let i = 0; i < leadingEmpty; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const cellDate = new Date(year, monthIndex, day);
    const dateKey = toDateKey(cellDate);
    cells.push({
      dateKey,
      dayNumber: day,
      monthShort: cellDate.toLocaleDateString(undefined, { month: 'short' }),
      label: cellDate.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
      isFuture: cellDate > todayMidnight,
      isToday: dateKey === todayKey,
      isCurrentMonth: true,
    });
  }
  return cells;
}

export function getMonthLabel(year: number, monthIndex: number): string {
  return new Date(year, monthIndex, 1).toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });
}

export function getLastNDays(days: number = 7): { dateKey: string; dayShort: string; dayNum: number; isToday: boolean }[] {
  const today = new Date();
  const result = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    result.push({
      dateKey: toDateKey(d),
      dayShort: d.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 3),
      dayNum: d.getDate(),
      isToday: i === 0,
    });
  }
  return result;
}
