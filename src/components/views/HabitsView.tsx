import { useMemo, useState, type FormEvent } from 'react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Dumbbell,
  Flame,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import {
  APPLE_COLORS,
  type AppleColorKey,
  type Habit,
} from '@/src/types/app';
import {
  buildCalendarMonth,
  buildHeatmapWeeks,
  calculateHabitStreaks,
  getMonthLabel,
  toDateKey,
} from '@/src/utils/dates';
import { SquircleIcon } from '@/src/components/ui/SquircleIcon';

const COLOR_OPTIONS: AppleColorKey[] = ['green', 'blue', 'orange', 'indigo', 'red', 'teal'];
const DAY_HEADERS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function getHabitIcon(category: string) {
  const lower = category.toLowerCase();
  if (lower.includes('body') || lower.includes('fit')) return Dumbbell;
  if (lower.includes('study') || lower.includes('learn')) return BookOpen;
  if (lower.includes('trad')) return TrendingUp;
  if (lower.includes('growth') || lower.includes('read')) return Compass;
  return Flame;
}

interface HabitsViewProps {
  habits: Habit[];
  onAddHabit: (name: string, color: AppleColorKey) => void;
  onToggleHabitDate: (id: string, dateKey: string) => void;
  onDeleteHabit: (id: string) => void;
}

export function HabitsView({
  habits,
  onAddHabit,
  onToggleHabitDate,
  onDeleteHabit,
}: HabitsViewProps) {
  const today = useMemo(() => new Date(), []);
  const todayKey = toDateKey(today);

  const [name, setName] = useState('');
  const [selectedColor, setSelectedColor] = useState<AppleColorKey>('green');
  const [viewMode, setViewMode] = useState<'calendar' | 'grid'>('calendar');
  const [monthCursor, setMonthCursor] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });

  const calendarCells = useMemo(
    () => buildCalendarMonth(monthCursor.year, monthCursor.month),
    [monthCursor.year, monthCursor.month]
  );

  const weeks = useMemo(() => buildHeatmapWeeks(8), []);

  function shiftMonth(delta: number) {
    setMonthCursor((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddHabit(trimmed, selectedColor);
    setName('');
  }

  const completedTodayCount = habits.filter((h) => h.completedDates[todayKey]).length;

  return (
    <div className="space-y-6">
      {/* Header + View Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {completedTodayCount} of {habits.length} completed today · Tap any date box to mark
          </p>
          <h1 className="text-[30px] sm:text-[36px] font-bold tracking-tight text-[#141519] dark:text-[#F5F5F7] mt-0.5 leading-tight">
            Habits
          </h1>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {viewMode === 'calendar' && (
            <div className="inline-flex items-center gap-1.5 bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] rounded-full px-2 py-1">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <ChevronLeft size={15} />
              </button>
              <span className="text-[13px] font-semibold text-[#141519] dark:text-[#F5F5F7] min-w-[116px] text-center tabular-nums">
                {getMonthLabel(monthCursor.year, monthCursor.month)}
              </span>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-black/[0.05] dark:hover:bg-white/[0.08] cursor-pointer"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          )}

          <div className="inline-flex items-center gap-1 p-1 rounded-full bg-black/[0.05] dark:bg-[#181A22] border border-black/[0.04] dark:border-white/[0.07]">
            <button
              type="button"
              onClick={() => setViewMode('calendar')}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'calendar'
                  ? 'bg-white dark:bg-[#2C2F3C] text-[#141519] dark:text-[#F5F5F7] shadow-sm dark:shadow-none'
                  : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              Calendar
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                viewMode === 'grid'
                  ? 'bg-white dark:bg-[#2C2F3C] text-[#141519] dark:text-[#F5F5F7] shadow-sm dark:shadow-none'
                  : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              8-Week Grid
            </button>
          </div>
        </div>
      </div>

      {/* Add Custom Habit Bar */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[24px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:p-5 flex flex-col md:flex-row md:items-center gap-3.5"
      >
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Add a custom habit (e.g., Cold Shower, No Sugar)..."
          className="flex-1 h-11 px-4 rounded-[14px] bg-[#F2F3F7] dark:bg-[#252834] text-[15px] text-[#141519] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] border border-transparent focus:border-[#0A84FF] focus:outline-none"
        />

        <div className="flex items-center justify-between md:justify-end gap-3">
          <div className="flex items-center gap-2" role="radiogroup" aria-label="Habit color">
            {COLOR_OPTIONS.map((colorKey) => {
              const active = selectedColor === colorKey;
              return (
                <button
                  key={colorKey}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  aria-label={APPLE_COLORS[colorKey].name}
                  onClick={() => setSelectedColor(colorKey)}
                  className={`w-7 h-7 rounded-full flex items-center justify-center transition-transform cursor-pointer ${
                    active ? 'scale-110 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#181A22]' : 'opacity-70 hover:opacity-100'
                  }`}
                  style={{
                    backgroundColor: APPLE_COLORS[colorKey].hex,
                    outlineColor: APPLE_COLORS[colorKey].hex,
                  }}
                >
                  {active && <Check size={13} strokeWidth={3} className="text-white" />}
                </button>
              );
            })}
          </div>

          <button
            type="submit"
            className="h-11 px-5 rounded-full bg-[#30D158] text-[#000000] font-semibold text-[14px] inline-flex items-center gap-1.5 hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus size={16} strokeWidth={2.5} />
            <span>Add Habit</span>
          </button>
        </div>
      </form>

      {/* Habits Cards Grid */}
      {habits.length === 0 ? (
        <div className="rounded-[28px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] px-6 py-16 text-center space-y-1">
          <p className="text-[16px] font-medium text-[#141519] dark:text-[#F5F5F7]">
            No habits yet
          </p>
          <p className="text-[14px] text-[#6E6E73] dark:text-[#98989D]">
            Add your first daily habit above to start tracking real calendar streaks.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {habits.map((habit) => {
            const stats = calculateHabitStreaks(habit.completedDates, todayKey);
            const doneToday = Boolean(habit.completedDates[todayKey]);
            const hex = APPLE_COLORS[habit.color].hex;
            const Icon = getHabitIcon(habit.category || habit.name);

            return (
              <article
                key={habit.id}
                className="rounded-[28px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-6 flex flex-col gap-5"
              >
                {/* Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <SquircleIcon icon={Icon} color={habit.color} size="md" />
                    <div className="min-w-0">
                      <h2 className="text-[17px] font-semibold text-[#141519] dark:text-[#F5F5F7] truncate">
                        {habit.name}
                      </h2>
                      <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                        {stats.current} day streak · Best {stats.best} · {stats.totalLast84}/84d
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleHabitDate(habit.id, todayKey)}
                      className={`h-9 px-3.5 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                        doneToday
                          ? 'text-white'
                          : 'bg-[#F2F3F7] dark:bg-[#252834] text-[#141519] dark:text-[#F5F5F7] hover:opacity-85'
                      }`}
                      style={doneToday ? { backgroundColor: hex } : undefined}
                    >
                      {doneToday && <Check size={14} strokeWidth={2.8} />}
                      <span>{doneToday ? 'Done' : 'Done Today'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteHabit(habit.id)}
                      aria-label={`Delete habit ${habit.name}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#8E8E93] hover:text-[#FF453A] hover:bg-[#FF453A]/10 transition-colors cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Real Calendar Dates View */}
                {viewMode === 'calendar' ? (
                  <div className="space-y-2">
                    <div className="grid grid-cols-7 gap-1.5 text-center">
                      {DAY_HEADERS.map((d) => (
                        <span
                          key={d}
                          className="text-[11px] font-medium text-[#86868B] dark:text-[#8E8E93] pb-0.5"
                        >
                          {d.slice(0, 2)}
                        </span>
                      ))}

                      {calendarCells.map((cell, idx) => {
                        if (!cell) {
                          return <span key={`blank-${idx}`} aria-hidden="true" />;
                        }
                        const completed = Boolean(habit.completedDates[cell.dateKey]);
                        if (cell.isFuture) {
                          return (
                            <span
                              key={cell.dateKey}
                              className="h-9 rounded-[11px] flex items-center justify-center text-[12px] tabular-nums text-[#C7C7CC] dark:text-[#48484A] bg-black/[0.015] dark:bg-white/[0.02]"
                            >
                              {cell.dayNumber}
                            </span>
                          );
                        }

                        return (
                          <button
                            key={cell.dateKey}
                            type="button"
                            onClick={() => onToggleHabitDate(habit.id, cell.dateKey)}
                            title={`${cell.label} — ${completed ? 'Completed' : 'Tap to mark done'}`}
                            aria-label={`${habit.name} on ${cell.label}: ${completed ? 'completed' : 'not completed'}`}
                            className={`h-9 rounded-[11px] flex items-center justify-center text-[12px] font-semibold tabular-nums transition-all duration-150 active:scale-95 cursor-pointer ${
                              completed
                                ? 'text-white'
                                : 'bg-[#F2F3F7] dark:bg-[#252834] text-[#6E6E73] dark:text-[#98989D] hover:text-[#141519] dark:hover:text-white'
                            } ${
                              cell.isToday && !completed
                                ? 'ring-[1.75px] ring-[#141519] dark:ring-white text-[#141519] dark:text-white'
                                : ''
                            }`}
                            style={completed ? { backgroundColor: hex } : undefined}
                          >
                            {cell.dayNumber}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  /* 8-Week Grid WITH Real Calendar Day Numbers Inside Every Box */
                  <div className="space-y-2 overflow-x-auto pb-1">
                    <div className="flex gap-1.5 min-w-fit">
                      {/* Weekday Labels */}
                      <div className="flex flex-col gap-1.5 pt-5 pr-1 shrink-0 select-none">
                        {DAY_HEADERS.map((d) => (
                          <span
                            key={d}
                            className="h-7 w-5 text-[10px] font-medium leading-7 text-[#86868B] dark:text-[#8E8E93] text-center"
                          >
                            {d.slice(0, 1)}
                          </span>
                        ))}
                      </div>

                      {/* Week Columns with month headers */}
                      {weeks.map((week, wIdx) => {
                        const firstCell = week[0];
                        const prevWeekFirst = wIdx > 0 ? weeks[wIdx - 1][0] : null;
                        const showMonth =
                          !prevWeekFirst || prevWeekFirst.monthShort !== firstCell.monthShort;

                        return (
                          <div key={wIdx} className="flex flex-col gap-1.5 flex-1">
                            <span className="h-4 text-[10px] font-semibold text-[#86868B] dark:text-[#8E8E93] leading-none text-center whitespace-nowrap">
                              {showMonth ? firstCell.monthShort : ''}
                            </span>
                            {week.map((cell) => {
                              const completed = Boolean(habit.completedDates[cell.dateKey]);
                              if (cell.isFuture) {
                                return (
                                  <span
                                    key={cell.dateKey}
                                    className="h-7 min-w-[28px] rounded-[8px] flex items-center justify-center text-[11px] tabular-nums text-[#C7C7CC] dark:text-[#48484A] bg-black/[0.015] dark:bg-white/[0.02]"
                                  >
                                    {cell.dayNumber}
                                  </span>
                                );
                              }
                              return (
                                <button
                                  key={cell.dateKey}
                                  type="button"
                                  onClick={() => onToggleHabitDate(habit.id, cell.dateKey)}
                                  title={`${cell.label} — ${completed ? 'Completed' : 'Tap to mark done'}`}
                                  aria-label={`${habit.name} on ${cell.label}: ${completed ? 'completed' : 'not completed'}`}
                                  className={`h-7 min-w-[28px] rounded-[8px] flex items-center justify-center text-[11px] font-semibold tabular-nums transition-all duration-100 hover:scale-105 active:scale-95 cursor-pointer ${
                                    completed
                                      ? 'text-white'
                                      : 'bg-[#F2F3F7] dark:bg-[#252834] text-[#6E6E73] dark:text-[#98989D]'
                                  } ${
                                    cell.isToday && !completed
                                      ? 'ring-[1.5px] ring-[#141519] dark:ring-white text-[#141519] dark:text-white'
                                      : ''
                                  }`}
                                  style={completed ? { backgroundColor: hex } : undefined}
                                >
                                  {cell.dayNumber}
                                </button>
                              );
                            })}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
