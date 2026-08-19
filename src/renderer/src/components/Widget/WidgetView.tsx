import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Task, CalendarEvent, AppSettings, WidgetSize, NotificationPayload } from '../../../../shared/types';
import {
  getCurrentAndNextEvent,
  filterActiveAndUpcomingEvents,
  formatEventTimeString,
  shiftDays,
  parseLocalDate,
} from '../../../../shared/calendarUtils';
import { getTheme, ThemeTokens } from '../../theme';
import { DaisyLogo } from '../Common/DaisyLogo';
import { CalendarPopover } from '../Calendar/CalendarPopover';
import { audioService } from '../../services/audioService';
import { useCurrentTime } from '../../services/useCurrentTime';
import {
  Check,
  Plus,
  Maximize2,
  MoreVertical,
  Calendar as CalendarIcon,
  Clock,
  Pin,
  ExternalLink,
  Timer,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
} from 'lucide-react';

export const WidgetView: React.FC = () => {
  const { currentTime, todayStr } = useCurrentTime(1000);
  const [selectedDate, setSelectedDate] = useState<string>(() => todayStr);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [allEvents, setAllEvents] = useState<CalendarEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showCalendarPopover, setShowCalendarPopover] = useState(false);
  const [showQuickAddTask, setShowQuickAddTask] = useState(false);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');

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

  const isSelectedToday = selectedDate === todayStr;

  const formattedDate = useMemo(() => {
    const dateObj = parseLocalDate(selectedDate);
    const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
    const day = dateObj.getDate();
    return isSelectedToday ? `Today — ${month} ${day}` : `${weekday}, ${month} ${day}`;
  }, [selectedDate, isSelectedToday]);

  const loadData = useCallback(async () => {
    try {
      if (window.daisyAPI) {
        const [fetchedTasks, fetchedAllTasks, fetchedEvents, fetchedAllEvents, fetchedSettings] = await Promise.all([
          window.daisyAPI.getTasks(selectedDate),
          window.daisyAPI.getAllTasks?.() || window.daisyAPI.getTasks(selectedDate),
          window.daisyAPI.getCalendarEvents(selectedDate),
          window.daisyAPI.getAllCalendarEvents(),
          window.daisyAPI.getSettings(),
        ]);
        setTasks(fetchedTasks || []);
        setAllTasks(fetchedAllTasks || []);
        setEvents(fetchedEvents || []);
        setAllEvents(fetchedAllEvents || []);
        setSettings(fetchedSettings);
      }
    } catch (err) {
      console.error('Failed to fetch widget data:', err);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();
    if (window.daisyAPI?.onStateUpdate) {
      const cleanup = window.daisyAPI.onStateUpdate(() => {
        loadData();
      });
      return cleanup;
    }
  }, [loadData]);

  useEffect(() => {
    if (window.daisyAPI?.onNotificationTriggered) {
      const cleanup = window.daisyAPI.onNotificationTriggered((payload: NotificationPayload) => {
        if (payload.soundEnabled) {
          audioService.playSound(payload.soundProfile || 'chime');
        }
      });
      return cleanup;
    }
  }, []);

  // Global Keyboard Shortcut: Ctrl + Space in widget window
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        window.daisyAPI?.triggerCommandPalette?.();
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Day Navigation Handlers
  const handlePrevDay = () => {
    setSelectedDate((curr) => shiftDays(curr, -1));
  };

  const handleNextDay = () => {
    setSelectedDate((curr) => shiftDays(curr, 1));
  };

  const handleJumpToToday = () => {
    setSelectedDate(todayStr);
  };

  // Task Operations
  const handleToggleTask = async (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    if (window.daisyAPI) {
      await window.daisyAPI.toggleTask(id);
    }
  };

  const handleCreateQuickTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTaskTitle.trim()) return;

    const title = quickTaskTitle.trim();
    setQuickTaskTitle('');
    setShowQuickAddTask(false);

    if (window.daisyAPI) {
      await window.daisyAPI.addTask({
        title,
        date: selectedDate,
        completed: false,
        priority: 'medium',
        position: tasks.length,
        isTemplateTask: false,
      });
      loadData();
    }
  };

  const handleOpenContestUrl = async (url?: string) => {
    if (!url || !window.daisyAPI) return;
    await window.daisyAPI.openExternalUrl(url);
  };

  const handleOpenMain = (tab?: string) => {
    if (window.daisyAPI?.openMainWindow) {
      window.daisyAPI.openMainWindow(tab);
    }
  };

  const handleSetSize = async (size: WidgetSize) => {
    setSettings((prev) => (prev ? { ...prev, widgetSize: size } : null));
    if (window.daisyAPI?.setWidgetSize) {
      await window.daisyAPI.setWidgetSize(size);
    }
    setShowMenu(false);
  };

  const handleToggleAlwaysOnTop = async () => {
    if (window.daisyAPI && settings) {
      const newFlag = !settings.alwaysOnTop;
      await window.daisyAPI.setAlwaysOnTop(newFlag);
      setSettings((prev) => (prev ? { ...prev, alwaysOnTop: newFlag } : null));
    }
    setShowMenu(false);
  };

  // Real-time dynamic NOW / NEXT status and active event filtering based on 1-second system clock
  const currentNextStatus = useMemo(() => {
    return getCurrentAndNextEvent(events, currentTime, selectedDate);
  }, [events, currentTime, selectedDate]);

  const visibleEvents = useMemo(() => {
    return filterActiveAndUpcomingEvents(events, currentTime, selectedDate);
  }, [events, currentTime, selectedDate]);

  const completedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const progressPercent = useMemo(
    () => (tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0),
    [tasks, completedCount]
  );

  return (
    <div
      className="w-full h-full flex flex-col justify-between overflow-hidden select-none border-2 box-border transition-colors duration-150 relative font-sans"
      style={{
        backgroundColor: activeTheme.surface,
        borderColor: activeTheme.border,
        color: activeTheme.textPrimary,
      }}
    >
      {/* 1. Draggable Header Container */}
      <header
        className="px-3 py-2 flex items-center justify-between border-b-2 cursor-grab active:cursor-grabbing shrink-0 z-20"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.border,
          WebkitAppRegion: 'drag',
        } as React.CSSProperties}
      >
        {/* Left Side: Brand Logo & Name */}
        <div className="flex items-center gap-1.5 min-w-0 select-none">
          <DaisyLogo size={18} />
          <span className="font-headline font-bold text-xs tracking-tight" style={{ color: activeTheme.primary }}>
            Daisy
          </span>
        </div>

        {/* Center: Day Navigation */}
        <div
          className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg border text-[11px] font-bold select-none"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
            WebkitAppRegion: 'no-drag',
          } as React.CSSProperties}
        >
          <button
            onClick={handlePrevDay}
            className="p-0.5 rounded hover:bg-surface-container hover:scale-110 active:scale-95 transition-all cursor-pointer"
            title="Previous Day"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>

          <span className="px-1 text-[10px] font-extrabold truncate max-w-[100px]">
            {formattedDate}
          </span>

          <button
            onClick={handleNextDay}
            className="p-0.5 rounded hover:bg-surface-container hover:scale-110 active:scale-95 transition-all cursor-pointer"
            title="Next Day"
          >
            <ChevronRight className="w-3 h-3" />
          </button>

          {!isSelectedToday && (
            <button
              onClick={handleJumpToToday}
              className="ml-0.5 p-0.5 rounded hover:bg-surface-container hover:scale-110 active:scale-95 text-[9px] cursor-pointer"
              title="Return to Today"
              style={{ color: activeTheme.primary }}
            >
              <RotateCcw className="w-2.5 h-2.5" />
            </button>
          )}
        </div>

        {/* Right Side: Window & Menu Controls */}
        <div
          className="flex items-center gap-1 select-none"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <button
            onClick={() => handleOpenMain()}
            className="p-1 rounded-lg hover:bg-surface-container hover:scale-110 active:scale-95 transition-all cursor-pointer"
            style={{ color: activeTheme.textSecondary }}
            title="Open Main Workspace"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setShowMenu((prev) => !prev)}
            className="p-1 rounded-lg hover:bg-surface-container hover:scale-110 active:scale-95 transition-all cursor-pointer"
            style={{ color: activeTheme.textSecondary }}
            title="Widget Options"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* 2. Scrollable Body Content (Flexible layout) */}
      <main className="flex-1 min-h-0 overflow-y-auto px-3.5 py-3 space-y-3.5">
        {/* SCHEDULE Section */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-extrabold tracking-wider uppercase" style={{ color: activeTheme.textMuted }}>
              {isSelectedToday ? 'SCHEDULE (TODAY)' : `SCHEDULE (${formattedDate})`}
            </h2>
            {currentNextStatus.timeLabel && (
              <span
                className="text-[9px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-1 animate-fade-in"
                style={{
                  backgroundColor: currentNextStatus.status === 'CURRENT' ? activeTheme.primaryContainer : activeTheme.tertiaryContainer,
                  color: currentNextStatus.status === 'CURRENT' ? activeTheme.onPrimaryContainer : activeTheme.tertiary,
                  borderColor: activeTheme.border,
                }}
              >
                <Timer className="w-2.5 h-2.5" />
                <span>{currentNextStatus.timeLabel}</span>
              </span>
            )}
          </div>

          <div
            className="p-3 rounded-2xl border-2 space-y-2 relative overflow-hidden transition-all"
            style={{
              backgroundColor: activeTheme.surfaceContainerHigh,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
            }}
          >
            {isSelectedToday && currentNextStatus.activeEvent ? (
              <div className="space-y-2 relative z-10 animate-fade-in">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-2 h-2 rounded-full ${currentNextStatus.status === 'CURRENT' ? 'animate-pulse' : ''}`}
                        style={{ backgroundColor: currentNextStatus.status === 'CURRENT' ? activeTheme.primary : activeTheme.tertiary }}
                      />
                      <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: currentNextStatus.status === 'CURRENT' ? activeTheme.primary : activeTheme.tertiary }}>
                        {currentNextStatus.status === 'CURRENT' ? 'NOW' : 'NEXT'}
                      </span>
                    </div>
                    <div className="font-headline font-bold text-sm truncate">
                      {currentNextStatus.activeEvent.title}
                    </div>
                  </div>

                  <div className="flex items-center gap-1 text-[11px] font-mono shrink-0" style={{ color: activeTheme.textSecondary }}>
                    <Clock className="w-3 h-3" />
                    <span>{formatEventTimeString(currentNextStatus.activeEvent)}</span>
                  </div>
                </div>

                {currentNextStatus.activeEvent.url && (
                  <button
                    onClick={() => handleOpenContestUrl(currentNextStatus.activeEvent?.url)}
                    className="w-full py-1.5 rounded-lg border-2 font-bold text-[11px] flex items-center justify-center gap-1.5 hover:scale-[1.01] transition-all cursor-pointer"
                    style={{
                      backgroundColor: activeTheme.secondaryContainer,
                      color: activeTheme.onSecondaryContainer,
                      borderColor: activeTheme.border,
                    }}
                  >
                    <span>Launch Link</span>
                    <ExternalLink className="w-3 h-3" />
                  </button>
                )}
              </div>
            ) : visibleEvents.length > 0 ? (
              <div className="relative z-10 space-y-1.5">
                <div className="font-headline font-bold text-xs">
                  {visibleEvents[0].title}
                </div>
                <div className="flex items-center justify-between text-[11px]" style={{ color: activeTheme.textSecondary }}>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>{formatEventTimeString(visibleEvents[0])}</span>
                  </span>
                  {visibleEvents.length > 1 && (
                    <span className="text-[10px] font-bold" style={{ color: activeTheme.primary }}>
                      +{visibleEvents.length - 1} more
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="py-1 text-center relative z-10 space-y-0.5">
                <div className="font-headline font-bold text-xs">No upcoming events</div>
                <div className="text-[10px]" style={{ color: activeTheme.textMuted }}>
                  {isSelectedToday ? 'Schedule is clear for the rest of today' : `No events for ${formattedDate}`}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* PLAN Section */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-extrabold tracking-wider uppercase" style={{ color: activeTheme.textMuted }}>
              {isSelectedToday ? "TODAY'S PLAN" : `PLAN (${formattedDate})`}
            </h2>
            <span className="text-[10px] font-bold" style={{ color: activeTheme.textMuted }}>
              {completedCount} / {tasks.length}
            </span>
          </div>

          {/* Progress Bar */}
          <div
            className="w-full h-2 rounded-full border-2 overflow-hidden"
            style={{
              backgroundColor: activeTheme.surfaceContainerLowest,
              borderColor: activeTheme.border,
            }}
          >
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progressPercent}%`,
                backgroundColor: activeTheme.primary,
              }}
            />
          </div>

          {/* Events Agenda items (Active / Upcoming) */}
          {visibleEvents.length > 0 && (
            <div className="space-y-1.5">
              {visibleEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center gap-2 p-2 rounded-xl border-2 text-xs relative overflow-hidden"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerHigh,
                    borderColor: activeTheme.border,
                  }}
                >
                  <div
                    className="w-1.5 absolute left-0 top-0 bottom-0"
                    style={{ backgroundColor: activeTheme.categoryColors[evt.category || 'Other'] || activeTheme.tertiary }}
                  />
                  <span
                    className="font-bold text-[10px] px-1.5 py-0.5 rounded border ml-1"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerLowest,
                      borderColor: activeTheme.border,
                    }}
                  >
                    {evt.startTime || 'All Day'}
                  </span>
                  <span className="font-semibold text-xs flex-1 truncate">{evt.title}</span>
                  {evt.url && (
                    <button
                      onClick={() => handleOpenContestUrl(evt.url)}
                      className="p-1 rounded hover:opacity-80 cursor-pointer"
                      title="Open link"
                    >
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Task List */}
          <div className="space-y-1.5">
            {tasks.length === 0 && visibleEvents.length === 0 ? (
              <div
                className="p-3.5 rounded-xl border-2 text-center text-xs"
                style={{
                  backgroundColor: activeTheme.surfaceContainer,
                  borderColor: activeTheme.border,
                  color: activeTheme.textMuted,
                }}
              >
                No tasks for today
              </div>
            ) : (
              tasks.map((t) => (
                <div
                  key={t.id}
                  onClick={() => handleToggleTask(t.id)}
                  className="flex items-center p-2.5 rounded-xl border-2 transition-all hover:translate-x-0.5 cursor-pointer"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerLowest,
                    borderColor: activeTheme.border,
                    opacity: t.completed ? 0.6 : 1,
                  }}
                >
                  <div
                    className="w-4 h-4 rounded-full border-2 flex items-center justify-center mr-2.5 shrink-0"
                    style={{
                      borderColor: activeTheme.border,
                      backgroundColor: t.completed ? activeTheme.primary : 'transparent',
                      color: activeTheme.onPrimary,
                    }}
                  >
                    {t.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>

                  <span
                    className={`text-xs flex-1 truncate font-semibold ${
                      t.completed ? 'line-through' : ''
                    }`}
                    style={{
                      color: t.completed ? activeTheme.textMuted : activeTheme.textPrimary,
                    }}
                  >
                    {t.title}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* 3. Bottom Action Bar */}
      <nav
        className="h-11 border-t-2 shrink-0 flex justify-around items-center px-3 z-20"
        style={{
          backgroundColor: activeTheme.surfaceContainer,
          borderColor: activeTheme.border,
        }}
      >
        <button
          onClick={() => setShowCalendarPopover(true)}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <CalendarIcon className="w-3.5 h-3.5" />
          <span className="text-[9px] font-bold">Calendar</span>
        </button>

        <button
          onClick={() => setShowQuickAddTask(true)}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <CheckSquare className="w-3.5 h-3.5" />
          <span className="text-[9px] font-bold">+ Task</span>
        </button>

        <button
          onClick={() => handleOpenMain('calendar:add-event')}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-[9px] font-bold">+ Event</span>
        </button>
      </nav>

      {/* Quick Task Creation Modal */}
      {showQuickAddTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-black/60 backdrop-blur-xs">
          <form
            onSubmit={handleCreateQuickTask}
            className="w-full rounded-2xl border-2 p-4 space-y-3 animate-slide-up shadow-2xl"
            style={{
              backgroundColor: activeTheme.surface,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
            }}
          >
            <div className="flex items-center justify-between">
              <span className="font-headline font-bold text-xs">Quick Add Task</span>
              <button
                type="button"
                onClick={() => setShowQuickAddTask(false)}
                className="p-1 rounded hover:bg-surface-container cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <input
              type="text"
              autoFocus
              value={quickTaskTitle}
              onChange={(e) => setQuickTaskTitle(e.target.value)}
              placeholder="Task name (e.g. Finish DBMS assignment)..."
              className="w-full px-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
              style={{
                backgroundColor: activeTheme.surfaceContainerLowest,
                borderColor: activeTheme.border,
              }}
            />

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowQuickAddTask(false)}
                className="px-3 py-1.5 text-xs font-bold hover:opacity-80 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!quickTaskTitle.trim()}
                className="px-4 py-1.5 rounded-lg border-2 font-bold text-xs hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer"
                style={{
                  backgroundColor: activeTheme.primary,
                  color: activeTheme.onPrimary,
                  borderColor: activeTheme.border,
                }}
              >
                Add Task
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Three-Dot Settings Menu Overlay */}
      {showMenu && (
        <div
          className="fixed inset-0 z-50 pointer-events-auto select-none"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <div className="absolute inset-0" onClick={() => setShowMenu(false)} />

          <div
            className="absolute right-3 top-10 w-56 rounded-2xl border-2 p-2 shadow-2xl flex flex-col gap-1 text-xs animate-fade-in"
            style={{
              backgroundColor: activeTheme.surfaceContainerHigh,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
              color: activeTheme.textPrimary,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-2.5 pt-1 pb-0.5 font-extrabold text-[9px] uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
              Widget Dimensions
            </div>
            <button
              onClick={() => handleSetSize('compact')}
              className="w-full h-8 px-2.5 rounded-lg border hover:bg-surface-container flex items-center justify-between transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
            >
              <span className="font-semibold">Compact (300×420)</span>
              {settings?.widgetSize === 'compact' && <Check className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => handleSetSize('standard')}
              className="w-full h-8 px-2.5 rounded-lg border hover:bg-surface-container flex items-center justify-between transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
            >
              <span className="font-semibold">Standard (340×520)</span>
              {settings?.widgetSize === 'standard' && <Check className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => handleSetSize('large')}
              className="w-full h-8 px-2.5 rounded-lg border hover:bg-surface-container flex items-center justify-between transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
            >
              <span className="font-semibold">Large (380×640)</span>
              {settings?.widgetSize === 'large' && <Check className="w-3.5 h-3.5" />}
            </button>

            <div className="my-1 border-t-2" style={{ borderColor: activeTheme.outlineVariant + '40' }} />

            <button
              onClick={handleToggleAlwaysOnTop}
              className="w-full h-8 px-2.5 rounded-lg border hover:bg-surface-container flex items-center justify-between transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
            >
              <div className="flex items-center gap-2">
                <Pin className="w-3 h-3" />
                <span className="font-semibold">Always on Top</span>
              </div>
              {settings?.alwaysOnTop && <Check className="w-3.5 h-3.5" />}
            </button>

            <button
              onClick={() => {
                setShowMenu(false);
                handleOpenMain('settings');
              }}
              className="w-full h-8 px-2.5 rounded-lg border hover:bg-surface-container flex items-center gap-2 transition-colors cursor-pointer"
              style={{ borderColor: activeTheme.border }}
            >
              <span className="font-semibold">Workspace Settings...</span>
            </button>
          </div>
        </div>
      )}

      {/* Calendar Mini Popover */}
      {showCalendarPopover && (
        <CalendarPopover
          selectedDate={selectedDate}
          onSelectDate={(d) => {
            setSelectedDate(d);
            setShowCalendarPopover(false);
          }}
          onClose={() => setShowCalendarPopover(false)}
          onOpenFullCalendar={() => {
            setShowCalendarPopover(false);
            handleOpenMain('calendar');
          }}
          activeTheme={activeTheme}
          tasks={allTasks}
          events={allEvents}
        />
      )}
    </div>
  );
};
