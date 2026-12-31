import { useState, type FormEvent } from 'react';
import {
  BookOpen,
  Clock,
  Dumbbell,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import {
  ROUTINE_CATEGORY_COLOR,
  type RoutineBlock,
  type RoutineCategory,
} from '@/src/types/app';
import { formatTimeDisplay } from '@/src/utils/dates';
import { SquircleIcon } from '@/src/components/ui/SquircleIcon';
import { IosCheckbox } from '@/src/components/ui/IosCheckbox';

const CATEGORIES: RoutineCategory[] = ['Study', 'Body', 'Trading', 'Routine'];

const CATEGORY_ICONS: Record<RoutineCategory, LucideIcon> = {
  Study: BookOpen,
  Body: Dumbbell,
  Trading: TrendingUp,
  Routine: Clock,
};

interface RoutineViewProps {
  routines: RoutineBlock[];
  onAddRoutine: (block: Omit<RoutineBlock, 'id' | 'completed'>) => void;
  onToggleRoutine: (id: string) => void;
  onDeleteRoutine: (id: string) => void;
  onResetDayCompletion: () => void;
}

export function RoutineView({
  routines,
  onAddRoutine,
  onToggleRoutine,
  onDeleteRoutine,
  onResetDayCompletion,
}: RoutineViewProps) {
  const [filter, setFilter] = useState<'All' | RoutineCategory>('All');
  const [startTime, setStartTime] = useState('14:00');
  const [endTime, setEndTime] = useState('15:00');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<RoutineCategory>('Study');
  const [formError, setFormError] = useState<string | null>(null);

  const sorted = [...routines].sort((a, b) => a.startTime.localeCompare(b.startTime));
  const filtered = filter === 'All' ? sorted : sorted.filter((r) => r.category === filter);

  const completedCount = routines.filter((r) => r.completed).length;
  const pct = routines.length ? Math.round((completedCount / routines.length) * 100) : 0;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setFormError('Enter a task name for this time block.');
      return;
    }
    if (startTime >= endTime) {
      setFormError('End time must be later than start time.');
      return;
    }
    onAddRoutine({ startTime, endTime, title: trimmed, category });
    setTitle('');
    setFormError(null);
  }

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {completedCount} of {routines.length} completed · {pct}%
          </p>
          <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5 leading-tight">
            Daily Routine
          </h1>
        </div>
        {routines.some((r) => r.completed) && (
          <button
            type="button"
            onClick={onResetDayCompletion}
            className="self-start sm:self-auto px-4 py-2 rounded-[10px] text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] bg-white dark:bg-[#1C1C1E] border border-black/[0.08] dark:border-white/[0.1] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer whitespace-nowrap"
          >
            Uncheck all for today
          </button>
        )}
      </div>

      {/* Add Custom Time Block Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-5 sm:p-6 space-y-4"
      >
        <h2 className="text-[16px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7]">
          Add Time Block
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5">
          <div className="lg:col-span-4 space-y-1.5">
            <label htmlFor="rt-title" className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
              Task Name
            </label>
            <input
              id="rt-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="e.g., Evening Walk"
              className="w-full h-11 px-3.5 rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] text-[14px] border border-transparent focus:border-[#0A84FF] focus:outline-none transition-colors"
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5">
            <label htmlFor="rt-start" className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
              Start
            </label>
            <input
              id="rt-start"
              type="time"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full h-11 px-3 rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] text-[14px] tabular-nums border border-transparent focus:border-[#0A84FF] focus:outline-none transition-colors"
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5">
            <label htmlFor="rt-end" className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
              End
            </label>
            <input
              id="rt-end"
              type="time"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full h-11 px-3 rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] text-[14px] tabular-nums border border-transparent focus:border-[#0A84FF] focus:outline-none transition-colors"
            />
          </div>

          <div className="lg:col-span-2 space-y-1.5">
            <label htmlFor="rt-cat" className="text-[12px] font-medium text-[#6E6E73] dark:text-[#98989D]">
              Category
            </label>
            <select
              id="rt-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value as RoutineCategory)}
              className="w-full h-11 px-3 rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] text-[14px] border border-transparent focus:border-[#0A84FF] focus:outline-none transition-colors cursor-pointer"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex items-end">
            <button
              type="submit"
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 rounded-[12px] bg-[#0A84FF] text-white text-[14px] font-medium hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus size={16} strokeWidth={2.4} />
              <span>Add Block</span>
            </button>
          </div>
        </div>

        {formError && (
          <p className="text-[13px] text-[#FF453A]" role="alert">
            {formError}
          </p>
        )}
      </form>

      {/* Progress & Filter Toolbar */}
      <div className="space-y-4">
        <div className="h-1.5 w-full rounded-full bg-black/[0.06] dark:bg-white/[0.08] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#30D158] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="flex items-center gap-1 p-1 rounded-[12px] bg-black/[0.05] dark:bg-[#1C1C1E] w-fit max-w-full overflow-x-auto">
          {(['All', ...CATEGORIES] as const).map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`px-3.5 py-1.5 rounded-[9px] text-[13px] font-medium whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  active
                    ? 'bg-white dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-none'
                    : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* Routine List */}
      <div className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden">
        {filtered.length === 0 ? (
          <div className="px-6 py-14 text-center space-y-1">
            <p className="text-[15px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
              No blocks in {filter === 'All' ? 'your schedule' : filter}
            </p>
            <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
              Add a custom time block above to structure your day.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
            {filtered.map((block) => {
              const Icon = CATEGORY_ICONS[block.category];
              const colorKey = ROUTINE_CATEGORY_COLOR[block.category];

              return (
                <li
                  key={block.id}
                  className="group flex items-center gap-4 px-5 sm:px-6 py-4 hover:bg-black/[0.02] dark:hover:bg-white/[0.025] transition-colors"
                >
                  <IosCheckbox
                    checked={block.completed}
                    onChange={() => onToggleRoutine(block.id)}
                    color={colorKey}
                    label={`Toggle ${block.title}`}
                  />

                  <SquircleIcon icon={Icon} color={colorKey} size="sm" />

                  <div className="min-w-0 flex-1">
                    <p
                      className={`text-[15px] sm:text-[16px] font-medium truncate transition-colors ${
                        block.completed
                          ? 'line-through text-[#86868B] dark:text-[#636366]'
                          : 'text-[#1D1D1F] dark:text-[#F5F5F7]'
                      }`}
                    >
                      {block.title}
                    </p>
                    <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D] tabular-nums mt-0.5">
                      {formatTimeDisplay(block.startTime)} – {formatTimeDisplay(block.endTime)} · {block.category}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeleteRoutine(block.id)}
                    aria-label={`Delete ${block.title}`}
                    className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#8E8E93] hover:text-[#FF453A] hover:bg-[#FF453A]/10 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
