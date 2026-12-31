import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertTriangle,
  Bell,
  BellOff,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { RuleStatus, TradingRule, TradingSessionLog } from '@/src/types/app';
import { formatDuration, formatShortDate, toDateKey } from '@/src/utils/dates';
import { playChime } from '@/src/utils/audio';

const PRESETS = [15, 30, 45, 60] as const;

interface TradingViewProps {
  rules: TradingRule[];
  logs: TradingSessionLog[];
  defaultMinutes: number;
  soundAlerts: boolean;
  onToggleSound: () => void;
  onSetRuleStatus: (id: string, status: RuleStatus) => void;
  onAddRule: (label: string) => void;
  onDeleteRule: (id: string) => void;
  onResetRules: () => void;
  onLogSession: (log: Omit<TradingSessionLog, 'id' | 'completedAt'>) => void;
  onDeleteLog: (id: string) => void;
}

export function TradingView({
  rules,
  logs,
  defaultMinutes,
  soundAlerts,
  onToggleSound,
  onSetRuleStatus,
  onAddRule,
  onDeleteRule,
  onResetRules,
  onLogSession,
  onDeleteLog,
}: TradingViewProps) {
  const initialMins = Math.min(240, Math.max(1, Math.round(defaultMinutes || 60)));
  const [targetMinutes, setTargetMinutes] = useState<number>(initialMins);
  const [customInput, setCustomInput] = useState<string>(String(initialMins));
  const [showCustomBox, setShowCustomBox] = useState<boolean>(
    !PRESETS.includes(initialMins as (typeof PRESETS)[number])
  );
  const [secondsLeft, setSecondsLeft] = useState<number>(initialMins * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [alertState, setAlertState] = useState<'none' | 'five-min' | 'complete'>('none');
  const [sessionNote, setSessionNote] = useState('');
  const [newRule, setNewRule] = useState('');
  const [logMessage, setLogMessage] = useState<string | null>(null);
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const endTimestampRef = useRef<number | null>(null);
  const warnedFiveMinRef = useRef<boolean>(false);
  const soundAlertsRef = useRef<boolean>(soundAlerts);
  soundAlertsRef.current = soundAlerts;

  const totalSeconds = Math.max(60, targetMinutes * 60);
  const elapsedSeconds = Math.max(0, totalSeconds - secondsLeft);
  const progressRatio = totalSeconds > 0 ? elapsedSeconds / totalSeconds : 0;

  useEffect(() => {
    if (!isRunning) {
      endTimestampRef.current = null;
      return;
    }

    if (endTimestampRef.current === null) {
      endTimestampRef.current = Date.now() + secondsLeft * 1000;
    }

    const interval = window.setInterval(() => {
      if (endTimestampRef.current === null) return;
      const remaining = Math.max(0, Math.ceil((endTimestampRef.current - Date.now()) / 1000));
      setSecondsLeft(remaining);

      if (targetMinutes >= 10 && remaining <= 300 && remaining > 0 && !warnedFiveMinRef.current) {
        warnedFiveMinRef.current = true;
        setAlertState('five-min');
        if (soundAlertsRef.current) playChime('warning');
      }

      if (remaining <= 0) {
        window.clearInterval(interval);
        endTimestampRef.current = null;
        setIsRunning(false);
        setAlertState('complete');
        if (soundAlertsRef.current) playChime('complete');
      }
    }, 250);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRunning, targetMinutes]);

  function applyDuration(mins: number) {
    const safe = Math.min(240, Math.max(1, Math.round(mins)));
    setIsRunning(false);
    endTimestampRef.current = null;
    warnedFiveMinRef.current = false;
    setTargetMinutes(safe);
    setCustomInput(String(safe));
    setSecondsLeft(safe * 60);
    setAlertState('none');
  }

  function handleCustomApply(e: FormEvent) {
    e.preventDefault();
    const parsed = Number(customInput);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    applyDuration(parsed);
  }

  function handleToggleRun() {
    if (secondsLeft <= 0) {
      setSecondsLeft(targetMinutes * 60);
      warnedFiveMinRef.current = false;
      setAlertState('none');
      endTimestampRef.current = Date.now() + targetMinutes * 60 * 1000;
      setIsRunning(true);
      return;
    }
    setIsRunning((prev) => {
      const next = !prev;
      if (next) {
        endTimestampRef.current = Date.now() + secondsLeft * 1000;
      } else {
        endTimestampRef.current = null;
      }
      return next;
    });
  }

  function handleReset() {
    setIsRunning(false);
    endTimestampRef.current = null;
    warnedFiveMinRef.current = false;
    setSecondsLeft(targetMinutes * 60);
    setAlertState('none');
  }

  const followedCount = rules.filter((r) => r.status === 'followed').length;
  const missedCount = rules.filter((r) => r.status === 'missed').length;
  const pendingCount = rules.length - followedCount - missedCount;

  function handleLogSession() {
    const minsLogged = Math.max(1, Math.round(elapsedSeconds / 60) || targetMinutes);
    onLogSession({
      date: toDateKey(),
      durationMinutes: minsLogged,
      capMinutes: targetMinutes,
      rulesFollowed: followedCount,
      rulesMissed: missedCount,
      totalRules: rules.length,
      ruleResults: rules.map((r) => ({ label: r.label, status: r.status })),
      note: sessionNote.trim() || 'Logged trading session.',
    });
    setSessionNote('');
    setLogMessage(
      `Saved ${minsLogged}m session · ${followedCount} followed, ${missedCount} missed.`
    );
    window.setTimeout(() => setLogMessage(null), 4000);
  }

  function handleAddRuleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = newRule.trim();
    if (!trimmed) return;
    onAddRule(trimmed);
    setNewRule('');
  }

  const ringRadius = 112;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringColor = alertState === 'complete' ? '#FF453A' : '#FF9F0A';
  const followedPct = rules.length > 0 ? Math.round((followedCount / rules.length) * 100) : 0;
  const missedPct = rules.length > 0 ? Math.round((missedCount / rules.length) * 100) : 0;

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-[#FF9F0A]">
            Custom session timer & rule accountability
          </p>
          <h1 className="text-[30px] sm:text-[36px] font-bold tracking-tight text-[#141519] dark:text-[#F5F5F7] mt-0.5 leading-tight">
            Trading Zone
          </h1>
        </div>
        <button
          type="button"
          onClick={onToggleSound}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium bg-white dark:bg-[#181A22] border border-black/[0.08] dark:border-white/[0.1] text-[#141519] dark:text-[#F5F5F7] hover:bg-black/[0.02] dark:hover:bg-[#252834] transition-colors cursor-pointer whitespace-nowrap"
        >
          {soundAlerts ? <Bell size={15} className="text-[#FF9F0A]" /> : <BellOff size={15} className="text-[#8E8E93]" />}
          <span>{soundAlerts ? 'Sound alerts on' : 'Sound muted'}</span>
        </button>
      </div>

      {/* Visual Alert Banner */}
      {alertState !== 'none' && (
        <div
          role="alert"
          className={`flex items-center justify-between gap-3 rounded-[18px] px-5 py-3.5 border ${
            alertState === 'complete'
              ? 'bg-[#FF453A]/10 border-[#FF453A]/30 text-[#FF453A]'
              : 'bg-[#FF9F0A]/12 border-[#FF9F0A]/30 text-[#B26A00] dark:text-[#FF9F0A]'
          }`}
        >
          <div className="flex items-center gap-2.5 text-[14px] font-medium">
            {alertState === 'complete' ? <AlertTriangle size={18} /> : <Bell size={18} />}
            <span>
              {alertState === 'complete'
                ? 'Timer completed. Close charts and mark each rule before logging.'
                : '5 minutes remaining. Wrap up active analysis.'}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAlertState('none')}
            className="text-[13px] font-semibold underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Split: Custom Timer & Rule Accountability */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        {/* Discipline Timer Card */}
        <section className="xl:col-span-5 rounded-[28px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] p-6 sm:p-7 flex flex-col items-center justify-between gap-6">
          {/* Presets + Custom Toggle */}
          <div className="w-full space-y-3">
            <div className="flex items-center justify-center gap-1 p-1 rounded-[14px] bg-[#F2F3F7] dark:bg-[#252834]">
              {PRESETS.map((mins) => {
                const active = !showCustomBox && targetMinutes === mins;
                return (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => {
                      setShowCustomBox(false);
                      applyDuration(mins);
                    }}
                    className={`flex-1 py-1.5 rounded-[10px] text-[13px] font-semibold transition-all cursor-pointer tabular-nums whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-[#141519] text-[#141519] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-none'
                        : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#141519] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    {mins}m
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setShowCustomBox(true)}
                className={`flex-1 py-1.5 rounded-[10px] text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  showCustomBox
                    ? 'bg-white dark:bg-[#141519] text-[#141519] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-none'
                    : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#141519] dark:hover:text-[#F5F5F7]'
                }`}
              >
                Custom
              </button>
            </div>

            {showCustomBox && (
              <form
                onSubmit={handleCustomApply}
                className="flex items-center justify-center gap-2 bg-[#F2F3F7] dark:bg-[#252834] rounded-[14px] p-2"
              >
                <button
                  type="button"
                  aria-label="Decrease duration by 5 minutes"
                  onClick={() => applyDuration(targetMinutes - 5)}
                  className="w-9 h-9 rounded-[10px] bg-white dark:bg-[#181A22] flex items-center justify-center text-[#141519] dark:text-[#F5F5F7] hover:opacity-80 cursor-pointer shrink-0"
                >
                  <Minus size={15} />
                </button>
                <input
                  type="number"
                  min={1}
                  max={240}
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  aria-label="Custom minutes"
                  className="w-20 h-9 px-2 text-center rounded-[10px] bg-white dark:bg-[#181A22] text-[15px] font-bold tabular-nums text-[#141519] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#FF9F0A]"
                />
                <span className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D]">min</span>
                <button
                  type="button"
                  aria-label="Increase duration by 5 minutes"
                  onClick={() => applyDuration(targetMinutes + 5)}
                  className="w-9 h-9 rounded-[10px] bg-white dark:bg-[#181A22] flex items-center justify-center text-[#141519] dark:text-[#F5F5F7] hover:opacity-80 cursor-pointer shrink-0"
                >
                  <Plus size={15} />
                </button>
                <button
                  type="submit"
                  className="h-9 px-3.5 rounded-[10px] bg-[#141519] dark:bg-[#F5F5F7] text-white dark:text-[#0B0C10] text-[13px] font-semibold hover:opacity-90 cursor-pointer shrink-0"
                >
                  Set
                </button>
              </form>
            )}
          </div>

          {/* Circular Progress Ring Timer */}
          <div className="relative w-[256px] h-[256px] flex items-center justify-center">
            <svg viewBox="0 0 264 264" className="w-full h-full -rotate-90" aria-hidden="true">
              <circle
                cx="132"
                cy="132"
                r={ringRadius}
                fill="none"
                stroke="currentColor"
                strokeWidth={14}
                className="text-black/[0.06] dark:text-white/[0.08]"
              />
              <circle
                cx="132"
                cy="132"
                r={ringRadius}
                fill="none"
                stroke={ringColor}
                strokeWidth={14}
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                strokeDashoffset={ringCircumference * progressRatio}
                className="transition-all duration-300 ease-linear"
              />
            </svg>

            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span
                className={`text-[50px] font-bold tracking-tight tabular-nums leading-none ${
                  alertState === 'complete'
                    ? 'text-[#FF453A]'
                    : 'text-[#141519] dark:text-[#F5F5F7]'
                }`}
              >
                {formatDuration(secondsLeft)}
              </span>
              <span className="text-[13px] text-[#6E6E73] dark:text-[#98989D] mt-2 tabular-nums">
                {alertState === 'complete'
                  ? 'Time expired'
                  : isRunning
                  ? 'Session running'
                  : `${targetMinutes} min custom timer`}
              </span>
            </div>
          </div>

          {/* Controls + Session Log */}
          <div className="w-full space-y-4">
            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset timer"
                className="w-12 h-12 rounded-full flex items-center justify-center bg-[#F2F3F7] dark:bg-[#252834] text-[#141519] dark:text-[#F5F5F7] hover:opacity-85 active:scale-95 transition-all cursor-pointer shrink-0"
              >
                <RotateCcw size={18} />
              </button>
              <button
                type="button"
                onClick={handleToggleRun}
                className="flex-1 h-12 rounded-full inline-flex items-center justify-center gap-2 bg-[#FF9F0A] text-[#000000] font-semibold text-[15px] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer"
              >
                {isRunning ? <Pause size={18} strokeWidth={2.5} /> : <Play size={18} strokeWidth={2.5} />}
                <span>{isRunning ? 'Pause' : secondsLeft <= 0 ? 'Restart' : 'Start Session'}</span>
              </button>
            </div>

            <div className="pt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-2.5">
              <input
                type="text"
                value={sessionNote}
                onChange={(e) => setSessionNote(e.target.value)}
                placeholder="Session note (setup, mistakes, mindset)..."
                className="w-full h-10 px-3.5 rounded-[12px] bg-[#F2F3F7] dark:bg-[#252834] text-[13px] text-[#141519] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] border border-transparent focus:border-[#FF9F0A] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleLogSession}
                className="w-full h-10 rounded-[12px] text-[13px] font-semibold bg-[#141519] dark:bg-[#F5F5F7] text-white dark:text-[#0B0C10] hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <CheckCircle2 size={15} />
                <span>Log Session & Rule Status</span>
              </button>
              {logMessage && (
                <p className="text-[12px] text-[#30D158] text-center font-medium tabular-nums">
                  {logMessage}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Rule Accountability Panel: Followed vs Not Followed */}
        <section className="xl:col-span-7 rounded-[28px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-black/[0.06] dark:border-white/[0.08] space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <ShieldCheck size={20} className="text-[#30D158]" />
                <div>
                  <h2 className="text-[18px] font-semibold text-[#141519] dark:text-[#F5F5F7]">
                    Rule Accountability
                  </h2>
                  <p className="text-[12px] text-[#6E6E73] dark:text-[#98989D] tabular-nums">
                    {followedCount} followed · {missedCount} not followed · {pendingCount} pending
                  </p>
                </div>
              </div>
              {rules.some((r) => r.status !== 'pending') && (
                <button
                  type="button"
                  onClick={onResetRules}
                  className="text-[13px] font-semibold text-[#0A84FF] hover:opacity-80 cursor-pointer whitespace-nowrap"
                >
                  Reset all
                </button>
              )}
            </div>

            {/* Dual adherence progress bar */}
            <div className="h-2 w-full rounded-full bg-[#F2F3F7] dark:bg-[#252834] overflow-hidden flex">
              <div
                className="h-full bg-[#30D158] transition-all duration-300"
                style={{ width: `${followedPct}%` }}
              />
              <div
                className="h-full bg-[#FF453A] transition-all duration-300"
                style={{ width: `${missedPct}%` }}
              />
            </div>
          </div>

          <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.07] flex-1">
            {rules.map((rule) => {
              const isFollowed = rule.status === 'followed';
              const isMissed = rule.status === 'missed';

              return (
                <li
                  key={rule.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 hover:bg-black/[0.015] dark:hover:bg-white/[0.02] transition-colors"
                >
                  <span
                    className={`text-[15px] font-medium flex-1 ${
                      isFollowed
                        ? 'text-[#141519] dark:text-[#F5F5F7]'
                        : isMissed
                        ? 'text-[#FF453A]'
                        : 'text-[#141519] dark:text-[#F5F5F7]'
                    }`}
                  >
                    {rule.label}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSetRuleStatus(rule.id, isFollowed ? 'pending' : 'followed')}
                      className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[12px] font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                        isFollowed
                          ? 'bg-[#30D158] text-[#000000]'
                          : 'bg-[#F2F3F7] dark:bg-[#252834] text-[#6E6E73] dark:text-[#98989D] hover:text-[#1F8B3C] dark:hover:text-[#30D158]'
                      }`}
                      aria-pressed={isFollowed}
                    >
                      <Check size={14} strokeWidth={2.6} />
                      <span>Followed</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onSetRuleStatus(rule.id, isMissed ? 'pending' : 'missed')}
                      className={`inline-flex items-center gap-1.5 h-9 px-3.5 rounded-full text-[12px] font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                        isMissed
                          ? 'bg-[#FF453A] text-white'
                          : 'bg-[#F2F3F7] dark:bg-[#252834] text-[#6E6E73] dark:text-[#98989D] hover:text-[#FF453A]'
                      }`}
                      aria-pressed={isMissed}
                    >
                      <X size={14} strokeWidth={2.6} />
                      <span>Not Followed</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onDeleteRule(rule.id)}
                      aria-label={`Remove rule ${rule.label}`}
                      className="w-9 h-9 flex items-center justify-center rounded-full text-[#8E8E93] hover:text-[#FF453A] hover:bg-[#FF453A]/10 transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>

          {/* Add Custom Rule */}
          <form
            onSubmit={handleAddRuleSubmit}
            className="flex items-center gap-2 px-5 py-4 border-t border-black/[0.06] dark:border-white/[0.08]"
          >
            <input
              type="text"
              value={newRule}
              onChange={(e) => setNewRule(e.target.value)}
              placeholder="Add custom trading rule..."
              className="flex-1 h-10 px-3.5 rounded-[12px] bg-[#F2F3F7] dark:bg-[#252834] text-[14px] text-[#141519] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] border border-transparent focus:border-[#0A84FF] focus:outline-none"
            />
            <button
              type="submit"
              className="h-10 px-4 rounded-[12px] bg-[#0A84FF] text-white text-[13px] font-semibold inline-flex items-center gap-1 hover:opacity-90 active:scale-95 transition-all cursor-pointer shrink-0"
            >
              <Plus size={15} />
              <span>Add</span>
            </button>
          </form>
        </section>
      </div>

      {/* Session History with Expandable Rule Breakdown */}
      <section className="rounded-[28px] bg-white dark:bg-[#181A22] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-black/[0.06] dark:border-white/[0.08]">
          <h2 className="text-[17px] font-semibold text-[#141519] dark:text-[#F5F5F7]">
            Session History
          </h2>
          <span className="text-[13px] text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {logs.length} {logs.length === 1 ? 'session' : 'sessions'}
          </span>
        </div>

        {logs.length === 0 ? (
          <div className="px-6 py-10 text-center text-[14px] text-[#6E6E73] dark:text-[#98989D]">
            No trading sessions logged yet.
          </div>
        ) : (
          <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
            {logs.map((log) => {
              const isExpanded = expandedLogId === log.id;
              const hasBreakdown = Array.isArray(log.ruleResults) && log.ruleResults.length > 0;
              const missed = log.rulesMissed ?? Math.max(0, log.totalRules - log.rulesFollowed);

              return (
                <li key={log.id} className="px-6 py-4">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div className="flex items-center gap-4 min-w-0 flex-1">
                      <div className="shrink-0">
                        <p className="text-[14px] font-semibold text-[#141519] dark:text-[#F5F5F7] tabular-nums">
                          {formatShortDate(log.completedAt)}
                        </p>
                        <p className="text-[12px] text-[#86868B] dark:text-[#8E8E93] tabular-nums">
                          {log.durationMinutes}m / {log.capMinutes}m
                        </p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-[14px] text-[#141519] dark:text-[#F5F5F7] truncate">
                          {log.note}
                        </p>
                        <p className="text-[12px] tabular-nums mt-0.5 text-[#6E6E73] dark:text-[#98989D]">
                          <span className="text-[#1F8B3C] dark:text-[#30D158] font-medium">
                            {log.rulesFollowed} followed
                          </span>
                          {' · '}
                          <span className={missed > 0 ? 'text-[#FF453A] font-medium' : ''}>
                            {missed} missed
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      {hasBreakdown && (
                        <button
                          type="button"
                          onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-medium bg-[#F2F3F7] dark:bg-[#252834] text-[#141519] dark:text-[#F5F5F7] hover:opacity-80 cursor-pointer"
                        >
                          <span>Rules</span>
                          {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteLog(log.id)}
                        aria-label="Delete session log"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#8E8E93] hover:text-[#FF453A] hover:bg-[#FF453A]/10 transition-colors cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && hasBreakdown && (
                    <div className="mt-3 pt-3 border-t border-black/[0.06] dark:border-white/[0.07] grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {log.ruleResults!.map((res, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] bg-[#F2F3F7] dark:bg-[#252834] text-[13px]"
                        >
                          <span className="text-[#141519] dark:text-[#F5F5F7] truncate">
                            {res.label}
                          </span>
                          <span
                            className={`text-[12px] font-semibold shrink-0 ${
                              res.status === 'followed'
                                ? 'text-[#1F8B3C] dark:text-[#30D158]'
                                : res.status === 'missed'
                                ? 'text-[#FF453A]'
                                : 'text-[#8E8E93]'
                            }`}
                          >
                            {res.status === 'followed'
                              ? 'Followed'
                              : res.status === 'missed'
                              ? 'Missed'
                              : 'Pending'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
