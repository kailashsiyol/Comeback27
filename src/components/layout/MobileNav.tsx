import { Moon, Sun } from 'lucide-react';
import { NAV_TABS } from '@/src/config/navigation';
import { APPLE_COLORS, type TabId } from '@/src/types/app';

interface MobileNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
}

export function MobileTopBar({
  activeTab,
  theme,
  onToggleTheme,
}: Pick<MobileNavProps, 'activeTab' | 'theme' | 'onToggleTheme'>) {
  const current = NAV_TABS.find((t) => t.id === activeTab) || NAV_TABS[0];

  return (
    <header className="lg:hidden sticky top-0 z-30 h-[52px] pt-safe px-4 flex items-center justify-between bg-[#ECEEF2]/85 dark:bg-[#0B0C10]/85 backdrop-blur-xl border-b border-black/[0.06] dark:border-white/[0.08]">
      <span className="text-[16px] font-semibold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] whitespace-nowrap truncate">
        {activeTab === 'dashboard' ? 'Comeback 27' : current.label}
      </span>
      <button
        type="button"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className="w-9 h-9 rounded-full flex items-center justify-center text-[#6E6E73] dark:text-[#98989D] hover:bg-black/[0.05] dark:hover:bg-white/[0.08] active:scale-95 transition-all cursor-pointer"
      >
        {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
      </button>
    </header>
  );
}

export function MobileTabBar({
  activeTab,
  onSelectTab,
}: Pick<MobileNavProps, 'activeTab' | 'onSelectTab'>) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/92 dark:bg-[#15171C]/92 backdrop-blur-xl border-t border-black/[0.08] dark:border-white/[0.09] pb-safe"
    >
      <div className="grid grid-cols-6 items-center h-[58px] px-1">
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
              className="flex flex-col items-center justify-center min-h-[44px] py-1 gap-0.5 active:scale-95 transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0A84FF] rounded-xl cursor-pointer"
            >
              <Icon
                size={20}
                strokeWidth={isActive ? 2.3 : 1.8}
                style={isActive ? { color: colorHex } : undefined}
                className={isActive ? '' : 'text-[#8E8E93]'}
              />
              <span
                className={`text-[10px] font-medium leading-none tracking-tight whitespace-nowrap ${
                  isActive ? '' : 'text-[#8E8E93]'
                }`}
                style={isActive ? { color: colorHex } : undefined}
              >
                {tab.mobileLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
