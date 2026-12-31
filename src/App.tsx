import { useEffect, useState } from 'react';
import type {
  AppleColorKey,
  AppState,
  FocusAreaKey,
  NoteCategory,
  NoteItem,
  RoutineBlock,
  RuleStatus,
  TabId,
  TradingSessionLog,
} from '@/src/types/app';
import {
  createEmptyState,
  createId,
  createSeedState,
  loadAppState,
  saveAppState,
} from '@/src/utils/storage';
import { Sidebar } from '@/src/components/layout/Sidebar';
import { MobileTabBar, MobileTopBar } from '@/src/components/layout/MobileNav';
import { DashboardView } from '@/src/components/views/DashboardView';
import { RoutineView } from '@/src/components/views/RoutineView';
import { TradingView } from '@/src/components/views/TradingView';
import { HabitsView } from '@/src/components/views/HabitsView';
import { NotesView } from '@/src/components/views/NotesView';
import { SettingsView } from '@/src/components/views/SettingsView';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');

  // Persist every change automatically to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Keep <html> .dark class synchronized with theme setting
  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  function handleSelectTab(tab: TabId) {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }

  function handleToggleTheme() {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }));
  }

  function handleUpdateSettings(patch: Partial<AppState['settings']>) {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }

  // Focus Areas
  function handleUpdateFocusScore(key: FocusAreaKey, score: number) {
    setState((prev) => ({
      ...prev,
      focusAreas: prev.focusAreas.map((area) =>
        area.key === key ? { ...area, score: Math.max(0, Math.min(100, score)) } : area
      ),
    }));
  }

  // Daily Routine
  function handleAddRoutine(block: Omit<RoutineBlock, 'id' | 'completed'>) {
    const nextBlock: RoutineBlock = {
      ...block,
      id: createId('rt'),
      completed: false,
    };
    setState((prev) => ({
      ...prev,
      routines: [...prev.routines, nextBlock],
    }));
  }

  function handleToggleRoutine(id: string) {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) =>
        r.id === id ? { ...r, completed: !r.completed } : r
      ),
    }));
  }

  function handleDeleteRoutine(id: string) {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.filter((r) => r.id !== id),
    }));
  }

  function handleResetDayCompletion() {
    setState((prev) => ({
      ...prev,
      routines: prev.routines.map((r) => ({ ...r, completed: false })),
    }));
  }

  // Trading Zone (3-state Followed / Not Followed / Pending)
  function handleSetRuleStatus(id: string, status: RuleStatus) {
    setState((prev) => ({
      ...prev,
      tradingRules: prev.tradingRules.map((rule) =>
        rule.id === id ? { ...rule, status } : rule
      ),
    }));
  }

  function handleAddRule(label: string) {
    setState((prev) => ({
      ...prev,
      tradingRules: [
        ...prev.tradingRules,
        { id: createId('tr'), label, status: 'pending' },
      ],
    }));
  }

  function handleDeleteRule(id: string) {
    setState((prev) => ({
      ...prev,
      tradingRules: prev.tradingRules.filter((r) => r.id !== id),
    }));
  }

  function handleResetRules() {
    setState((prev) => ({
      ...prev,
      tradingRules: prev.tradingRules.map((r) => ({ ...r, status: 'pending' })),
    }));
  }

  function handleLogSession(log: Omit<TradingSessionLog, 'id' | 'completedAt'>) {
    const entry: TradingSessionLog = {
      ...log,
      id: createId('tl'),
      completedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      tradingLogs: [entry, ...prev.tradingLogs],
    }));
  }

  function handleDeleteLog(id: string) {
    setState((prev) => ({
      ...prev,
      tradingLogs: prev.tradingLogs.filter((l) => l.id !== id),
    }));
  }

  // Habits
  function handleAddHabit(name: string, color: AppleColorKey) {
    setState((prev) => ({
      ...prev,
      habits: [
        {
          id: createId('hb'),
          name,
          color,
          category: 'Custom',
          completedDates: {},
          createdAt: new Date().toISOString(),
        },
        ...prev.habits,
      ],
    }));
  }

  function handleToggleHabitDate(id: string, dateKey: string) {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.map((habit) => {
        if (habit.id !== id) return habit;
        const nextDates = { ...habit.completedDates };
        if (nextDates[dateKey]) {
          delete nextDates[dateKey];
        } else {
          nextDates[dateKey] = true;
        }
        return { ...habit, completedDates: nextDates };
      }),
    }));
  }

  function handleDeleteHabit(id: string) {
    setState((prev) => ({
      ...prev,
      habits: prev.habits.filter((h) => h.id !== id),
    }));
  }

  // Notes
  function handleCreateNote(category: NoteCategory = 'Journal'): string {
    const id = createId('nt');
    const newNote: NoteItem = {
      id,
      title: '',
      category,
      tags: [],
      body: '',
      updatedAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      notes: [newNote, ...prev.notes],
    }));
    return id;
  }

  function handleUpdateNote(
    id: string,
    patch: Partial<Pick<NoteItem, 'title' | 'category' | 'tags' | 'body'>>
  ) {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) =>
        n.id === id ? { ...n, ...patch, updatedAt: new Date().toISOString() } : n
      ),
    }));
  }

  function handleDeleteNote(id: string) {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== id),
    }));
  }

  // Backup / Reset
  function handleImportState(next: AppState) {
    setState(next);
  }

  function handleRestoreSampleData() {
    setState((prev) => ({
      ...createSeedState(),
      settings: {
        ...createSeedState().settings,
        theme: prev.settings.theme,
      },
    }));
  }

  function handleClearAllData() {
    setState((prev) => createEmptyState(prev.settings.theme));
  }

  return (
    <div className="min-h-screen bg-[#ECEEF2] dark:bg-[#0B0C10] text-[#141519] dark:text-[#F5F5F7] transition-colors duration-200">
      {/* Fixed Floating Left Sidebar (stays 100% locked while scrolling) */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        theme={state.settings.theme}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Content Area offset by fixed sidebar width on desktop */}
      <div className="min-h-screen flex flex-col lg:pl-[276px]">
        <MobileTopBar
          activeTab={activeTab}
          theme={state.settings.theme}
          onToggleTheme={handleToggleTheme}
        />

        <main className="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 pt-6 lg:pt-8 pb-24 lg:pb-12">
          {activeTab === 'dashboard' && (
            <DashboardView
              focusAreas={state.focusAreas}
              routines={state.routines}
              habits={state.habits}
              tradingLogs={state.tradingLogs}
              onUpdateFocusScore={handleUpdateFocusScore}
              onToggleRoutine={handleToggleRoutine}
              onNavigate={handleSelectTab}
            />
          )}

          {activeTab === 'routine' && (
            <RoutineView
              routines={state.routines}
              onAddRoutine={handleAddRoutine}
              onToggleRoutine={handleToggleRoutine}
              onDeleteRoutine={handleDeleteRoutine}
              onResetDayCompletion={handleResetDayCompletion}
            />
          )}

          {activeTab === 'trading' && (
            <TradingView
              rules={state.tradingRules}
              logs={state.tradingLogs}
              defaultMinutes={state.settings.defaultTradingMinutes}
              soundAlerts={state.settings.soundAlerts}
              onToggleSound={() =>
                handleUpdateSettings({ soundAlerts: !state.settings.soundAlerts })
              }
              onSetRuleStatus={handleSetRuleStatus}
              onAddRule={handleAddRule}
              onDeleteRule={handleDeleteRule}
              onResetRules={handleResetRules}
              onLogSession={handleLogSession}
              onDeleteLog={handleDeleteLog}
            />
          )}

          {activeTab === 'habits' && (
            <HabitsView
              habits={state.habits}
              onAddHabit={handleAddHabit}
              onToggleHabitDate={handleToggleHabitDate}
              onDeleteHabit={handleDeleteHabit}
            />
          )}

          {activeTab === 'notes' && (
            <NotesView
              notes={state.notes}
              onCreateNote={handleCreateNote}
              onUpdateNote={handleUpdateNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'settings' && (
            <SettingsView
              state={state}
              onUpdateSettings={handleUpdateSettings}
              onImportState={handleImportState}
              onRestoreSampleData={handleRestoreSampleData}
              onClearAllData={handleClearAllData}
            />
          )}
        </main>
      </div>

      {/* Mobile iOS Bottom Tab Bar */}
      <MobileTabBar activeTab={activeTab} onSelectTab={handleSelectTab} />
    </div>
  );
}
