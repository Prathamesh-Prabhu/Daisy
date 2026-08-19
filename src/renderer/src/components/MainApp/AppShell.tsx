import React from 'react';
import { Sidebar, MainNavTab } from './Sidebar';
import { ThemeTokens } from '../../theme';
import { Minus, Square, X, Sparkles } from 'lucide-react';

interface AppShellProps {
  activeTab: MainNavTab;
  onSelectTab: (tab: MainNavTab) => void;
  onOpenCommandPalette: () => void;
  onToggleTheme: () => void;
  activeTheme: ThemeTokens;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  onOpenCommandPalette,
  onToggleTheme,
  activeTheme,
  children,
}) => {
  return (
    <div
      className="h-screen w-screen flex overflow-hidden select-none font-sans"
      style={{
        backgroundColor: activeTheme.bg,
        color: activeTheme.textPrimary,
      }}
    >
      {/* 1. Persistent Left Navigation Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={onSelectTab}
        onOpenCommandPalette={onOpenCommandPalette}
        onToggleTheme={onToggleTheme}
        activeTheme={activeTheme}
      />

      {/* 2. Main Content Canvas Area */}
      <div className="flex-1 flex flex-col h-full min-w-0 overflow-hidden relative">
        {/* Top Frameless Drag Bar & Window Controls */}
        <header
          className="h-12 shrink-0 flex items-center justify-between px-6 border-b-2 z-20 cursor-grab active:cursor-grabbing"
          style={{
            backgroundColor: activeTheme.surface,
            borderColor: activeTheme.border,
            WebkitAppRegion: 'drag',
          } as React.CSSProperties}
        >
          {/* Left Title / Location indicator */}
          <div
            className="flex items-center gap-2"
            style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          >
            <span
              className="text-[11px] font-extrabold uppercase tracking-widest px-2 py-0.5 rounded border"
              style={{
                backgroundColor: activeTheme.secondaryContainer,
                color: activeTheme.onSecondaryContainer,
                borderColor: activeTheme.border,
              }}
            >
              {activeTab.toUpperCase()}
            </span>
          </div>

          {/* Window Control Buttons */}
          <div
            className="flex items-center gap-1.5"
            style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          >
            <button
              onClick={() => window.daisyAPI?.minimizeMainWindow()}
              className="w-7 h-7 rounded-lg border-2 flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
              title="Minimize"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => window.daisyAPI?.maximizeMainWindow()}
              className="w-7 h-7 rounded-lg border-2 flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
              title="Maximize / Restore"
            >
              <Square className="w-3 h-3" />
            </button>
            <button
              onClick={() => window.daisyAPI?.closeMainWindow()}
              className="w-7 h-7 rounded-lg border-2 flex items-center justify-center hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Dynamic Main Body View Container */}
        <main className="flex-1 overflow-y-auto p-3.5 sm:p-5 md:p-8 min-w-0">
          <div className="max-w-6xl mx-auto w-full h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
