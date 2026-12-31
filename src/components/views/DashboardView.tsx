import { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Dumbbell,
  HeartPulse,
  Plus,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  APPLE_COLORS,
  ROUTINE_CATEGORY_COLOR,
  type FocusArea,
  type FocusAreaKey,
  type Habit,
  type RoutineBlock,
  type TabId,
  type TradingSessionLog,
} from '@/src/types/app';
import {
  buildCalendarMonth,
  calculateHabitStreaks,
  formatLongDate,
  formatTimeDisplay,
  getComebackCountdown,
  getLastNDays,
  getMonthLabel,
  toDateKey,
} from '@/src/utils/dates';
import { SquircleIcon } from '@/src/components/ui/SquircleIcon';
import { IosCheckbox } from '@/src/components/ui/IosCheckbox';

const FOCUS_ICONS: Record<FocusAreaKey, LucideIcon> = {
  study: BookOpen,
  body: Dumbbell,
  trading: TrendingUp,
  growth: Compass,
  health: HeartPulse,
  money: Wallet,
};

const ROUTINE_ICONS = {
  Study: BookOpen,
  Body: Dumbbell,
  Trading: TrendingUp,
  Routine: Clock,
};

const WEEKDAY_SHORT = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

interface DashboardViewProps {
  focusAreas: FocusArea[];
  routines: RoutineBlock[];
  habits: Habit[];
  tradingLogs: TradingSessionLog[];
  onUpdateFocusScore: (key: FocusAreaKey, score: number) => void;
  onToggleRoutine: (id: string) => void;
  onNavigate: (tab: TabId) => void;
}

export function DashboardView({
  focusAreas,
  routines,
  habits,
  tradingLogs,
  onUpdateFocusScore,
  onToggleRoutine,
  onNavigate,
}: DashboardViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);
  const countdown = getComebackCountdown(today);

  const [selectedFocusKey, setSelectedFocusKey] = useState<FocusAreaKey>('trading');
  const [selectedBarDate, setSelectedBarDate] = useState<string>(todayKey);
  const [calCursor, setCalCursor] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [selectedCalDate, setSelectedCalDate] = useState<string>(todayKey);

  // Core computed stats
  const sortedRoutines = useMemo(
    () => [...routines].sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [routines]
  );
  const completedRoutines = routines.filter((r) => r.completed).length;
  const completedHabitsToday = habits.filter((h) => h.completedDates[todayKey]).length;
  const totalTodayItems = routines.length + habits.length;
  const completedTodayItems = completedRoutines + completedHabitsToday;
  const todayScorePct = totalTodayItems
    ? Math.round((completedTodayItems / totalTodayItems) * 100)
    : 0;

  const topStreak = useMemo(
    () =>
      habits.reduce((max, h) => Math.max(max, calculateHabitStreaks(h.completedDates, todayKey).current), 0),
    [habits, todayKey]
  );

  // Weekly activity bar chart data (real habit completions over last 7 days)
  const weeklyBars = useMemo(() => {
    const days = getLastNDays(7);
    return days.map((day) => {
      const done = habits.filter((h) => h.completedDates[day.dateKey]).length;
      const sessions = tradingLogs.filter((l) => l.date === day.dateKey).length;
      return {
        ...day,
        done,
        total: Math.max(1, habits.length),
        ratio: habits.length > 0 ? done / habits.length : 0,
        sessions,
      };
    });
  }, [habits, tradingLogs]);

  const activeBar = weeklyBars.find((b) => b.dateKey === selectedBarDate) || weeklyBars[weeklyBars.length - 1];

  // Real month calendar grid
  const calendarCells = useMemo(
    () => buildCalendarMonth(calCursor.year, calCursor.month),
    [calCursor.year, calCursor.month]
  );

  const selectedDayHabits = useMemo(
    () => habits.filter((h) => h.completedDates[selectedCalDate]),
    [habits, selectedCalDate]
  );
  const selectedDaySessions = useMemo(
    () => tradingLogs.filter((l) => l.date === selectedCalDate),
    [tradingLogs, selectedCalDate]
  );

  // Life Wheel segmented donut chart math
  const overallBalance = focusAreas.length
    ? Math.round(focusAreas.reduce((sum, f) => sum + f.score, 0) / focusAreas.length)
    : 0;
  const totalFocusScore = focusAreas.reduce((sum, f) => sum + Math.max(1, f.score), 0);
  const donutRadius = 64;
  const donutCircumference = 2 * Math.PI * donutRadius;

  const donutSegments = useMemo(() => {
    let runningOffset = 0;
    return focusAreas.map((area) => {
      const fraction = Math.max(1, area.score) / (totalFocusScore || 1);
      const length = fraction * donutCircumference;
      const gap = 4;
      const visibleLength = Math.max(2, length - gap);
      const seg = {
        area,
        dasharray: `${visibleLength} ${donutCircumference - visibleLength}`,
        dashoffset: -runningOffset,
      };
      runningOffset += length;
      return seg;
    });
  }, [focusAreas, totalFocusScore, donutCircumference]);

  const selectedArea = focusAreas.find((a) => a.key === selectedFocusKey) || focusAreas[0];
  const selectedHex = selectedArea ? APPLE_COLORS[selectedArea.color].hex : '#0A84FF';

  // Semi-circle segmented tick gauge for Today's Progress (inspired by reference image 2)
  const totalTicks = 21;
  const activeTicks = Math.round((todayScorePct / 100) * totalTicks);

  function shiftMonth(delta: number) {
    setCalCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  return (
    <div className="space-y-6">
      {/* Top Greeting Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D]">
            {formatLongDate(today)}
          </p>
          <h1 className="text-[30px] sm:text-[36px] font-bold tracking-tight text-[#141519] dark:text-[#F5F5F7] mt-0.5 leading-tight">
            Comeback Overview
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('trading')}
          className="self-start sm:self-auto inline-flex items-center gap-2 h-11 px-5 rounded-full bg-[#141519] dark:bg-[#F5F5F7] text-white dark:text-[#0B0C10] text-[14px] font-semibold hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Trading Timer</span>
          <ArrowRight size={15} strokeWidth={2.4} />
        </button>
      </div>

      {/* BENTO ROW 1: High-Contrast Overall Card + Weekly Bars + Electric Blue Gauge */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-5 items-stretch">
        {/* Card 1: Overall Comeback Information (High-contrast obsidian card inspired by iDraft) */}
        <div className="xl:col-span-5 rounded-[28px] bg-[#141519] dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] text-white p-6 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[13px] font-medium text-white/60">
                2027 Comeback Horizon
              </p>
              <div className="flex items-baseline gap-2.5 mt-2">
                <span className="text-[48px] sm:text-[54px] font-bold tracking-tight leading-none tabular-nums">
                  {countdown.headlineNumber}
                </span>
                <span className="text-[15px] font-medium text-white/70 leading-snug">
                  {countdown.headlineUnit}
                </span>
              </div>
              <p className="text-[13px] text-white/55 mt-1.5 tabular-nums">
                {countdown.secondaryLabel}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              aria-label="Open Daily Routine"
              className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <ArrowRight size={16} />
            </button>
          </div>

          {/* 3 Rounded Inner Summary Tiles */}
          <div className="grid grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('routine')}
              className="rounded-[18px] bg-[#22242D] dark:bg-[#232631] hover:bg-[#2B2E39] p-3.5 text-left transition-colors cursor-pointer"
            >
              <span className="block text-[22px] font-bold tracking-tight tabular-nums leading-tight">
                {completedRoutines}/{routines.length}
              </span>
              <span className="block text-[11px] text-white/60 mt-1">
                Routine
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('habits')}
              className="rounded-[18px] bg-[#22242D] dark:bg-[#232631] hover:bg-[#2B2E39] p-3.5 text-left transition-colors cursor-pointer"
            >
              <span className="block text-[22px] font-bold tracking-tight tabular-nums leading-tight">
                {topStreak}d
              </span>
              <span className="block text-[11px] text-white/60 mt-1">
                Top Streak
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('trading')}
              className="rounded-[18px] bg-[#22242D] dark:bg-[#232631] hover:bg-[#2B2E39] p-3.5 text-left transition-colors cursor-pointer"
            >
              <span className="block text-[22px] font-bold tracking-tight tabular-nums leading-tight">
                {tradingLogs.length}
              </span>
              <span className="block text-[11px] text-white/60 mt-1">
                Sessions
              </span>
            </button>
          </div>
        </div>

        {/* Card 2: Weekly Habit Flow (Tactile Rounded Column Bars inspired by Ethereal & Health) */}
        <div className="xl:col-span-4 rounded-[28px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] p-6 flex flex-col justify-between gap-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[17px] font-semibold text-[#141519] dark:text-[#F5F5F7]">
                Weekly Flow
              </h2>
              <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D] mt-0.5 tabular-nums">
                {activeBar
                  ? `${activeBar.dayShort} ${activeBar.dayNum}: ${activeBar.done}/${habits.length} habits · ${activeBar.sessions} trade`
                  : 'Last 7 days'}
              </p>
            </div>
            <span className="text-[12px] font-semibold text-[#0A84FF] tabular-nums">
              {habits.length > 0 && activeBar
                ? `${Math.round(activeBar.ratio * 100)}%`
                : '0%'}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-[144px] pt-2">
            {weeklyBars.map((bar) => {
              const isSelected = bar.dateKey === activeBar?.dateKey;
              const heightPct = Math.max(16, Math.round(bar.ratio * 100));

              return (
                <button
                  key={bar.dateKey}
                  type="button"
                  onClick={() => setSelectedBarDate(bar.dateKey)}
                  className="flex flex-col items-center gap-2 h-full justify-end group cursor-pointer focus:outline-none"
                  aria-label={`${bar.dayShort} ${bar.dayNum}: ${bar.done} habits completed`}
                >
                  <div className="w-full flex-1 flex items-end">
                    <div
                      className={`w-full rounded-[12px] transition-all duration-200 flex items-start justify-center pt-1.5 ${
                        isSelected
                          ? 'bg-[#5E5CE6] dark:bg-[#F5F5F7] text-white dark:text-[#0B0C10]'
                          : 'bg-[#ECEEF3] dark:bg-[#272A36] text-[#6E6E73] dark:text-[#98989D] group-hover:bg-[#DFE3EB] dark:group-hover:bg-[#323646]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    >
                      <span className="text-[10px] font-bold tabular-nums leading-none">
                        {bar.done}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`text-[11px] font-medium tabular-nums ${
                      isSelected
                        ? 'text-[#141519] dark:text-white font-semibold'
                        : 'text-[#86868B] dark:text-[#8E8E93]'
                    }`}
                  >
                    {bar.dayShort.slice(0, 1)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Card 3: Electric Blue Today's Discipline Gauge (Inspired by Health Hydration Card) */}
        <div className="md:col-span-2 xl:col-span-3 rounded-[28px] bg-[#0A84FF] text-white p-6 flex flex-col justify-between gap-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-[14px] font-semibold text-white/95">
                Today's Score
              </p>
              <p className="text-[12px] text-white/75 mt-0.5 tabular-nums">
                {completedTodayItems} of {totalTodayItems} done
              </p>
            </div>
            <span className="text-[30px] font-bold tracking-tight leading-none tabular-nums">
              {todayScorePct}%
            </span>
          </div>

          {/* Radial Segmented Arc Gauge */}
          <div className="flex items-center justify-center py-1">
            <svg viewBox="0 0 200 112" className="w-full max-w-[210px]" aria-label="Today's completion gauge">
              {Array.from({ length: totalTicks }).map((_, i) => {
                const angleDeg = 180 + (i / (totalTicks - 1)) * 180;
                const angleRad = (angleDeg * Math.PI) / 180;
                const cx = 100;
                const cy = 100;
                const innerR = 58;
                const outerR = 82;
                const x1 = cx + innerR * Math.cos(angleRad);
                const y1 = cy + innerR * Math.sin(angleRad);
                const x2 = cx + outerR * Math.cos(angleRad);
                const y2 = cy + outerR * Math.sin(angleRad);
                const lit = i < activeTicks;

                return (
                  <line
                    key={i}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={lit ? '#FFFFFF' : 'rgba(255,255,255,0.28)'}
                    strokeWidth="6"
                    strokeLinecap="round"
                  />
                );
              })}
            </svg>
          </div>

          <div className="flex items-center justify-between text-[12px] text-white/85 font-medium tabular-nums pt-1 border-t border-white/20">
            <span>Habits {completedHabitsToday}/{habits.length}</span>
            <span>Tasks {completedRoutines}/{routines.length}</span>
          </div>
        </div>
      </section>

      {/* BENTO ROW 2: Real Interactive Calendar + Life Wheel Donut Split */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        {/* Real Circular Monthly Calendar (Inspired by Health Reference Image) */}
        <div className="xl:col-span-5 rounded-[28px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] p-6 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-[17px] font-semibold text-[#141519] dark:text-[#F5F5F7]">
                {getMonthLabel(calCursor.year, calCursor.month)}
              </h2>
              <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D]">
                Tap a date to inspect consistency
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#F2F3F7] dark:bg-[#252834] text-[#141519] dark:text-[#F5F5F7] hover:opacity-80 cursor-pointer"
              >
                <ChevronLeft size={15} />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="w-8 h-8 rounded-full flex items-center justify-center bg-[#F2F3F7] dark:bg-[#252834] text-[#141519] dark:text-[#F5F5F7] hover:opacity-80 cursor-pointer"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {WEEKDAY_SHORT.map((d, i) => (
              <span
                key={i}
                className="text-[11px] font-medium text-[#86868B] dark:text-[#8E8E93] pb-1"
              >
                {d}
              </span>
            ))}

            {calendarCells.map((cell, idx) => {
              if (!cell) {
                return <span key={`empty-${idx}`} aria-hidden="true" />;
              }
              const doneHabits = habits.filter((h) => h.completedDates[cell.dateKey]).length;
              const hasSession = tradingLogs.some((l) => l.date === cell.dateKey);
              const isSelected = cell.dateKey === selectedCalDate;

              let bgClass = 'bg-[#F2F3F7] dark:bg-[#252834] text-[#6E6E73] dark:text-[#98989D]';
              if (isSelected) {
                bgClass = 'bg-[#0A84FF] text-white font-semibold';
              } else if (cell.isToday) {
                bgClass = 'bg-[#141519] dark:bg-white text-white dark:text-[#0B0C10] font-semibold';
              } else if (doneHabits > 0 || hasSession) {
                bgClass = 'bg-[#30D158]/20 dark:bg-[#30D158]/25 text-[#177A32] dark:text-[#5EF082] font-semibold';
              } else if (cell.isFuture) {
                bgClass = 'bg-transparent text-[#C7C7CC] dark:text-[#48484A]';
              }

              return (
                <button
                  key={cell.dateKey}
                  type="button"
                  onClick={() => setSelectedCalDate(cell.dateKey)}
                  title={cell.label}
                  className={`aspect-square rounded-full text-[12px] tabular-nums flex items-center justify-center transition-transform duration-150 hover:scale-105 cursor-pointer ${bgClass}`}
                >
                  {cell.dayNumber}
                </button>
              );
            })}
          </div>

          {/* Selected Date Inspector */}
          <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] flex items-center justify-between gap-3 text-[13px]">
            <div className="min-w-0">
              <p className="font-semibold text-[#141519] dark:text-[#F5F5F7] tabular-nums">
                {selectedCalDate === todayKey ? 'Today' : selectedCalDate}
              </p>
              <p className="text-[#6E6E73] dark:text-[#98989D] truncate tabular-nums">
                {selectedDayHabits.length > 0
                  ? selectedDayHabits.map((h) => h.name).join(', ')
                  : 'No habits marked'}
                {selectedDaySessions.length > 0 ? ` · ${selectedDaySessions.length} trade session` : ''}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('habits')}
              className="text-[12px] font-semibold text-[#0A84FF] hover:opacity-80 shrink-0 cursor-pointer"
            >
              Update
            </button>
          </div>
        </div>

        {/* Life Wheel Segmented Donut Card (Inspired by Ethereal Expense Split + iDraft Month Progress) */}
        <div className="xl:col-span-7 rounded-[28px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] p-6 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-semibold text-[#141519] dark:text-[#F5F5F7]">
                Life Wheel Split
              </h2>
              <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D] mt-0.5">
                Tap any focus area to tune your weekly balance
              </p>
            </div>
            <span className="text-[13px] font-semibold text-[#141519] dark:text-[#F5F5F7] tabular-nums">
              Avg {overallBalance}%
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            {/* Donut SVG */}
            <div className="md:col-span-5 flex items-center justify-center">
              <div className="relative w-[178px] h-[178px] flex items-center justify-center">
                <svg viewBox="0 0 176 176" className="w-full h-full -rotate-90" aria-label="Life wheel donut chart">
                  {donutSegments.map(({ area, dasharray, dashoffset }) => {
                    const isSelected = area.key === selectedFocusKey;
                    const hex = APPLE_COLORS[area.color].hex;
                    return (
                      <circle
                        key={area.key}
                        cx="88"
                        cy="88"
                        r={donutRadius}
                        fill="none"
                        stroke={hex}
                        strokeWidth={isSelected ? 22 : 17}
                        strokeDasharray={dasharray}
                        strokeDashoffset={dashoffset}
                        strokeLinecap="round"
                        onClick={() => setSelectedFocusKey(area.key)}
                        className="cursor-pointer transition-all duration-200"
                        style={{ opacity: isSelected ? 1 : 0.78 }}
                      />
                    );
                  })}
                </svg>

                {selectedArea && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                    <span className="text-[11px] font-medium text-[#86868B] dark:text-[#8E8E93]">
                      {selectedArea.label.split(' ')[0]}
                    </span>
                    <span
                      className="text-[28px] font-bold tracking-tight tabular-nums leading-tight"
                      style={{ color: selectedHex }}
                    >
                      {selectedArea.score}%
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Clean Vertical Legend (Ethereal style: thin colored vertical bar + label + %) */}
            <div className="md:col-span-7 grid grid-cols-2 gap-x-4 gap-y-3">
              {focusAreas.map((area) => {
                const isSelected = area.key === selectedFocusKey;
                const hex = APPLE_COLORS[area.color].hex;
                const Icon = FOCUS_ICONS[area.key];

                return (
                  <button
                    key={area.key}
                    type="button"
                    onClick={() => setSelectedFocusKey(area.key)}
                    className={`flex items-center gap-3 p-2.5 rounded-[14px] text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#F2F3F7] dark:bg-[#252834]'
                        : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                    }`}
                  >
                    <span
                      className="w-1 h-7 rounded-full shrink-0"
                      style={{ backgroundColor: hex }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] truncate">
                        <Icon size={12} style={{ color: hex }} />
                        <span className="truncate">{area.label.split(' /')[0]}</span>
                      </span>
                      <span className="block text-[16px] font-bold text-[#141519] dark:text-[#F5F5F7] tabular-nums leading-snug">
                        {area.score}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Smooth slider tuner for selected Life Wheel area */}
          {selectedArea && (
            <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2">
              <div className="flex items-center justify-between text-[13px]">
                <span className="font-semibold text-[#141519] dark:text-[#F5F5F7]">
                  {selectedArea.label}
                </span>
                <span className="text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                  {selectedArea.dailyTarget} · {selectedArea.score}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={selectedArea.score}
                onChange={(e) => onUpdateFocusScore(selectedArea.key, Number(e.target.value))}
                aria-label={`Adjust ${selectedArea.label} focus score`}
                className="apple-slider w-full"
                style={{
                  background: `linear-gradient(to right, ${selectedHex} ${selectedArea.score}%, rgba(142,142,147,0.22) ${selectedArea.score}%)`,
                }}
              />
            </div>
          )}
        </div>
      </section>

      {/* BENTO ROW 3: Today's Routine Cards Strip + Dashed "+ Add Block" (Inspired by iDraft) */}
      <section className="space-y-3.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[18px] font-semibold tracking-tight text-[#141519] dark:text-[#F5F5F7]">
            Today's Schedule ({sortedRoutines.length})
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="text-[13px] font-medium text-[#0A84FF] hover:opacity-80 cursor-pointer"
          >
            Manage all
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {sortedRoutines.slice(0, 3).map((block) => {
            const Icon = ROUTINE_ICONS[block.category];
            const colorKey = ROUTINE_CATEGORY_COLOR[block.category];

            return (
              <div
                key={block.id}
                className="rounded-[24px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] p-5 flex flex-col justify-between gap-5 transition-colors hover:bg-[#FAFAFC] dark:hover:bg-[#1E202B]"
              >
                <div className="flex items-start justify-between gap-2">
                  <SquircleIcon icon={Icon} color={colorKey} size="sm" />
                  <IosCheckbox
                    checked={block.completed}
                    onChange={() => onToggleRoutine(block.id)}
                    color={colorKey}
                    label={`Toggle ${block.title}`}
                    size="sm"
                  />
                </div>

                <div>
                  <h3
                    className={`text-[15px] font-semibold leading-snug ${
                      block.completed
                        ? 'line-through text-[#86868B] dark:text-[#636366]'
                        : 'text-[#141519] dark:text-[#F5F5F7]'
                    }`}
                  >
                    {block.title}
                  </h3>
                  <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D] mt-1 tabular-nums">
                    {formatTimeDisplay(block.startTime)} – {formatTimeDisplay(block.endTime)} · {block.category}
                  </p>
                </div>
              </div>
            );
          })}

          {/* Dashed "+ Add Block" Card */}
          <button
            type="button"
            onClick={() => onNavigate('routine')}
            className="min-h-[144px] rounded-[24px] border-[1.5px] border-dashed border-black/[0.14] dark:border-white/[0.16] hover:border-[#0A84FF] dark:hover:border-[#0A84FF] bg-transparent hover:bg-[#0A84FF]/[0.04] flex flex-col items-center justify-center gap-2 text-[#6E6E73] dark:text-[#98989D] hover:text-[#0A84FF] transition-all cursor-pointer p-5"
          >
            <Plus size={22} />
            <span className="text-[14px] font-medium">Add time block</span>
          </button>
        </div>
      </section>
    </div>
  );
}
