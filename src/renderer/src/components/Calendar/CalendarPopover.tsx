import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ThemeTokens } from '../../theme';
import { CalendarEvent, Task } from '../../../../shared/types';

interface CalendarPopoverProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  onClose: () => void;
  activeTheme: ThemeTokens;
  events?: CalendarEvent[];
  tasks?: Task[];
  compact?: boolean;
}

export const CalendarPopover: React.FC<CalendarPopoverProps> = ({
  selectedDate,
  onSelectDate,
  onClose,
  activeTheme,
  events = [],
  tasks = [],
  compact = false,
}) => {
  const [viewDate, setViewDate] = useState<Date>(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    return new Date(y, m - 1, d || 1);
  });

  // Handle Escape key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();

  const monthName = useMemo(() => {
    return viewDate.toLocaleDateString('en-US', {
      month: compact ? 'short' : 'long',
      year: 'numeric',
    });
  }, [viewDate, compact]);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(year, month, 1);
    const startingDayOfWeek = firstDayOfMonth.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const cells: Array<{
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isToday: boolean;
      isSelected: boolean;
      hasEvents: boolean;
      hasContests: boolean;
      hasTasks: boolean;
    }> = [];

    // Previous month days
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
      const prevDay = daysInPrevMonth - i;
      const prevMonthDate = new Date(year, month - 1, prevDay);
      const mm = String(prevMonthDate.getMonth() + 1).padStart(2, '0');
      const dd = String(prevDay).padStart(2, '0');
      const dateStr = `${prevMonthDate.getFullYear()}-${mm}-${dd}`;
      cells.push({
        dateStr,
        dayNumber: prevDay,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDate,
        hasEvents: false,
        hasContests: false,
        hasTasks: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const dateStr = `${year}-${mm}-${dd}`;

      const cellEvents = events.filter((e) => e.date === dateStr);
      const cellHasEvents = cellEvents.length > 0;
      const cellHasContests = cellEvents.some((e) => e.category === 'Contest');
      const cellHasTasks = tasks.some((t) => t.date === dateStr);

      cells.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDate,
        hasEvents: cellHasEvents,
        hasContests: cellHasContests,
        hasTasks: cellHasTasks,
      });
    }

    // Next month days to complete 42 cells (or 35 if compact)
    const totalCellsNeeded = 42;
    const remaining = totalCellsNeeded - cells.length;
    for (let d = 1; d <= remaining; d++) {
      const nextMonthDate = new Date(year, month + 1, d);
      const mm = String(nextMonthDate.getMonth() + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const dateStr = `${nextMonthDate.getFullYear()}-${mm}-${dd}`;
      cells.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: false,
        isToday: dateStr === todayStr,
        isSelected: dateStr === selectedDate,
        hasEvents: false,
        hasContests: false,
        hasTasks: false,
      });
    }

    return cells;
  }, [year, month, selectedDate, todayStr, events, tasks]);

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleJumpToday = (e: React.MouseEvent) => {
    e.stopPropagation();
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    onSelectDate(todayStr);
  };

  // Ensure opaque elevated background for the popover across all themes
  const popoverBg = useMemo(() => {
    if (activeTheme.id === 'glass') return 'rgba(26, 26, 32, 0.98)';
    if (activeTheme.id === 'daisy') return '#FFF8EF';
    if (activeTheme.id === 'light') return '#FFFFFF';
    if (activeTheme.id === 'dark') return '#18181B';
    if (activeTheme.id === 'focus') return '#172421';
    if (activeTheme.id === 'midnight') return '#1E293B';
    return activeTheme.surface;
  }, [activeTheme]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 bg-black/50 backdrop-blur-sm select-none"
      onClick={onClose}
      style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
    >
      <div
        className={`w-full ${compact ? 'max-w-[276px] p-2.5' : 'max-w-[320px] p-4'} rounded-2xl border shadow-2xl overflow-hidden flex flex-col transition-all animate-[fadeIn_0.15s_ease-out]`}
        style={{
          backgroundColor: popoverBg,
          borderColor: activeTheme.outlineVariant,
          color: activeTheme.textPrimary,
          boxShadow: activeTheme.ambientShadow,
          backdropFilter: 'blur(20px)',
          WebkitAppRegion: 'no-drag',
        } as React.CSSProperties}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Calendar Header */}
        <div
          className={`flex items-center justify-between ${compact ? 'pb-2 mb-1' : 'pb-3 mb-2'} border-b`}
          style={{ borderColor: activeTheme.outlineVariant + '40' }}
        >
          <div className="flex items-center gap-1">
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded-full hover:bg-surface-container-high transition-colors"
              title="Previous Month"
            >
              <ChevronLeft className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            </button>
            <span className={`font-bold ${compact ? 'text-xs' : 'text-sm'} px-1`}>{monthName}</span>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded-full hover:bg-surface-container-high transition-colors"
              title="Next Month"
            >
              <ChevronRight className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleJumpToday}
              className={`font-semibold ${compact ? 'text-[10px] px-2 py-0.5' : 'text-xs px-2 py-1'} rounded transition-colors hover:opacity-80`}
              style={{
                backgroundColor: activeTheme.accentSoft,
                color: activeTheme.primary,
              }}
            >
              Today
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-full hover:bg-red-500 hover:text-white transition-colors"
              title="Close"
            >
              <X className={compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} />
            </button>
          </div>
        </div>

        {/* Calendar Grid */}
        <div className="space-y-1">
          {/* Weekday Row */}
          <div
            className="grid grid-cols-7 gap-1 text-center font-bold text-[9px] uppercase tracking-wider"
            style={{ color: activeTheme.textMuted }}
          >
            <div>S</div>
            <div>M</div>
            <div>T</div>
            <div>W</div>
            <div>T</div>
            <div>F</div>
            <div>S</div>
          </div>

          {/* Dates Grid */}
          <div className="grid grid-cols-7 gap-1 text-center text-xs">
            {calendarCells.map((cell, idx) => {
              let bg = 'transparent';
              let textColor = activeTheme.textPrimary;
              let opacity = cell.isCurrentMonth ? 1 : 0.35;

              if (cell.isSelected) {
                bg = activeTheme.primary;
                textColor = activeTheme.onPrimary;
                opacity = 1;
              } else if (cell.isToday) {
                bg = activeTheme.accentSoft;
                textColor = activeTheme.primary;
              }

              return (
                <button
                  key={`${cell.dateStr}-${idx}`}
                  onClick={() => {
                    onSelectDate(cell.dateStr);
                  }}
                  className={`${compact ? 'h-7 text-[11px]' : 'h-8 text-xs'} rounded-full flex flex-col items-center justify-center relative font-medium transition-all hover:bg-surface-container-high cursor-pointer`}
                  style={{
                    backgroundColor: bg,
                    color: textColor,
                    opacity,
                  }}
                >
                  <span>{cell.dayNumber}</span>
                  {/* Indicators */}
                  <div className="absolute bottom-0.5 flex gap-[2px]">
                    {cell.hasContests && (
                      <div
                        className="w-1 h-1 rounded-full"
                        style={{ backgroundColor: cell.isSelected ? '#FFFFFF' : '#EF4444' }}
                      />
                    )}
                    {cell.hasEvents && !cell.hasContests && (
                      <div
                        className="w-1 h-1 rounded-full"
                        style={{ backgroundColor: cell.isSelected ? '#FFFFFF' : activeTheme.primary }}
                      />
                    )}
                    {cell.hasTasks && (
                      <div
                        className="w-1 h-1 rounded-full"
                        style={{ backgroundColor: cell.isSelected ? '#FFFFFF' : activeTheme.tertiary }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
