import { useRef, useState, type ChangeEvent } from 'react';
import {
  Download,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  Volume2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import type { AppState } from '@/src/types/app';
import { exportStateAsJson, validateImportedState } from '@/src/utils/storage';
import { playChime } from '@/src/utils/audio';

interface SettingsViewProps {
  state: AppState;
  onUpdateSettings: (patch: Partial<AppState['settings']>) => void;
  onImportState: (next: AppState) => void;
  onRestoreSampleData: () => void;
  onClearAllData: () => void;
}

export function SettingsView({
  state,
  onUpdateSettings,
  onImportState,
  onRestoreSampleData,
  onClearAllData,
}: SettingsViewProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showResetOptions, setShowResetOptions] = useState(false);

  function showNotice(type: 'success' | 'error', text: string) {
    setFeedback({ type, text });
    window.setTimeout(() => setFeedback(null), 4000);
  }

  function handleExport() {
    exportStateAsJson(state);
    showNotice('success', 'Backup JSON downloaded.');
  }

  function handleImportClick() {
    fileInputRef.current?.click();
  }

  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      const validated = validateImportedState(content);
      if (!validated) {
        showNotice('error', 'Invalid backup file. Please choose a Comeback 27 JSON export.');
        return;
      }
      onImportState(validated);
      showNotice('success', 'Backup imported successfully.');
    };
    reader.onerror = () => {
      showNotice('error', 'Could not read the selected file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="space-y-7 max-w-3xl">
      {/* Header */}
      <div>
        <p className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D]">
          Appearance, timer defaults & local backup
        </p>
        <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5 leading-tight">
          Settings
        </h1>
      </div>

      {/* Status Notice */}
      {feedback && (
        <div
          role="status"
          className={`flex items-center gap-2.5 rounded-[14px] px-4 py-3 text-[14px] font-medium border ${
            feedback.type === 'success'
              ? 'bg-[#30D158]/10 border-[#30D158]/25 text-[#1F8B3C] dark:text-[#30D158]'
              : 'bg-[#FF453A]/10 border-[#FF453A]/25 text-[#FF453A]'
          }`}
        >
          {feedback.type === 'success' ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Appearance */}
      <section className="space-y-2.5">
        <h2 className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] px-2">
          Appearance
        </h2>
        <div className="rounded-[20px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-[15px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
              Theme
            </p>
            <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
              Switch between Apple Dark Mode and Apple Light Mode
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1 p-1 rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E] shrink-0">
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'dark' })}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[9px] text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                state.settings.theme === 'dark'
                  ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-none'
                  : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <Moon size={14} />
              <span>Dark</span>
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ theme: 'light' })}
              className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[9px] text-[13px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                state.settings.theme === 'light'
                  ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-none'
                  : 'text-[#6E6E73] dark:text-[#98989D]'
              }`}
            >
              <Sun size={14} />
              <span>Light</span>
            </button>
          </div>
        </div>
      </section>

      {/* Trading Zone Preferences */}
      <section className="space-y-2.5">
        <h2 className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] px-2">
          Trading Zone
        </h2>
        <div className="rounded-[20px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          <div className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                Default Session Duration
              </p>
              <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                Pre-selected countdown duration (1 to 240 minutes)
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <div className="grid grid-cols-3 gap-1 p-1 rounded-[12px] bg-[#F2F2F7] dark:bg-[#2C2C2E]">
                {([30, 45, 60] as const).map((mins) => (
                  <button
                    key={mins}
                    type="button"
                    onClick={() => onUpdateSettings({ defaultTradingMinutes: mins })}
                    className={`px-3 py-1.5 rounded-[9px] text-[13px] font-medium tabular-nums transition-all cursor-pointer whitespace-nowrap ${
                      state.settings.defaultTradingMinutes === mins
                        ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-none'
                        : 'text-[#6E6E73] dark:text-[#98989D]'
                    }`}
                  >
                    {mins}m
                  </button>
                ))}
              </div>
              <input
                type="number"
                min={1}
                max={240}
                value={state.settings.defaultTradingMinutes}
                onChange={(e) => {
                  const val = Math.min(240, Math.max(1, Math.round(Number(e.target.value) || 1)));
                  onUpdateSettings({ defaultTradingMinutes: val });
                }}
                aria-label="Custom default trading minutes"
                className="w-16 h-9 px-2 text-center rounded-[10px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13px] font-semibold tabular-nums text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]"
              />
            </div>
          </div>

          <div className="p-4 sm:px-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-[15px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                Timer Sound Alerts
              </p>
              <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                Play a gentle chime at 5 minutes left and when time expires
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => playChime('complete')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[9px] text-[12px] font-medium bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] hover:opacity-80 cursor-pointer"
              >
                <Volume2 size={14} />
                <span>Test</span>
              </button>

              <button
                type="button"
                role="switch"
                aria-checked={state.settings.soundAlerts}
                aria-label="Toggle timer sound alerts"
                onClick={() => onUpdateSettings({ soundAlerts: !state.settings.soundAlerts })}
                className={`relative w-12 h-7 rounded-full transition-colors duration-200 cursor-pointer ${
                  state.settings.soundAlerts ? 'bg-[#30D158]' : 'bg-black/[0.15] dark:bg-white/[0.18]'
                }`}
              >
                <span
                  className={`block w-6 h-6 rounded-full bg-white shadow-sm transition-transform duration-200 translate-y-0.5 ${
                    state.settings.soundAlerts ? 'translate-x-[22px]' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Backup & Data */}
      <section className="space-y-2.5">
        <h2 className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] px-2">
          Data & Backup
        </h2>
        <div className="rounded-[20px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] divide-y divide-black/[0.06] dark:divide-white/[0.07]">
          <div className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                Export Data (JSON)
              </p>
              <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                Download a complete copy of your routines, habits, logs, and notes
              </p>
            </div>
            <button
              type="button"
              onClick={handleExport}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#0A84FF] text-white text-[13px] font-medium hover:opacity-90 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Download size={15} />
              <span>Export JSON</span>
            </button>
          </div>

          <div className="p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-[15px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                Import Data (JSON)
              </p>
              <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                Restore from a previously exported Comeback 27 backup file
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={handleImportClick}
              className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] text-[13px] font-medium hover:opacity-85 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <Upload size={15} />
              <span>Import JSON</span>
            </button>
          </div>

          <div className="p-4 sm:px-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[15px] font-medium text-[#FF453A]">
                  Reset All Data
                </p>
                <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                  Restore the sample entries or clear everything stored in this browser
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowResetOptions((prev) => !prev)}
                className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 rounded-[10px] bg-[#FF453A]/12 text-[#FF453A] text-[13px] font-medium hover:bg-[#FF453A]/20 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
              >
                <Trash2 size={15} />
                <span>{showResetOptions ? 'Cancel' : 'Reset Data'}</span>
              </button>
            </div>

            {showResetOptions && (
              <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.07] flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreSampleData();
                    setShowResetOptions(false);
                    showNotice('success', 'Sample entries restored.');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] text-[13px] font-medium hover:opacity-85 cursor-pointer"
                >
                  <RotateCcw size={14} />
                  <span>Restore Sample Data</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllData();
                    setShowResetOptions(false);
                    showNotice('success', 'All local data cleared.');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-[#FF453A] text-white text-[13px] font-medium hover:opacity-90 cursor-pointer"
                >
                  <Trash2 size={14} />
                  <span>Erase Everything</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Local Storage Summary */}
      <p className="text-[12px] text-[#86868B] dark:text-[#8E8E93] px-2 tabular-nums">
        Saved on this device: {state.routines.length} routine blocks · {state.habits.length} habits · {state.tradingLogs.length} trading sessions · {state.notes.length} notes
      </p>
    </div>
  );
}
