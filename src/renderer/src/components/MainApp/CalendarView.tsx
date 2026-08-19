import React, { useState, useMemo } from 'react';
import { CalendarEvent, EventCategory } from '../../../../shared/types';
import {
  formatEventTimeString,
  formatEventDuration,
  getEventLifecycleStatus,
  parseLocalDate,
  shiftDays,
  getCurrentAndNextEvent,
} from '../../../../shared/calendarUtils';
import { ThemeTokens } from '../../theme';
import { useCurrentTime } from '../../services/useCurrentTime';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Calendar as CalendarIcon,
  Clock,
  ExternalLink,
  Trash2,
  Bell,
  Maximize2,
  Minimize2,
  ArrowLeft,
  Timer,
  Edit2,
  Filter,
  CheckCircle2,
  Sparkles,
  Layers,
  X,
} from 'lucide-react';

interface CalendarViewProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  events: CalendarEvent[];
  onDeleteEvent: (id: string) => Promise<void>;
  onOpenAddEventModal: () => void;
  onEditEvent?: (event: CalendarEvent) => void;
  activeTheme: ThemeTokens;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  selectedDate,
  onSelectDate,
  events,
  onDeleteEvent,
  onOpenAddEventModal,
  onEditEvent,
  activeTheme,
}) => {
  const { currentTime, todayStr } = useCurrentTime(1000);
  const [isExpanded, setIsExpanded] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const [currentYearMonth, setCurrentYearMonth] = useState(() => {
    const [y, m] = selectedDate.split('-').map(Number);
    return { year: y || new Date().getFullYear(), month: m || new Date().getMonth() + 1 };
  });

  const isSelectedToday = selectedDate === todayStr;

  const monthName = useMemo(() => {
    const d = new Date(currentYearMonth.year, currentYearMonth.month - 1, 1);
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  }, [currentYearMonth]);

  const formattedSelectedDateHeader = useMemo(() => {
    const dateObj = parseLocalDate(selectedDate);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
  }, [selectedDate]);

  const daysInMonth = useMemo(() => {
    const { year, month } = currentYearMonth;
    const days: Array<{ dateStr: string; dayNum: number; isCurrentMonth: boolean }> = [];

    const firstDay = new Date(year, month - 1, 1).getDay();
    const lastDate = new Date(year, month, 0).getDate();
    const prevLastDate = new Date(year, month - 1, 0).getDate();

    // Previous month padding
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevLastDate - i;
      const prevM = month - 1 === 0 ? 12 : month - 1;
      const prevY = month - 1 === 0 ? year - 1 : year;
      days.push({
        dateStr: `${prevY}-${String(prevM).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dayNum: d,
        isCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= lastDate; d++) {
      days.push({
        dateStr: `${year}-${String(month).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dayNum: d,
        isCurrentMonth: true,
      });
    }

    // Next month padding to reach 35 or 42 cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let d = 1; d <= remaining; d++) {
      const nextM = month + 1 === 13 ? 1 : month + 1;
      const nextY = month + 1 === 13 ? year + 1 : year;
      days.push({
        dateStr: `${nextY}-${String(nextM).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
        dayNum: d,
        isCurrentMonth: false,
      });
    }

    return days;
  }, [currentYearMonth]);

  const handlePrevMonth = () => {
    setCurrentYearMonth((prev) => {
      if (prev.month === 1) return { year: prev.year - 1, month: 12 };
      return { year: prev.year, month: prev.month - 1 };
    });
  };

  const handleNextMonth = () => {
    setCurrentYearMonth((prev) => {
      if (prev.month === 12) return { year: prev.year + 1, month: 1 };
      return { year: prev.year, month: prev.month + 1 };
    });
  };

  const handlePrevDay = () => {
    const nextDate = shiftDays(selectedDate, -1);
    onSelectDate(nextDate);
    const [y, m] = nextDate.split('-').map(Number);
    setCurrentYearMonth({ year: y, month: m });
  };

  const handleNextDay = () => {
    const nextDate = shiftDays(selectedDate, 1);
    onSelectDate(nextDate);
    const [y, m] = nextDate.split('-').map(Number);
    setCurrentYearMonth({ year: y, month: m });
  };

  const handleJumpToToday = () => {
    onSelectDate(todayStr);
    const [y, m] = todayStr.split('-').map(Number);
    setCurrentYearMonth({ year: y, month: m });
  };

  // Events strictly for the selected date, sorted chronologically
  const selectedDateEvents = useMemo(() => {
    const filtered = events.filter((e) => {
      if (e.date !== selectedDate) return false;
      if (categoryFilter !== 'all' && e.category !== categoryFilter) return false;
      return true;
    });

    return filtered.sort((a, b) => {
      if (a.isAllDay && !b.isAllDay) return -1;
      if (!a.isAllDay && b.isAllDay) return 1;
      const tA = a.startTime || '00:00';
      const tB = b.startTime || '00:00';
      return tA.localeCompare(tB);
    });
  }, [events, selectedDate, categoryFilter]);

  const handleOpenContestUrl = async (url?: string) => {
    if (!url || !window.daisyAPI) return;
    await window.daisyAPI.openExternalUrl(url);
  };

  return (
    <div className="space-y-6 pb-16 select-none font-sans">
      {/* 1. Normal View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded border"
              style={{
                backgroundColor: activeTheme.primaryContainer,
                color: activeTheme.onPrimaryContainer,
                borderColor: activeTheme.border,
              }}
            >
              Calendar
            </span>
          </div>
          <h1 className="font-headline font-extrabold text-2xl md:text-3xl mt-1 tracking-tight">
            Schedule & Events
          </h1>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Animated Expand Button */}
          <button
            onClick={() => setIsExpanded(true)}
            className="px-4 py-2.5 rounded-xl border-2 font-bold text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-sm"
            style={{
              backgroundColor: activeTheme.surfaceContainerHigh,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
            }}
            title="Expand calendar over full window"
          >
            <Maximize2 className="w-4 h-4" />
            <span>Expand Calendar</span>
          </button>

          <button
            onClick={onOpenAddEventModal}
            className="px-5 py-2.5 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-sm"
            style={{
              backgroundColor: activeTheme.primary,
              color: activeTheme.onPrimary,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>New Event</span>
          </button>
        </div>
      </div>

      {/* 2. Clean, Simple, Uncluttered Normal Calendar Grid & Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Clean Simple Monthly Calendar (No text annotations, clean day numbers + subtle dot) */}
        <div
          className="lg:col-span-7 p-5 md:p-6 rounded-2xl border-2 space-y-4 transition-all"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
            boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
          }}
        >
          {/* Month Header Navigation */}
          <div className="flex items-center justify-between pb-3 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
            <h2 className="font-headline font-extrabold text-lg">
              {monthName}
            </h2>

            <div className="flex items-center gap-1.5">
              <button
                onClick={handleJumpToToday}
                className="px-3 py-1 text-xs font-bold rounded-lg border hover:bg-surface-container transition-colors cursor-pointer"
                style={{ borderColor: activeTheme.border }}
              >
                Today
              </button>
              <button
                onClick={handlePrevMonth}
                className="p-1.5 rounded-lg border hover:bg-surface-container transition-colors cursor-pointer"
                style={{ borderColor: activeTheme.border }}
                title="Previous Month"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={handleNextMonth}
                className="p-1.5 rounded-lg border hover:bg-surface-container transition-colors cursor-pointer"
                style={{ borderColor: activeTheme.border }}
                title="Next Month"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 gap-1.5 text-center">
            {['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((day) => (
              <span
                key={day}
                className="text-[10px] font-extrabold tracking-wider uppercase py-1"
                style={{ color: activeTheme.textMuted }}
              >
                {day}
              </span>
            ))}
          </div>

          {/* Clean Simple Day Cells (NO noisy annotations, just clean numbers & dot indicators) */}
          <div className="grid grid-cols-7 gap-1.5">
            {daysInMonth.map((day, idx) => {
              const isSelected = day.dateStr === selectedDate;
              const isToday = day.dateStr === todayStr;
              const dayEvents = events.filter((e) => e.date === day.dateStr);
              const hasEvents = dayEvents.length > 0;

              let bg = activeTheme.surfaceContainerLowest;
              let text = activeTheme.textPrimary;

              if (isSelected) {
                bg = activeTheme.primaryContainer;
                text = activeTheme.onPrimaryContainer;
              } else if (isToday) {
                bg = activeTheme.secondaryContainer;
                text = activeTheme.onSecondaryContainer;
              }

              return (
                <button
                  key={`${day.dateStr}-${idx}`}
                  onClick={() => onSelectDate(day.dateStr)}
                  className={`h-14 sm:h-16 rounded-xl border-2 flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                    day.isCurrentMonth ? 'opacity-100' : 'opacity-30'
                  } ${isSelected ? 'scale-105 z-10' : 'hover:scale-[1.03]'}`}
                  style={{
                    backgroundColor: bg,
                    borderColor: isSelected ? activeTheme.border : isToday ? activeTheme.border : activeTheme.outlineVariant + '50',
                    color: text,
                    boxShadow: isSelected
                      ? activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000'
                      : 'none',
                  }}
                >
                  <span className={`text-xs sm:text-sm font-bold ${isToday && !isSelected ? 'underline decoration-2' : ''}`}>
                    {day.dayNum}
                  </span>

                  {/* Subtle Clean Event Dot Indicator */}
                  {hasEvents && (
                    <div className="flex items-center gap-0.5 mt-1">
                      {dayEvents.slice(0, 3).map((evt, i) => (
                        <span
                          key={evt.id || i}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            backgroundColor: isSelected
                              ? activeTheme.onPrimaryContainer
                              : activeTheme.categoryColors[evt.category || 'Other'] || activeTheme.primary,
                          }}
                        />
                      ))}
                      {dayEvents.length > 3 && (
                        <span className="text-[8px] font-extrabold leading-none">+</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Day Events Summary Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className="p-5 md:p-6 rounded-2xl border-2 space-y-4"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
            }}
          >
            <div className="flex items-center justify-between pb-3 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
              <div>
                <span className="text-[10px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                  Selected Schedule
                </span>
                <h3 className="font-headline font-bold text-sm sm:text-base mt-0.5">
                  {formattedSelectedDateHeader}
                </h3>
              </div>

              <span
                className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg border"
                style={{
                  backgroundColor: activeTheme.surfaceContainerLowest,
                  borderColor: activeTheme.border,
                }}
              >
                {selectedDateEvents.length} Event{selectedDateEvents.length === 1 ? '' : 's'}
              </span>
            </div>

            {/* Event List */}
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {selectedDateEvents.map((evt) => {
                const lifecycle = getEventLifecycleStatus(evt, currentTime);
                const durationStr = formatEventDuration(evt);

                return (
                  <div
                    key={evt.id}
                    onClick={() => onEditEvent?.(evt)}
                    className="p-3.5 rounded-xl border-2 relative overflow-hidden group space-y-2 transition-all cursor-pointer hover:translate-x-0.5"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerHigh,
                      borderColor: activeTheme.border,
                      opacity: lifecycle === 'FINISHED' ? 0.75 : 1,
                    }}
                  >
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1.5"
                      style={{
                        backgroundColor: activeTheme.categoryColors[evt.category || 'Other'] || activeTheme.tertiary,
                      }}
                    />

                    <div className="flex items-start justify-between pl-2">
                      <div className="space-y-0.5 min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-xs leading-tight truncate">{evt.title}</h4>
                          {isSelectedToday && (
                            <span
                              className={`text-[9px] font-extrabold uppercase px-1.5 py-0.2 rounded border shrink-0 ${
                                lifecycle === 'NOW'
                                  ? 'bg-amber-400 text-black border-black animate-pulse'
                                  : lifecycle === 'FINISHED'
                                  ? 'bg-neutral-500/20 text-neutral-400'
                                  : 'bg-purple-500/20 text-purple-300'
                              }`}
                              style={{ borderColor: activeTheme.border }}
                            >
                              {lifecycle}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 text-[11px]" style={{ color: activeTheme.textSecondary }}>
                          <Clock className="w-3 h-3" />
                          <span>{formatEventTimeString(evt)}</span>
                          {durationStr && <span>({durationStr})</span>}
                          <span>·</span>
                          <span className="font-semibold">{evt.category || 'Event'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity ml-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditEvent?.(evt);
                          }}
                          className="p-1 rounded-md hover:bg-surface-container cursor-pointer"
                          title="Edit event"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteEvent(evt.id);
                          }}
                          className="p-1 rounded-md hover:text-red-500 hover:bg-red-500/10 cursor-pointer"
                          title="Delete event"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {evt.description && (
                      <p className="text-[11px] pl-2 line-clamp-2" style={{ color: activeTheme.textMuted }}>
                        {evt.description}
                      </p>
                    )}
                  </div>
                );
              })}

              {selectedDateEvents.length === 0 && (
                <div
                  className="py-10 text-center text-xs border border-dashed rounded-xl"
                  style={{
                    borderColor: activeTheme.outlineVariant + '60',
                    color: activeTheme.textMuted,
                  }}
                >
                  No events scheduled for this day.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. FULL WINDOW EXPANDED CALENDAR OVERLAY (Animates over entire window/sidebar) */}
      {/* ========================================================================= */}
      {isExpanded && (
        <div
          className="fixed inset-0 z-50 flex flex-col overflow-hidden animate-zoom-in transition-all duration-300 ease-in-out"
          style={{
            backgroundColor: activeTheme.bg,
            color: activeTheme.textPrimary,
          }}
        >
          {/* Top Fullscreen Control Bar */}
          <header
            className="h-16 px-6 md:px-8 border-b-2 flex items-center justify-between shrink-0 transition-colors"
            style={{
              backgroundColor: activeTheme.surface,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '0 4px 0 0 #ffffff' : '0 4px 0 0 #000000',
            }}
          >
            {/* Left: Collapse / Exit Fullscreen Button */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsExpanded(false)}
                className="px-4 py-2 rounded-xl border-2 font-bold text-xs flex items-center gap-2 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                style={{
                  backgroundColor: activeTheme.surfaceContainerHigh,
                  borderColor: activeTheme.border,
                  boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
                }}
                title="Collapse Calendar back to normal view"
              >
                <Minimize2 className="w-4 h-4" />
                <span>Exit Fullscreen</span>
              </button>

              <span
                className="text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-lg border hidden md:inline-flex"
                style={{
                  backgroundColor: activeTheme.primaryContainer,
                  color: activeTheme.onPrimaryContainer,
                  borderColor: activeTheme.border,
                }}
              >
                Full Planning Workspace (Events Only)
              </span>
            </div>

            {/* Center: Day Switcher Navigation */}
            <div
              className="flex items-center rounded-xl border-2 p-1 gap-1"
              style={{
                backgroundColor: activeTheme.surfaceContainerLowest,
                borderColor: activeTheme.border,
              }}
            >
              <button
                onClick={handlePrevDay}
                className="p-1.5 rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
                title="Previous Day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <span className="font-headline font-extrabold text-xs sm:text-sm px-3 text-center min-w-[150px] truncate">
                {formattedSelectedDateHeader}
              </span>

              <button
                onClick={handleNextDay}
                className="p-1.5 rounded-lg hover:bg-surface-container transition-colors cursor-pointer"
                title="Next Day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {!isSelectedToday && (
                <button
                  onClick={handleJumpToToday}
                  className="ml-1 px-2.5 py-1 text-[11px] font-bold rounded-lg border hover:opacity-80 transition-all cursor-pointer"
                  style={{
                    backgroundColor: activeTheme.secondaryContainer,
                    color: activeTheme.onSecondaryContainer,
                    borderColor: activeTheme.border,
                  }}
                >
                  Today
                </button>
              )}
            </div>

            {/* Right: Category Filter & Add Event Button */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border-2 text-xs font-bold hidden sm:flex" style={{ backgroundColor: activeTheme.surfaceContainerLowest, borderColor: activeTheme.border }}>
                <Filter className="w-3.5 h-3.5" style={{ color: activeTheme.textMuted }} />
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="bg-transparent font-bold text-xs outline-none cursor-pointer"
                >
                  <option value="all">All Categories</option>
                  <option value="Contest">Contests</option>
                  <option value="Study">Study</option>
                  <option value="College">College</option>
                  <option value="Reminder">Reminders</option>
                  <option value="Personal">Personal</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <button
                onClick={onOpenAddEventModal}
                className="px-4 py-2 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                style={{
                  backgroundColor: activeTheme.primary,
                  color: activeTheme.onPrimary,
                  borderColor: activeTheme.border,
                  boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
                }}
              >
                <Plus className="w-4 h-4" />
                <span>Add Event</span>
              </button>
            </div>
          </header>

          {/* Fullscreen Main Body: Two-Column Spacious Grid & Detailed Schedule */}
          <main className="flex-1 overflow-y-auto p-6 md:p-8">
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
              {/* Left Column: Full Month Grid for instant date jump */}
              <div
                className="lg:col-span-5 p-5 md:p-6 rounded-2xl border-2 space-y-4 h-fit"
                style={{
                  backgroundColor: activeTheme.surfaceContainerHigh,
                  borderColor: activeTheme.border,
                  boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
                }}
              >
                <div className="flex items-center justify-between pb-3 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
                  <h3 className="font-headline font-extrabold text-base">{monthName}</h3>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={handlePrevMonth}
                      className="p-1 rounded-lg border hover:bg-surface-container cursor-pointer"
                      style={{ borderColor: activeTheme.border }}
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={handleNextMonth}
                      className="p-1 rounded-lg border hover:bg-surface-container cursor-pointer"
                      style={{ borderColor: activeTheme.border }}
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-1 text-center">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, i) => (
                    <span key={i} className="text-[10px] font-extrabold uppercase py-1" style={{ color: activeTheme.textMuted }}>
                      {day}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-7 gap-1">
                  {daysInMonth.map((day, idx) => {
                    const isSelected = day.dateStr === selectedDate;
                    const isToday = day.dateStr === todayStr;
                    const dayEvents = events.filter((e) => e.date === day.dateStr);

                    return (
                      <button
                        key={`${day.dateStr}-${idx}`}
                        onClick={() => onSelectDate(day.dateStr)}
                        className={`h-11 sm:h-12 rounded-xl border-2 flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                          day.isCurrentMonth ? 'opacity-100' : 'opacity-30'
                        } ${isSelected ? 'scale-105 font-black' : 'hover:scale-105'}`}
                        style={{
                          backgroundColor: isSelected
                            ? activeTheme.primaryContainer
                            : isToday
                            ? activeTheme.secondaryContainer
                            : activeTheme.surfaceContainerLowest,
                          color: isSelected
                            ? activeTheme.onPrimaryContainer
                            : isToday
                            ? activeTheme.onSecondaryContainer
                            : activeTheme.textPrimary,
                          borderColor: isSelected || isToday ? activeTheme.border : activeTheme.outlineVariant + '40',
                        }}
                      >
                        <span className="text-xs">{day.dayNum}</span>
                        {dayEvents.length > 0 && (
                          <div className="flex items-center gap-0.5 mt-0.5">
                            {dayEvents.slice(0, 3).map((_, i) => (
                              <span
                                key={i}
                                className="w-1 h-1 rounded-full"
                                style={{ backgroundColor: isSelected ? activeTheme.onPrimaryContainer : activeTheme.primary }}
                              />
                            ))}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Full Detailed Timeline & Event Cards */}
              <div
                className="lg:col-span-7 p-6 md:p-8 rounded-2xl border-2 space-y-6"
                style={{
                  backgroundColor: activeTheme.surfaceContainer,
                  borderColor: activeTheme.border,
                  boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
                }}
              >
                <div className="flex items-center justify-between pb-4 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
                  <div className="flex items-center gap-2">
                    <Clock className="w-5 h-5" style={{ color: activeTheme.primary }} />
                    <h3 className="font-headline font-extrabold text-lg">
                      Timeline Schedule
                    </h3>
                  </div>

                  <span
                    className="text-xs font-mono font-bold px-3 py-1 rounded-lg border"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerLowest,
                      borderColor: activeTheme.border,
                    }}
                  >
                    {selectedDateEvents.length} Event{selectedDateEvents.length === 1 ? '' : 's'} Total
                  </span>
                </div>

                {/* Event Cards List */}
                <div className="space-y-4">
                  {selectedDateEvents.map((evt) => {
                    const lifecycle = getEventLifecycleStatus(evt, currentTime);
                    const durationStr = formatEventDuration(evt);
                    const categoryColor = activeTheme.categoryColors[evt.category || 'Other'] || activeTheme.tertiary;

                    return (
                      <article
                        key={evt.id}
                        onClick={() => onEditEvent?.(evt)}
                        className="p-5 md:p-6 rounded-2xl border-2 relative overflow-hidden transition-all hover:translate-x-1 cursor-pointer group space-y-3"
                        style={{
                          backgroundColor: activeTheme.surfaceContainerHigh,
                          borderColor: activeTheme.border,
                          opacity: lifecycle === 'FINISHED' ? 0.75 : 1,
                          boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
                        }}
                      >
                        <div
                          className="absolute left-0 top-0 bottom-0 w-2.5"
                          style={{ backgroundColor: categoryColor }}
                        />

                        {/* Top Metadata Row */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pl-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className="font-mono font-extrabold text-xs px-2.5 py-1 rounded-lg border flex items-center gap-1.5"
                              style={{
                                backgroundColor: activeTheme.surfaceContainerLowest,
                                borderColor: activeTheme.border,
                              }}
                            >
                              <Clock className="w-3.5 h-3.5" />
                              <span>{formatEventTimeString(evt)}</span>
                            </span>

                            {durationStr && (
                              <span
                                className="text-[11px] font-semibold px-2 py-0.5 rounded border"
                                style={{
                                  backgroundColor: activeTheme.surfaceContainerLowest,
                                  borderColor: activeTheme.border,
                                  color: activeTheme.textSecondary,
                                }}
                              >
                                {durationStr}
                              </span>
                            )}

                            <span
                              className="text-[11px] font-extrabold px-2.5 py-0.5 rounded border uppercase tracking-wider"
                              style={{
                                backgroundColor: categoryColor,
                                color: '#000000',
                                borderColor: activeTheme.border,
                              }}
                            >
                              {evt.category || 'Event'}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            {isSelectedToday && (
                              <span
                                className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-lg border flex items-center gap-1.5 ${
                                  lifecycle === 'NOW'
                                    ? 'bg-amber-400 text-black border-black animate-pulse font-black'
                                    : lifecycle === 'FINISHED'
                                    ? 'bg-neutral-500/20 text-neutral-400'
                                    : 'bg-purple-500/20 text-purple-300'
                                }`}
                                style={{ borderColor: activeTheme.border }}
                              >
                                {lifecycle === 'NOW' && <span className="w-2 h-2 rounded-full bg-black animate-ping" />}
                                <span>{lifecycle === 'NOW' ? 'NOW ACTIVE' : lifecycle}</span>
                              </span>
                            )}

                            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onEditEvent?.(evt);
                                }}
                                className="p-1.5 rounded-lg border hover:bg-surface-container transition-colors cursor-pointer"
                                style={{ borderColor: activeTheme.border }}
                                title="Edit event"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteEvent(evt.id);
                                }}
                                className="p-1.5 rounded-lg border hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer"
                                style={{ borderColor: activeTheme.border }}
                                title="Delete event"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Title & Notes */}
                        <div className="pl-2 space-y-1">
                          <h4 className="font-headline font-extrabold text-base md:text-lg">
                            {evt.title}
                          </h4>
                          {evt.description && (
                            <p className="text-xs font-medium leading-relaxed" style={{ color: activeTheme.textSecondary }}>
                              {evt.description}
                            </p>
                          )}
                        </div>

                        {/* Reminders & Link Actions */}
                        <div className="flex flex-wrap items-center justify-between gap-2 pl-2 pt-2 border-t" style={{ borderColor: activeTheme.outlineVariant + '30' }}>
                          <div>
                            {evt.reminderEnabled ? (
                              <span className="text-[11px] font-bold flex items-center gap-1.5 text-emerald-400">
                                <Bell className="w-3.5 h-3.5" />
                                <span>{evt.reminderLeadTime || 10}m before ({evt.reminderRepeatCount || 3} alerts)</span>
                              </span>
                            ) : (
                              <span className="text-[11px] font-medium" style={{ color: activeTheme.textMuted }}>
                                No reminders configured
                              </span>
                            )}
                          </div>

                          {evt.url && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenContestUrl(evt.url);
                              }}
                              className="px-3.5 py-1.5 rounded-xl border-2 text-xs font-bold flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
                              style={{
                                backgroundColor: activeTheme.secondaryContainer,
                                color: activeTheme.onSecondaryContainer,
                                borderColor: activeTheme.border,
                              }}
                            >
                              <span>Launch Link</span>
                              <ExternalLink className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </article>
                    );
                  })}

                  {selectedDateEvents.length === 0 && (
                    <div
                      className="py-16 text-center border-2 border-dashed rounded-2xl space-y-3"
                      style={{
                        borderColor: activeTheme.outlineVariant + '60',
                        color: activeTheme.textMuted,
                      }}
                    >
                      <CalendarIcon className="w-8 h-8 mx-auto opacity-40" />
                      <div>
                        <h4 className="font-headline font-bold text-sm">No Events Scheduled</h4>
                        <p className="text-xs mt-1">There are no events on the schedule for {formattedSelectedDateHeader}.</p>
                      </div>
                      <button
                        onClick={onOpenAddEventModal}
                        className="px-4 py-2 rounded-xl border-2 font-bold text-xs inline-flex items-center gap-1.5 hover:scale-105 transition-all cursor-pointer"
                        style={{
                          backgroundColor: activeTheme.primary,
                          color: activeTheme.onPrimary,
                          borderColor: activeTheme.border,
                        }}
                      >
                        <Plus className="w-4 h-4" />
                        <span>Create First Event</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
};
