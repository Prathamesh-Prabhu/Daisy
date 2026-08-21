import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Task, CalendarEvent, AppSettings, NotificationPayload } from '../../../../shared/types';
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
  Minimize2,
  Calendar as CalendarIcon,
  Clock,
  Pin,
  ExternalLink,
  Timer,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  X,
  MoreVertical,
} from 'lucide-react';

export const WidgetView: React.FC = () => {
  const { currentTime, todayStr } = useCurrentTime(1000);
  const [selectedDate, setSelectedDate] = useState<string>(() => todayStr);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [allEvents, setAllEvents] = useState<CalendarEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isCompact, setIsCompact] = useState<boolean>(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showCalendarPopover, setShowCalendarPopover] = useState(false);
  const [showQuickAddTask, setShowQuickAddTask] = useState(false);
  const [quickTaskTitle, setQuickTaskTitle] = useState('');

  // Drag tracking state for compact mode
  const dragRef = useRef<{
    startX: number;
    startY: number;
    lastX: number;
    lastY: number;
    isDown: boolean;
    moved: boolean;
  }>({
    startX: 0,
    startY: 0,
    lastX: 0,
    lastY: 0,
    isDown: false,
    moved: false,
  });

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
    return isSelectedToday ? `Today, ${month} ${day}` : `${weekday}, ${month} ${day}`;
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
        if (fetchedSettings?.widgetMode) {
          setIsCompact(fetchedSettings.widgetMode === 'compact');
        }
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

  // Listen for mode changes from main process
  useEffect(() => {
    if (window.daisyAPI?.onWidgetModeChanged) {
      const cleanup = window.daisyAPI.onWidgetModeChanged((mode) => {
        setIsCompact(mode === 'compact');
      });
      return cleanup;
    }
  }, []);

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

  // Mode Switch Handlers
  const handleEnterCompact = async () => {
    setShowMenu(false);
    setIsCompact(true);
    if (window.daisyAPI?.setWidgetCompact) {
      await window.daisyAPI.setWidgetCompact(true);
    }
  };

  const handleRestoreFull = async () => {
    setIsCompact(false);
    if (window.daisyAPI?.setWidgetCompact) {
      await window.daisyAPI.setWidgetCompact(false);
    }
  };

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

  const handleToggleAlwaysOnTop = async () => {
    if (window.daisyAPI && settings) {
      const newFlag = !settings.alwaysOnTop;
      await window.daisyAPI.setAlwaysOnTop(newFlag);
      setSettings((prev) => (prev ? { ...prev, alwaysOnTop: newFlag } : null));
    }
    setShowMenu(false);
  };

  // Compact Mode Pointer / Drag Handling
  const handlePointerDown = (e: React.PointerEvent) => {
    dragRef.current = {
      startX: e.screenX,
      startY: e.screenY,
      lastX: e.screenX,
      lastY: e.screenY,
      isDown: true,
      moved: false,
    };
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.isDown) return;
    const dist = Math.hypot(e.screenX - dragRef.current.startX, e.screenY - dragRef.current.startY);
    if (dist > 3) {
      dragRef.current.moved = true;
      const dx = e.screenX - dragRef.current.lastX;
      const dy = e.screenY - dragRef.current.lastY;
      dragRef.current.lastX = e.screenX;
      dragRef.current.lastY = e.screenY;
      if (dx !== 0 || dy !== 0) {
        window.daisyAPI?.moveWidgetBy?.(dx, dy);
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragRef.current.isDown) return;
    const moved = dragRef.current.moved;
    dragRef.current.isDown = false;
    try {
      (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}

    // If mouse was not dragged, restore full widget
    if (!moved) {
      handleRestoreFull();
    }
  };

  // Real-time dynamic NOW / NEXT status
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

  // ----------------------------------------------------
  // COMPACT DAISY MODE VIEW (48x48 / 52x52)
  // ----------------------------------------------------
  if (isCompact) {
    return (
      <div
        className="w-full h-full flex items-center justify-center select-none overflow-hidden bg-transparent p-0 m-0"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        title="Daisy — Click to expand full widget, drag to move"
        style={{ cursor: 'pointer', WebkitAppRegion: 'no-drag' } as React.CSSProperties}
      >
        <div
          className="w-11 h-11 rounded-full border-2 flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95 shadow-md select-none"
          style={{
            backgroundColor: activeTheme.surface,
            borderColor: activeTheme.border,
            boxShadow: activeTheme.isDark
              ? '2px 2px 0px 0px #ffffff'
              : '2px 2px 0px 0px #000000',
          }}
        >
          <DaisyLogo size={24} />
        </div>
      </div>
    );
  }

  // ----------------------------------------------------
  // FULL WIDGET VIEW (User-Resizable with Mouse)
  // ----------------------------------------------------
  return (
    <div
      className="w-full h-full flex flex-col justify-between overflow-hidden select-none border-2 box-border transition-colors duration-150 relative font-sans rounded-2xl"
      style={{
        backgroundColor: activeTheme.surface,
        borderColor: activeTheme.border,
        color: activeTheme.textPrimary,
      }}
    >
      {/* 1. Draggable Header Container (Non-colliding responsive layout) */}
      <header
        className="px-3 py-2 flex items-center justify-between border-b-2 cursor-grab active:cursor-grabbing shrink-0 z-20 gap-1.5"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.border,
          WebkitAppRegion: 'drag',
        } as React.CSSProperties}
      >
        {/* Left Side: Brand Logo & Name (Fixed / No Clipping / Never Overlaps) */}
        <div className="flex items-center gap-1.5 shrink-0 select-none min-w-fit">
          <DaisyLogo size={18} />
          <span className="font-headline font-extrabold text-xs tracking-tight shrink-0" style={{ color: activeTheme.primary }}>
            Daisy
          </span>
        </div>

        {/* Center: Clean Day Navigation (Responsive flex-1, never overflows) */}
        <div
          className="flex items-center gap-0.5 px-1 py-0.5 rounded-lg border text-[10px] font-bold select-none min-w-0 max-w-[140px] flex-1 justify-between mx-1"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
            WebkitAppRegion: 'no-drag',
          } as React.CSSProperties}
        >
          <button
            onClick={handlePrevDay}
            className="p-0.5 rounded hover:bg-surface-container active:scale-95 transition-all cursor-pointer shrink-0"
            title="Previous Day"
          >
            <ChevronLeft className="w-3 h-3" />
          </button>

          <span className="px-1 font-extrabold truncate text-center min-w-0 flex-1">
            {formattedDate}
          </span>

          <button
            onClick={handleNextDay}
            className="p-0.5 rounded hover:bg-surface-container active:scale-95 transition-all cursor-pointer shrink-0"
            title="Next Day"
          >
            <ChevronRight className="w-3 h-3" />
          </button>

          {!isSelectedToday && (
            <button
              onClick={handleJumpToToday}
              className="p-0.5 rounded hover:bg-surface-container active:scale-95 text-[9px] cursor-pointer shrink-0"
              title="Return to Today"
              style={{ color: activeTheme.primary }}
            >
              <RotateCcw className="w-2.5 h-2.5" />
            </button>
          )}
        </div>

        {/* Right Side: Window Action Controls (No Cross button) */}
        <div
          className="flex items-center gap-1 shrink-0 select-none"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          {/* Compact / Minimize to Daisy button */}
          <button
            onClick={handleEnterCompact}
            className="p-1 rounded-lg hover:bg-surface-container hover:scale-110 active:scale-95 transition-all cursor-pointer"
            style={{ color: activeTheme.textSecondary }}
            title="Minimize to Compact Daisy"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>

          {/* Open Main Workspace */}
          <button
            onClick={() => handleOpenMain()}
            className="p-1 rounded-lg hover:bg-surface-container hover:scale-110 active:scale-95 transition-all cursor-pointer"
            style={{ color: activeTheme.textSecondary }}
            title="Open Main Workspace"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>

          {/* Quick Options Menu */}
          <button
            onClick={() => setShowMenu((prev) => !prev)}
            className="p-1 rounded-lg hover:bg-surface-container hover:scale-110 active:scale-95 transition-all cursor-pointer"
            style={{ color: activeTheme.textSecondary }}
            title="Options"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* 2. Scrollable Body Content (Fluid Responsive Layout) */}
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
                  <div className="space-y-0.5 min-w-0 flex-1">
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
                    {evt.category || 'Event'}
                  </span>
                  <span className="font-semibold truncate flex-1">{evt.title}</span>
                  <span className="text-[10px] font-mono shrink-0" style={{ color: activeTheme.textSecondary }}>
                    {formatEventTimeString(evt)}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Tasks List */}
          <div className="space-y-1.5">
            {tasks.length === 0 ? (
              <div
                className="py-4 text-center rounded-2xl border-2 text-xs"
                style={{
                  backgroundColor: activeTheme.surfaceContainerLowest,
                  borderColor: activeTheme.border,
                  color: activeTheme.textMuted,
                }}
              >
                No tasks planned for {isSelectedToday ? 'today' : formattedDate}
              </div>
            ) : (
              tasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => handleToggleTask(task.id)}
                  className={`flex items-center gap-2.5 p-2 rounded-xl border-2 transition-all cursor-pointer ${
                    task.completed ? 'opacity-50' : 'hover:scale-[1.01]'
                  }`}
                  style={{
                    backgroundColor: task.completed
                      ? activeTheme.surfaceContainerLowest
                      : activeTheme.surfaceContainerHigh,
                    borderColor: activeTheme.border,
                  }}
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleTask(task.id);
                    }}
                    className="w-4 h-4 rounded border-2 flex items-center justify-center shrink-0 transition-colors"
                    style={{
                      backgroundColor: task.completed ? activeTheme.primary : 'transparent',
                      borderColor: activeTheme.border,
                    }}
                  >
                    {task.completed && (
                      <Check className="w-3 h-3 stroke-[3]" style={{ color: activeTheme.onPrimary }} />
                    )}
                  </button>

                  <span
                    className={`text-xs font-semibold truncate flex-1 ${
                      task.completed ? 'line-through' : ''
                    }`}
                    style={{
                      color: task.completed ? activeTheme.textMuted : activeTheme.textPrimary,
                    }}
                  >
                    {task.title}
                  </span>

                  {task.priority === 'high' && !task.completed && (
                    <span
                      className="text-[9px] font-extrabold px-1 py-0.5 rounded border shrink-0"
                      style={{
                        backgroundColor: '#ef444420',
                        color: '#ef4444',
                        borderColor: '#ef4444',
                      }}
                    >
                      HIGH
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* 3. Bottom Action Bar */}
      <nav
        className="px-3 py-2 border-t-2 flex items-center justify-between shrink-0 select-none z-20 gap-2"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.border,
        }}
      >
        <button
          onClick={() => setShowCalendarPopover((prev) => !prev)}
          className="flex items-center gap-1 px-2 py-1 rounded-lg border hover:bg-surface-container hover:scale-105 active:scale-95 transition-all cursor-pointer shrink-0"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
            color: activeTheme.textPrimary,
          }}
          title="Pick Date"
        >
          <CalendarIcon className="w-3.5 h-3.5" />
          <span className="text-[10px] font-bold">Calendar</span>
        </button>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => setShowQuickAddTask(true)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border-2 font-bold text-[10px] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            style={{
              backgroundColor: activeTheme.primary,
              color: activeTheme.onPrimary,
              borderColor: activeTheme.border,
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Task</span>
          </button>

          <button
            onClick={() => handleOpenMain('calendar:add-event')}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg border-2 font-bold text-[10px] hover:scale-105 active:scale-95 transition-all cursor-pointer"
            style={{
              backgroundColor: activeTheme.secondaryContainer,
              color: activeTheme.onSecondaryContainer,
              borderColor: activeTheme.border,
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Event</span>
          </button>
        </div>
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

      {/* Simplified Widget Options Menu Overlay */}
      {showMenu && (
        <div
          className="fixed inset-0 z-50 pointer-events-auto select-none"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          <div className="absolute inset-0" onClick={() => setShowMenu(false)} />

          <div
            className="absolute right-3 top-10 w-52 rounded-2xl border-2 p-2 shadow-2xl flex flex-col gap-1 text-xs animate-fade-in"
            style={{
              backgroundColor: activeTheme.surfaceContainerHigh,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
              color: activeTheme.textPrimary,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Switch to Compact Mode Button */}
            <button
              onClick={handleEnterCompact}
              className="w-full h-8 px-2.5 rounded-lg border hover:bg-surface-container flex items-center justify-between transition-colors cursor-pointer font-bold"
              style={{
                backgroundColor: activeTheme.primaryContainer,
                color: activeTheme.onPrimaryContainer,
                borderColor: activeTheme.border,
              }}
            >
              <div className="flex items-center gap-2">
                <Minimize2 className="w-3.5 h-3.5" />
                <span>Compact Daisy Mode</span>
              </div>
              <span className="text-[10px]">🌼</span>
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
