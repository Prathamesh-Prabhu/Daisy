import React from 'react';
import {
  CalendarDays,
  CheckSquare,
  LayoutTemplate,
  Palette,
  Sun,
  Moon,
  Sparkles,
} from 'lucide-react';
import { ThemeTokens } from '../../theme';
import { DaisyLogo } from '../Common/DaisyLogo';

export type MainNavTab = 'today' | 'tasks' | 'calendar' | 'templates' | 'settings';

interface SidebarProps {
  activeTab: MainNavTab;
  onSelectTab: (tab: MainNavTab) => void;
  onOpenCommandPalette: () => void;
  onToggleTheme: () => void;
  activeTheme: ThemeTokens;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onSelectTab,
  onOpenCommandPalette,
  onToggleTheme,
  activeTheme,
}) => {
  const navItems: Array<{
    id: MainNavTab;
    label: string;
    icon: React.ReactNode;
    badge?: string;
  }> = [
      {
        id: 'today',
        label: 'Daily Plan',
        icon: <CalendarDays className="w-5 h-5" />,
      },
      {
        id: 'tasks',
        label: 'Tasks',
        icon: <CheckSquare className="w-5 h-5" />,
      },
      {
        id: 'calendar',
        label: 'Calendar',
        icon: <CalendarDays className="w-5 h-5" />,
      },
      {
        id: 'templates',
        label: 'Templates',
        icon: <LayoutTemplate className="w-5 h-5" />,
      },
      {
        id: 'settings',
        label: 'Settings',
        icon: <Palette className="w-5 h-5" />,
      },
    ];

  return (
    <aside
      className="h-full w-56 sm:w-60 md:w-64 lg:w-72 flex flex-col p-3.5 sm:p-4 md:p-5 border-r-2 shrink-0 select-none z-30 justify-between transition-colors"
      style={{
        backgroundColor: activeTheme.surface,
        borderColor: activeTheme.border,
        boxShadow: activeTheme.isDark
          ? '4px 0px 0px 0px rgba(255, 255, 255, 1)'
          : '4px 0px 0px 0px rgba(0, 0, 0, 1)',
        color: activeTheme.textPrimary,
      }}
    >
      {/* 1. Brand Header */}
      <div>
        <div
          className="flex items-center gap-3.5 pb-5 mb-6 border-b-2"
          style={{ borderColor: activeTheme.border }}
        >
          <div
            className="w-12 h-12 rounded-full border-2 flex items-center justify-center overflow-hidden shrink-0"
            style={{
              backgroundColor: activeTheme.secondaryContainer,
              borderColor: activeTheme.border,
            }}
          >
            <DaisyLogo size={28} />
          </div>
          <div className="flex flex-col min-w-0">
            <h1
              className="font-headline font-extrabold text-xl tracking-tight leading-none truncate"
              style={{ color: activeTheme.primary }}
            >
              Daisy
            </h1>
            <span
              className="font-body text-xs font-semibold mt-1 truncate"
              style={{ color: activeTheme.textSecondary }}
            >
              Productivity Workspace
            </span>
          </div>
        </div>

        {/* 2. Navigation Menu */}
        <nav className="flex flex-col gap-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center justify-between p-3 rounded-xl border-2 font-bold text-sm transition-all cursor-pointer ${isActive
                    ? 'translate-x-1'
                    : 'border-transparent hover:translate-x-1'
                  }`}
                style={{
                  backgroundColor: isActive
                    ? activeTheme.primaryContainer
                    : 'transparent',
                  color: isActive
                    ? activeTheme.onPrimaryContainer
                    : activeTheme.textPrimary,
                  borderColor: isActive ? activeTheme.border : 'transparent',
                  boxShadow: isActive
                    ? activeTheme.isDark
                      ? '2px 2px 0px 0px #ffffff'
                      : '2px 2px 0px 0px #000000'
                    : 'none',
                }}
              >
                <div className="flex items-center gap-3">
                  <div className="shrink-0">{item.icon}</div>
                  <span className="font-headline text-sm">{item.label}</span>
                </div>
                {isActive && (
                  <div
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: activeTheme.onPrimaryContainer }}
                  />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* 3. Bottom Utility Area */}
      <div className="flex flex-col gap-2 pt-4 border-t-2" style={{ borderColor: activeTheme.border }}>
        {/* Show Widget Action Button */}
        <button
          onClick={() => window.daisyAPI?.showWidget?.()}
          className="flex items-center justify-between p-3 rounded-xl border-2 font-bold text-xs hover:translate-x-1 transition-all cursor-pointer"
          style={{
            backgroundColor: activeTheme.primaryContainer,
            borderColor: activeTheme.border,
            color: activeTheme.onPrimaryContainer,
            boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
          }}
          title="Show or restore the desktop widget"
        >
          <div className="flex items-center gap-2">
            <DaisyLogo size={16} />
            <span className="font-bold">Show Widget</span>
          </div>
          <span className="text-[10px] font-bold">🌼</span>
        </button>

        {/* Quick Command Launcher Button */}
        <button
          onClick={onOpenCommandPalette}
          className="flex items-center justify-between p-3 rounded-xl border-2 font-bold text-xs hover:translate-x-1 transition-all cursor-pointer"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
            color: activeTheme.textPrimary,
            boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
          }}
          title="Open Command Launcher"
        >
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="font-bold">Quick Command</span>
          </div>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/20">
            Ctrl + Space
          </span>
        </button>

        {/* Theme Mode Toggle Button (Light -> Dark -> Metallic Glass) */}
        <button
          onClick={onToggleTheme}
          className="flex items-center justify-between p-3 rounded-xl border-2 font-bold text-xs hover:translate-x-1 transition-all cursor-pointer"
          style={{
            backgroundColor: activeTheme.surfaceContainer,
            borderColor: activeTheme.border,
            color: activeTheme.textSecondary,
          }}
          title="Cycle Theme: Light -> Dark -> Metallic Glass"
        >
          <div className="flex items-center gap-2">
            {activeTheme.id === 'light' ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : activeTheme.id === 'metallic' ? (
              <Sparkles className="w-4 h-4 text-amber-400" />
            ) : (
              <Moon className="w-4 h-4 text-purple-300" />
            )}
            <span>{activeTheme.name}</span>
          </div>
          <span className="text-[10px] uppercase tracking-wider font-bold">
            {activeTheme.emoji}
          </span>
        </button>
      </div>
    </aside>
  );
};
