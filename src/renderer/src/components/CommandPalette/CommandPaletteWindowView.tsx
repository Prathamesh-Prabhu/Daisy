import React, { useState, useEffect, useRef, useMemo } from 'react';
import { parseCommand, ParsedCommand } from './commandParser';
import { getTheme, ThemeTokens } from '../../theme';
import { AppSettings } from '../../../../shared/types';
import { Sparkles, CheckSquare, CornerDownLeft, X, ArrowRight } from 'lucide-react';

export const CommandPaletteWindowView: React.FC = () => {
  const [input, setInput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeTheme: ThemeTokens = useMemo(() => getTheme(settings?.theme), [settings?.theme]);

  // Synchronize HTML element dark/light class
  useEffect(() => {
    if (activeTheme.isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    }
  }, [activeTheme.isDark]);

  const loadSettings = async () => {
    if (window.daisyAPI?.getSettings) {
      const s = await window.daisyAPI.getSettings();
      setSettings(s);
    }
  };

  useEffect(() => {
    loadSettings();
    if (window.daisyAPI?.onStateUpdate) {
      const cleanup = window.daisyAPI.onStateUpdate(() => {
        loadSettings();
      });
      return cleanup;
    }
  }, []);

  // Listen for focus event from Electron main process whenever Ctrl + Space is pressed
  useEffect(() => {
    const focusNow = () => {
      setInput('');
      setSuccessMessage(null);
      setTimeout(() => {
        inputRef.current?.focus();
        inputRef.current?.select();
      }, 20);
    };

    focusNow();

    if (window.daisyAPI?.onFocusCommandInput) {
      const cleanup = window.daisyAPI.onFocusCommandInput(() => {
        focusNow();
      });
      return cleanup;
    }
  }, []);

  const parsed: ParsedCommand = useMemo(() => {
    return parseCommand(input);
  }, [input]);

  const handleClose = async () => {
    setInput('');
    setSuccessMessage(null);
    if (window.daisyAPI?.closeCommandPalette) {
      await window.daisyAPI.closeCommandPalette();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleExecute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [parsed, isExecuting]);

  const handleExecute = async () => {
    if (!input.trim() || isExecuting || !parsed.isValid) return;

    setIsExecuting(true);
    try {
      if (parsed.intent === 'navigate' && parsed.destination && window.daisyAPI) {
        setSuccessMessage(`Opening ${parsed.destination}...`);
        await window.daisyAPI.openMainWindow(parsed.destination);
        setTimeout(async () => {
          await handleClose();
          setIsExecuting(false);
        }, 150);
        return;
      }

      if (parsed.intent === 'toggle_theme' && parsed.themeTarget && window.daisyAPI) {
        await window.daisyAPI.saveSettings({ theme: parsed.themeTarget });
        setSuccessMessage(`Theme switched to ${parsed.themeTarget}`);
        setTimeout(async () => {
          await handleClose();
          setIsExecuting(false);
        }, 200);
        return;
      }

      if (parsed.intent === 'create_task' && window.daisyAPI) {
        await window.daisyAPI.addTask({
          title: parsed.title,
          date: parsed.date,
          completed: false,
          priority: parsed.priority || 'medium',
          position: 0,
          isTemplateTask: false,
        });

        setSuccessMessage(`Created task "${parsed.title}" for ${parsed.date}`);
        setTimeout(async () => {
          await handleClose();
          setIsExecuting(false);
        }, 250);
        return;
      }
    } catch (err) {
      console.error('Failed to execute command:', err);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div
      className="h-screen w-screen flex flex-col justify-center items-center p-3 select-none overflow-hidden"
      style={{ backgroundColor: 'transparent' }}
    >
      <div
        className="w-full h-full rounded-2xl border-2 p-5 shadow-2xl flex flex-col justify-between relative overflow-hidden transition-all duration-150"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark
            ? '0 25px 60px rgba(0,0,0,0.9), 4px 4px 0px 0px #ffffff'
            : '0 25px 60px rgba(0,0,0,0.3), 4px 4px 0px 0px #000000',
          color: activeTheme.textPrimary,
        }}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded border"
              style={{
                backgroundColor: activeTheme.primaryContainer,
                color: activeTheme.onPrimaryContainer,
                borderColor: activeTheme.border,
              }}
            >
              Command Launcher
            </span>
            <span className="text-[11px] font-semibold" style={{ color: activeTheme.textSecondary }}>
              (Ctrl + Space)
            </span>
          </div>

          <button
            onClick={handleClose}
            className="p-1 rounded-lg border hover:bg-surface-container-high transition-colors cursor-pointer"
            style={{ borderColor: activeTheme.border }}
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Command Input (Focused automatically) */}
        <div className="relative w-full my-2">
          <input
            ref={inputRef}
            type="text"
            autoFocus
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="[DATE] [TASK] (e.g. tomorrow dbms or next tuesday cp dsa)..."
            className="w-full px-3.5 py-3 text-sm md:text-base font-semibold rounded-xl border-2 outline-none font-headline"
            style={{
              backgroundColor: activeTheme.surfaceContainerLowest,
              borderColor: activeTheme.border,
              color: activeTheme.textPrimary,
              boxShadow: activeTheme.isDark
                ? '2px 2px 0px 0px #ffffff'
                : '2px 2px 0px 0px #000000',
            }}
          />
        </div>

        {/* Live Intent Preview / Validation Feedback */}
        {successMessage ? (
          <div
            className="p-2.5 rounded-xl border-2 font-bold text-xs flex items-center gap-2 animate-fade-in"
            style={{
              backgroundColor: activeTheme.secondaryContainer,
              color: activeTheme.onSecondaryContainer,
              borderColor: activeTheme.border,
            }}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="truncate">{successMessage}</span>
          </div>
        ) : input.trim() ? (
          <div
            className="flex items-center justify-between gap-2 p-2.5 rounded-xl border-2"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="w-6 h-6 rounded-lg border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: activeTheme.primaryContainer,
                  color: activeTheme.onPrimaryContainer,
                  borderColor: activeTheme.border,
                }}
              >
                {parsed.intent === 'create_task' ? (
                  <CheckSquare className="w-3.5 h-3.5" />
                ) : parsed.intent === 'navigate' ? (
                  <ArrowRight className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
              </div>

              <div className="flex flex-col min-w-0">
                <span className="font-bold text-xs truncate">
                  {parsed.previewLabel}
                </span>
                <span className="text-[10px] truncate" style={{ color: activeTheme.textSecondary }}>
                  {parsed.previewSubtitle}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {parsed.date && (
                <span
                  className="px-1.5 py-0.5 rounded text-[9px] font-bold border"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerHighest,
                    borderColor: activeTheme.border,
                  }}
                >
                  📅 {parsed.date}
                </span>
              )}
            </div>
          </div>
        ) : (
          <div className="text-[11px] font-medium px-1" style={{ color: activeTheme.textMuted }}>
            Syntax: [DATE] [TASK] · Try &quot;tomorrow dbms&quot; or &quot;friday finish assignment&quot;
          </div>
        )}

        {/* Bottom Shortcut Bar */}
        <div
          className="w-full p-2 rounded-xl border-2 flex justify-between items-center text-xs mt-1"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
          }}
        >
          <div className="flex items-center gap-2 text-[10px]" style={{ color: activeTheme.textMuted }}>
            <span><kbd className="px-1 py-0.5 bg-black/20 rounded font-mono">Esc</kbd> Close</span>
            <span>·</span>
            <span><kbd className="px-1 py-0.5 bg-black/20 rounded font-mono">Enter</kbd> Execute</span>
          </div>

          <button
            onClick={handleExecute}
            disabled={!input.trim() || isExecuting || !parsed.isValid}
            className="px-4 py-1.5 rounded-lg border-2 font-bold text-xs flex items-center gap-1 hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
            style={{
              backgroundColor: activeTheme.primary,
              color: activeTheme.onPrimary,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '1px 1px 0px 0px #ffffff' : '1px 1px 0px 0px #000000',
            }}
          >
            <span>{isExecuting ? '...' : 'Execute'}</span>
            <CornerDownLeft className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
