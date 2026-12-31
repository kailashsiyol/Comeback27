import { Moon, Sun } from 'lucide-react';
import { NAV_TABS } from '@/src/config/navigation';
import { APPLE_COLORS, type TabId } from '@/src/types/app';
import { getComebackCountdown } from '@/src/utils/dates';

interface SidebarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function Sidebar({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
}: SidebarProps) {
  const countdown = getComebackCountdown();

  return (
    <aside
      aria-label="Primary navigation"
      className="hidden lg:flex lg:flex-col lg:fixed lg:top-4 lg:bottom-4 lg:left-4 lg:w-[248px] z-30 rounded-[28px] bg-white/95 dark:bg-[#15171C]/95 backdrop-blur-2xl border border-black/[0.06] dark:border-white/[0.08] shadow-[0_8px_32px_rgba(0,0,0,0.06)] dark:shadow-[0_12px_40px_rgba(0,0,0,0.45)] px-3.5 py-5 select-none overflow-y-auto"
    >
      {/* Brand Mark */}
      <div className="flex items-center gap-3 px-2.5 mb-7 shrink-0">
        <div
          className="w-10 h-10 rounded-[14px] bg-[#141519] dark:bg-[#FFFFFF] text-white dark:text-[#0B0C10] flex items-center justify-center font-bold text-[15px] tracking-tight tabular-nums shrink-0"
          aria-hidden="true"
        >
          27
        </div>
        <div className="min-w-0">
          <span className="block text-[17px] font-bold tracking-tight text-[#141519] dark:text-[#F5F5F7] whitespace-nowrap leading-tight">
            Comeback 27
          </span>
          <span className="block text-[11px] font-medium text-[#86868B] dark:text-[#8E8E93] tabular-nums">
            {countdown.headlineNumber} {countdown.headlineUnit}
          </span>
        </div>
      </div>

      {/* Primary Nav */}
      <nav className="flex-1 flex flex-col gap-1.5">
        {NAV_TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const colorHex = APPLE_COLORS[tab.color].hex;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-[16px] text-left transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] cursor-pointer active:scale-[0.98] ${
                isActive
                  ? 'bg-[#141519] dark:bg-[#F5F5F7] text-white dark:text-[#0B0C10]'
                  : 'text-[#6E6E73] dark:text-[#98989D] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-[#141519] dark:hover:text-[#F5F5F7]'
              }`}
            >
              <span
                className={`w-7 h-7 rounded-[9px] flex items-center justify-center shrink-0 transition-colors duration-150 ${
                  isActive ? '' : 'bg-transparent'
                }`}
                style={isActive ? { backgroundColor: colorHex } : undefined}
              >
                <Icon
                  size={15}
                  strokeWidth={2.2}
                  className={
                    isActive
                      ? 'text-white'
                      : 'text-[#6E6E73] dark:text-[#98989D] group-hover:text-[#141519] dark:group-hover:text-[#F5F5F7]'
                  }
                />
              </span>
              <span className="text-[14px] font-medium whitespace-nowrap truncate">
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Fixed Horizon Card & Theme Toggle */}
      <div className="pt-4 mt-4 border-t border-black/[0.06] dark:border-white/[0.08] space-y-3 shrink-0">
        <div className="px-2.5 py-2.5 rounded-[16px] bg-[#F2F3F7] dark:bg-[#1E2028]">
          <div className="flex items-center justify-between text-[11px] font-medium text-[#6E6E73] dark:text-[#98989D] mb-1.5">
            <span>2027 Horizon</span>
            <span className="tabular-nums font-semibold text-[#141519] dark:text-[#F5F5F7]">
              {countdown.progressPercent}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-black/[0.08] dark:bg-white/[0.1] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0A84FF] transition-all duration-300"
              style={{ width: `${Math.min(100, Math.max(3, countdown.progressPercent))}%` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="w-full flex items-center justify-between px-3 py-2.5 rounded-[14px] text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] hover:bg-black/[0.04] dark:hover:bg-white/[0.06] hover:text-[#141519] dark:hover:text-[#F5F5F7] transition-colors cursor-pointer"
        >
          <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          <span className="w-7 h-7 rounded-full flex items-center justify-center bg-black/[0.05] dark:bg-white/[0.08]">
            {theme === 'dark' ? <Moon size={14} /> : <Sun size={14} />}
          </span>
        </button>
      </div>
    </aside>
  );
}
