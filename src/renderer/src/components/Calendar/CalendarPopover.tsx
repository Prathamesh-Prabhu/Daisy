import React, { useState, useMemo, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X, ExternalLink } from 'lucide-react';
import { ThemeTokens } from '../../theme';
import { CalendarEvent, Task } from '../../../../shared/types';

interface CalendarPopoverProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  onClose: () => void;
  onOpenFullCalendar?: () => void;
  activeTheme: ThemeTokens;
  events?: CalendarEvent[];
  tasks?: Task[];
  compact?: boolean;
}

export const CalendarPopover: React.FC<CalendarPopoverProps> = ({
  selectedDate,
  onSelectDate,
  onClose,
  onOpenFullCalendar,
  activeTheme,
  events = [],
  tasks = [],
  compact = false,
}) => {
  const [viewDate, setViewDate] = useState<Date>(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    return new Date(y, m - 1, d || 1);
  });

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

  const handlePrevMonth = () => {
    setViewDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setViewDate(new Date(year, month + 1, 1));
  };

  const handleToday = () => {
    const today = new Date();
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    onSelectDate(`${today.getFullYear()}-${mm}-${dd}`);
  };

  // Calendar matrix calculation
  const calendarCells = useMemo(() => {
    const firstDayIndex = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const todayStr = new Date().toISOString().split('T')[0];

    const cells: Array<{
      dateStr: string;
      dayNumber: number;
      isCurrentMonth: boolean;
      isSelected: boolean;
      isToday: boolean;
      hasEvents: boolean;
      hasTasks: boolean;
    }> = [];

    // Previous month filler days
    for (let i = firstDayIndex - 1; i >= 0; i--) {
      const d = daysInPrevMonth - i;
      const prevMonth = month === 0 ? 11 : month - 1;
      const prevYear = month === 0 ? year - 1 : year;
      const mm = String(prevMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const dateStr = `${prevYear}-${mm}-${dd}`;

      cells.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: false,
        isSelected: dateStr === selectedDate,
        isToday: dateStr === todayStr,
        hasEvents: events.some((e) => e.date === dateStr),
        hasTasks: tasks.some((t) => t.date === dateStr),
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(month + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const dateStr = `${year}-${mm}-${dd}`;

      cells.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: true,
        isSelected: dateStr === selectedDate,
        isToday: dateStr === todayStr,
        hasEvents: events.some((e) => e.date === dateStr),
        hasTasks: tasks.some((t) => t.date === dateStr),
      });
    }

    // Next month filler days (fill up to 35 or 42 grid cells)
    const remaining = (7 - (cells.length % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const nextMonth = month === 11 ? 0 : month + 1;
      const nextYear = month === 11 ? year + 1 : year;
      const mm = String(nextMonth + 1).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      const dateStr = `${nextYear}-${mm}-${dd}`;

      cells.push({
        dateStr,
        dayNumber: d,
        isCurrentMonth: false,
        isSelected: dateStr === selectedDate,
        isToday: dateStr === todayStr,
        hasEvents: events.some((e) => e.date === dateStr),
        hasTasks: tasks.some((t) => t.date === dateStr),
      });
    }

    return cells;
  }, [year, month, selectedDate, events, tasks]);

  const weekDayHeaders = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs select-none animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xs rounded-2xl border-2 p-4 animate-slide-up shadow-2xl flex flex-col gap-3 relative overflow-hidden"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark
            ? '0 15px 35px rgba(0,0,0,0.8), 4px 4px 0px 0px #ffffff'
            : '0 15px 35px rgba(0,0,0,0.2), 4px 4px 0px 0px #000000',
          color: activeTheme.textPrimary,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between pb-2 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
          <div className="flex items-center gap-1.5">
            <span className="font-headline font-bold text-xs">
              {monthName}
            </span>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={handleToday}
              className="px-2 py-0.5 text-[10px] font-bold rounded-lg border hover:bg-surface-container transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
            >
              Today
            </button>
            <button
              onClick={handlePrevMonth}
              className="p-1 rounded-lg border hover:bg-surface-container transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
              title="Previous Month"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-1 rounded-lg border hover:bg-surface-container transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
              title="Next Month"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded-lg hover:bg-surface-container transition-colors cursor-pointer ml-1"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Calendar Grid Container */}
        <div>
          {/* Weekday Labels */}
          <div className="grid grid-cols-7 gap-1 text-center mb-1">
            {weekDayHeaders.map((day, idx) => (
              <div
                key={idx}
                className="text-[10px] font-extrabold uppercase py-0.5"
                style={{ color: activeTheme.textMuted }}
              >
                {day}
              </div>
            ))}
          </div>

          {/* Day Cells */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              let bg = 'transparent';
              let textColor = activeTheme.textPrimary;
              let opacity = 1;

              if (cell.isSelected) {
                bg = activeTheme.primaryContainer;
                textColor = activeTheme.onPrimaryContainer;
              } else if (cell.isToday) {
                bg = activeTheme.surfaceContainerHigh;
              }

              if (!cell.isCurrentMonth) {
                opacity = 0.35;
              }

              return (
                <button
                  key={`${cell.dateStr}-${idx}`}
                  onClick={() => {
                    onSelectDate(cell.dateStr);
                  }}
                  className={`${compact ? 'h-7 text-[11px]' : 'h-8 text-xs'} rounded-xl border-2 flex flex-col items-center justify-center relative font-bold transition-all hover:border-primary cursor-pointer`}
                  style={{
                    backgroundColor: bg,
                    color: textColor,
                    borderColor: cell.isSelected ? activeTheme.border : cell.isToday ? activeTheme.border : 'transparent',
                    opacity,
                  }}
                >
                  <span>{cell.dayNumber}</span>
                  {/* Indicators */}
                  <div className="absolute bottom-0.5 flex gap-[2px]">
                    {cell.hasEvents && (
                      <div
                        className="w-1 h-1 rounded-full border"
                        style={{
                          backgroundColor: activeTheme.secondaryContainer,
                          borderColor: activeTheme.border,
                        }}
                      />
                    )}
                    {cell.hasTasks && (
                      <div
                        className="w-1 h-1 rounded-full border"
                        style={{
                          backgroundColor: activeTheme.tertiary,
                          borderColor: activeTheme.border,
                        }}
                      />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer with Open Full Calendar */}
        {onOpenFullCalendar && (
          <button
            onClick={onOpenFullCalendar}
            className="w-full py-2 rounded-xl border-2 font-bold text-xs flex items-center justify-center gap-1.5 hover:bg-surface-container-high transition-colors cursor-pointer mt-1"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
            }}
          >
            <span>Open Full Calendar</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
};
