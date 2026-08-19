import React, { useState, useEffect, useRef, useMemo } from 'react';
import { parseCommand, ParsedCommand } from './commandParser';
import { ThemeTokens } from '../../theme';
import { Sparkles, CheckSquare, CornerDownLeft, X, ArrowRight } from 'lucide-react';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate?: (destination: 'today' | 'tasks' | 'calendar' | 'templates' | 'settings') => void;
  onRefreshData?: () => void;
  activeTheme: ThemeTokens;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onNavigate,
  onRefreshData,
  activeTheme,
}) => {
  const [input, setInput] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const parsed: ParsedCommand = useMemo(() => {
    return parseCommand(input);
  }, [input]);

  useEffect(() => {
    if (isOpen) {
      setInput('');
      setSuccessMessage(null);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleExecute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, parsed, isExecuting]);

  const handleExecute = async () => {
    if (!input.trim() || isExecuting || !parsed.isValid) return;

    setIsExecuting(true);
    try {
      if (parsed.intent === 'navigate' && parsed.destination && onNavigate) {
        onNavigate(parsed.destination);
        setSuccessMessage(`Navigating to ${parsed.destination}...`);
        setTimeout(() => {
          onClose();
          setIsExecuting(false);
        }, 200);
        return;
      }

      if (parsed.intent === 'toggle_theme' && parsed.themeTarget && window.daisyAPI) {
        await window.daisyAPI.saveSettings({ theme: parsed.themeTarget });
        setSuccessMessage(`Switched to ${parsed.themeTarget} mode`);
        onRefreshData?.();
        setTimeout(() => {
          onClose();
          setIsExecuting(false);
        }, 250);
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
        onRefreshData?.();
        setTimeout(() => {
          onClose();
          setIsExecuting(false);
        }, 300);
        return;
      }
    } catch (err) {
      console.error('Failed to execute command:', err);
    } finally {
      setIsExecuting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end md:items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-2xl border-2 p-6 md:p-8 animate-slide-up shadow-2xl flex flex-col gap-5 relative overflow-hidden"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark
            ? '0 20px 50px rgba(0,0,0,0.8), 4px 4px 0px 0px #ffffff'
            : '0 20px 50px rgba(0,0,0,0.2), 4px 4px 0px 0px #000000',
          color: activeTheme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Handle / Accent Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span
              className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md border"
              style={{
                backgroundColor: activeTheme.primaryContainer,
                color: activeTheme.onPrimaryContainer,
                borderColor: activeTheme.border,
              }}
            >
              Command Center (Ctrl + Space)
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-surface-container-high transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Input Area */}
        <div className="relative w-full">
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="[DATE] [TASK] (e.g. tomorrow dbms or next tuesday cp dsa)..."
            className="w-full p-4 text-base md:text-lg font-semibold rounded-xl border-2 outline-none transition-all font-headline"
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

        {/* Live Intent Preview Feedback */}
        {input.trim() && (
          <div
            className="flex items-center justify-between gap-3 p-3.5 rounded-xl border-2"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.outlineVariant,
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="w-8 h-8 rounded-lg border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: activeTheme.primaryContainer,
                  color: activeTheme.onPrimaryContainer,
                  borderColor: activeTheme.border,
                }}
              >
                {parsed.intent === 'create_task' ? (
                  <CheckSquare className="w-4 h-4" />
                ) : parsed.intent === 'navigate' ? (
                  <ArrowRight className="w-4 h-4" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
              </div>

              <div className="flex flex-col min-w-0">
                <span className="font-bold text-xs truncate">
                  {parsed.previewLabel}
                </span>
                <span className="text-[11px] truncate" style={{ color: activeTheme.textSecondary }}>
                  {parsed.previewSubtitle}
                </span>
              </div>
            </div>

            {/* Date badge */}
            <div className="flex items-center gap-1.5 shrink-0">
              {parsed.date && (
                <span
                  className="px-2 py-0.5 rounded text-[10px] font-bold border"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerHighest,
                    borderColor: activeTheme.border,
                    color: activeTheme.textPrimary,
                  }}
                >
                  📅 {parsed.date}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Success Confirmation Toast */}
        {successMessage && (
          <div
            className="p-3 rounded-xl border-2 font-bold text-xs flex items-center gap-2"
            style={{
              backgroundColor: activeTheme.secondaryContainer,
              color: activeTheme.onSecondaryContainer,
              borderColor: activeTheme.border,
            }}
          >
            <Sparkles className="w-4 h-4" />
            <span>{successMessage}</span>
          </div>
        )}

        {/* Bottom Keyboard Toolbar */}
        <div
          className="w-full p-2.5 rounded-xl border-2 flex justify-between items-center text-xs"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
            boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
          }}
        >
          <div className="flex items-center gap-2 text-[11px]" style={{ color: activeTheme.textMuted }}>
            <span><kbd className="px-1.5 py-0.5 bg-black/20 rounded font-mono">Esc</kbd> Cancel</span>
            <span>·</span>
            <span><kbd className="px-1.5 py-0.5 bg-black/20 rounded font-mono">Enter</kbd> Execute</span>
          </div>

          <button
            onClick={handleExecute}
            disabled={!input.trim() || isExecuting || !parsed.isValid}
            className="px-5 py-2 rounded-lg border-2 font-bold text-xs flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
            style={{
              backgroundColor: activeTheme.primary,
              color: activeTheme.onPrimary,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
            }}
          >
            <span>{isExecuting ? 'Executing...' : 'Execute'}</span>
            <CornerDownLeft className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
