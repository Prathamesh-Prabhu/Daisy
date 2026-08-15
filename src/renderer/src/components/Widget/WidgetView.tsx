import React, { useState, useEffect, useMemo } from 'react';
import { Task, CalendarEvent, AppSettings, WidgetSize, EventCategory } from '../../../../shared/types';
import { getCurrentAndNextEvent, formatEventTimeString } from '../../../../shared/calendarUtils';
import { getTheme, ThemeTokens } from '../../theme';
import { DaisyLogo } from '../Common/DaisyLogo';
import { CalendarPopover } from '../Calendar/CalendarPopover';
import { AddEventModal } from '../Calendar/AddEventModal';
import {
  Check,
  Plus,
  Maximize2,
  MoreVertical,
  Calendar as CalendarIcon,
  Clock,
  Pin,
  X,
  ExternalLink,
  Timer,
  CheckSquare,
  Palette,
} from 'lucide-react';

export const WidgetView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(
    () => new Date().toISOString().split('T')[0]
  );
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [showMenu, setShowMenu] = useState(false);
  const [showCalendarPopover, setShowCalendarPopover] = useState(false);
  const [addModalMode, setAddModalMode] = useState<'intent' | 'event' | 'task' | null>(null);
  const [loading, setLoading] = useState(true);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);
  const activeTheme: ThemeTokens = getTheme(settings?.theme);

  const isSelectedToday = selectedDate === todayStr;

  const formattedDate = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const weekday = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
    const month = dateObj.toLocaleDateString('en-US', { month: 'short' });
    const day = dateObj.getDate();
    return `${weekday}, ${month} ${day}`;
  }, [selectedDate]);

  const loadData = async () => {
    try {
      if (window.daisyAPI) {
        const [fetchedTasks, fetchedEvents, fetchedSettings] = await Promise.all([
          window.daisyAPI.getTasks(selectedDate),
          window.daisyAPI.getCalendarEvents(selectedDate),
          window.daisyAPI.getSettings(),
        ]);
        setTasks(fetchedTasks);
        setEvents(fetchedEvents);
        setSettings(fetchedSettings);
      }
    } catch (err) {
      console.error('Failed to fetch widget data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    if (window.daisyAPI?.onStateUpdate) {
      const cleanup = window.daisyAPI.onStateUpdate(() => {
        loadData();
      });
      return cleanup;
    }
  }, [selectedDate]);

  const handleToggleTask = async (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    if (window.daisyAPI) {
      await window.daisyAPI.toggleTask(id);
    }
  };

  const handleSaveEvent = async (
    eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    if (window.daisyAPI) {
      await window.daisyAPI.addCalendarEvent(eventData);
      loadData();
    }
  };

  const handleSaveTask = async (
    taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    if (window.daisyAPI) {
      const created = await window.daisyAPI.addTask(taskData);
      setTasks((prev) => [...prev, created]);
    }
  };

  const handleOpenContestUrl = async (url?: string) => {
    if (!url || !window.daisyAPI) return;
    await window.daisyAPI.openExternalUrl(url);
  };

  const handleOpenMain = () => {
    if (window.daisyAPI?.openMainWindow) {
      window.daisyAPI.openMainWindow();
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

  // Three-dot menu 100% opaque elevated surface background across all themes
  const menuBg = useMemo(() => {
    if (activeTheme.id === 'glass') return '#141418';
    if (activeTheme.id === 'daisy') return '#FFF8EF';
    if (activeTheme.id === 'light') return '#FFFFFF';
    if (activeTheme.id === 'dark') return '#1E1E22';
    if (activeTheme.id === 'focus') return '#1A2925';
    if (activeTheme.id === 'midnight') return '#1E293B';
    return activeTheme.surfaceContainerHighest;
  }, [activeTheme]);

  const currentNextStatus = useMemo(() => {
    return getCurrentAndNextEvent(events);
  }, [events]);

  const completedCount = useMemo(() => tasks.filter((t) => t.completed).length, [tasks]);
  const progressPercent = useMemo(
    () => (tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0),
    [tasks, completedCount]
  );

  return (
    <div
      className={`h-screen w-screen flex flex-col justify-between overflow-hidden select-none border shadow-2xl transition-colors duration-200 relative ${activeTheme.glassBlur || ''}`}
      style={{
        backgroundColor: activeTheme.surface,
        borderColor: activeTheme.outlineVariant + '40',
        color: activeTheme.textPrimary,
      }}
    >
      {/* 1. Draggable Header */}
      <header
        className="px-3.5 py-2.5 flex items-center justify-between border-b cursor-grab active:cursor-grabbing shrink-0 z-20"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.outlineVariant + '30',
          WebkitAppRegion: 'drag',
        } as React.CSSProperties}
      >
        <div className="flex items-center gap-1.5 min-w-0" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <DaisyLogo size={18} />
          <span className="font-bold text-xs" style={{ color: activeTheme.primary }}>
            Daisy
          </span>
          <span className="text-[11px] font-semibold truncate" style={{ color: activeTheme.textSecondary }}>
            {formattedDate}
          </span>
          {!isSelectedToday && (
            <button
              onClick={() => setSelectedDate(todayStr)}
              className="px-1.5 py-0.5 text-[9px] font-bold rounded hover:opacity-80 transition-opacity ml-0.5"
              style={{
                backgroundColor: activeTheme.accentSoft,
                color: activeTheme.primary,
              }}
              title="Jump to Today"
            >
              Today
            </button>
          )}
        </div>

        {/* Non-draggable Controls */}
        <div className="flex items-center gap-1" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <button
            onClick={() => setShowCalendarPopover(true)}
            className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors"
            title="Open Calendar"
          >
            <CalendarIcon className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleOpenMain}
            className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors"
            title="Open Main Window"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors"
            title="Widget Options"
          >
            <MoreVertical className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* 2. Main Body Content Area */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 pb-14 z-10">
        {/* NEXT / NOW Section */}
        <section className="space-y-1.5">
          <h2 className="text-[10px] font-bold tracking-wider uppercase" style={{ color: activeTheme.textMuted }}>
            {currentNextStatus.status === 'CURRENT' ? 'NOW' : 'NEXT'}
          </h2>

          <div
            className="p-3 rounded-xl border relative overflow-hidden group shadow-sm transition-all"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.outlineVariant + '30',
            }}
          >
            {/* Ambient radial blur */}
            <div
              className="absolute -right-4 -top-4 w-24 h-24 rounded-full blur-xl pointer-events-none"
              style={{ backgroundColor: activeTheme.primary + '20' }}
            />

            {currentNextStatus.status !== 'NONE' && currentNextStatus.activeEvent ? (
              <div className="relative z-10 space-y-2">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col">
                    <span className="font-bold text-xs line-clamp-1">
                      {currentNextStatus.activeEvent.title}
                    </span>
                    <div className="flex items-center gap-1 mt-0.5 text-[11px]" style={{ color: activeTheme.textSecondary }}>
                      <Clock className="w-3.5 h-3.5" style={{ color: activeTheme.tertiary }} />
                      <span>{formatEventTimeString(currentNextStatus.activeEvent)}</span>
                    </div>
                  </div>

                  <div
                    className="px-2 py-0.5 rounded font-semibold text-[10px] flex items-center gap-1"
                    style={{
                      backgroundColor: activeTheme.tertiaryContainer,
                      color: activeTheme.tertiary,
                    }}
                  >
                    <Timer className="w-3.5 h-3.5" />
                    <span>{currentNextStatus.timeLabel}</span>
                  </div>
                </div>

                {currentNextStatus.activeEvent.url && (
                  <button
                    onClick={() => handleOpenContestUrl(currentNextStatus.activeEvent?.url)}
                    className="w-full py-1.5 rounded-lg font-bold text-[11px] text-white shadow-sm flex items-center justify-center gap-1.5 hover:brightness-95 transition-all cursor-pointer"
                    style={{ backgroundColor: activeTheme.primary }}
                  >
                    <span>[ Open Contest</span>
                    <ExternalLink className="w-3 h-3" />
                    <span>]</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="py-1 text-center relative z-10 space-y-0.5">
                <div className="font-semibold text-xs">No upcoming events 🌼</div>
                <div className="text-[10px]" style={{ color: activeTheme.textMuted }}>
                  {isSelectedToday ? 'Schedule is clear for today' : `No events on ${formattedDate}`}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* TODAY'S PLAN Section */}
        <section className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-[10px] font-bold tracking-wider uppercase" style={{ color: activeTheme.textMuted }}>
              {isSelectedToday ? "TODAY'S PLAN" : `PLAN (${formattedDate})`}
            </h2>
            <span className="text-[10px]" style={{ color: activeTheme.textMuted }}>
              {completedCount} / {tasks.length} complete
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: activeTheme.surfaceContainerHigh }}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{
                width: `${progressPercent}%`,
                backgroundColor: activeTheme.primary,
              }}
            />
          </div>

          {/* Events on selected date */}
          {events.length > 0 && (
            <div className="space-y-1.5">
              {events.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center gap-2 p-2 rounded-lg border text-xs relative overflow-hidden"
                  style={{
                    backgroundColor: evt.category === 'Contest' ? activeTheme.surfaceContainer : activeTheme.surfaceContainerLowest,
                    borderColor: activeTheme.outlineVariant + '30',
                  }}
                >
                  <div
                    className="w-1 absolute left-0 top-0 bottom-0"
                    style={{ backgroundColor: activeTheme.categoryColors[evt.category || 'Other'] || activeTheme.tertiary }}
                  />
                  <span className="font-bold text-[10px] pl-1.5" style={{ color: activeTheme.textSecondary }}>
                    {evt.startTime || 'All Day'}
                  </span>
                  <span className="font-medium text-xs flex-1 truncate">{evt.title}</span>
                  {evt.url && (
                    <button
                      onClick={() => handleOpenContestUrl(evt.url)}
                      className="p-1 rounded hover:opacity-80"
                      title="Open Contest Link"
                      style={{ color: activeTheme.primary }}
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
            {tasks.length === 0 && events.length === 0 ? (
              <div
                className="p-3.5 rounded-xl border text-center text-xs"
                style={{
                  backgroundColor: activeTheme.surfaceContainer,
                  borderColor: activeTheme.outlineVariant + '30',
                  color: activeTheme.textMuted,
                }}
              >
                No tasks or events for {isSelectedToday ? 'today' : formattedDate}.
              </div>
            ) : (
              tasks.map((t) => (
                <div
                  key={t.id}
                  onClick={() => handleToggleTask(t.id)}
                  className="flex items-center p-2.5 rounded-lg border border-transparent hover:border-outline-variant/30 transition-colors cursor-pointer"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerLowest,
                    opacity: t.completed ? 0.6 : 1,
                  }}
                >
                  <div
                    className="w-4 h-4 rounded-full border-2 flex items-center justify-center mr-2.5 transition-colors shrink-0"
                    style={{
                      borderColor: t.completed ? activeTheme.primary : activeTheme.textMuted,
                      backgroundColor: t.completed ? activeTheme.primary : 'transparent',
                      color: activeTheme.onPrimary,
                    }}
                  >
                    {t.completed && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                  </div>

                  <span
                    className={`text-xs flex-1 truncate ${
                      t.completed ? 'line-through' : 'font-medium'
                    }`}
                    style={{
                      color: t.completed ? activeTheme.textMuted : activeTheme.textPrimary,
                    }}
                  >
                    {t.title}
                  </span>

                  <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: activeTheme.tertiary }} />
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* 3. Bottom Action Bar */}
      <nav
        className="h-11 border-t fixed bottom-0 w-full z-20 flex justify-around items-center px-3 shrink-0"
        style={{
          backgroundColor: activeTheme.surfaceContainer,
          borderColor: activeTheme.outlineVariant + '30',
        }}
      >
        <button
          onClick={() => setShowCalendarPopover(true)}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <CalendarIcon className="w-3.5 h-3.5" />
          <span className="text-[9px] font-semibold">Calendar</span>
        </button>

        <button
          onClick={() => setAddModalMode('task')}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <CheckSquare className="w-3.5 h-3.5" />
          <span className="text-[9px] font-semibold">+ Task</span>
        </button>

        <button
          onClick={() => setAddModalMode('event')}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <Plus className="w-3.5 h-3.5" />
          <span className="text-[9px] font-semibold">+ Event</span>
        </button>
      </nav>

      {/* 4. Independent Top-Level Overlay Layer for Three-Dot Menu */}
      {showMenu && (
        <div
          className="fixed inset-0 z-50 pointer-events-auto select-none"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
        >
          {/* Click-catcher backdrop */}
          <div
            className="absolute inset-0"
            onClick={() => setShowMenu(false)}
          />

          {/* Solid elevated menu container anchored top-right below header */}
          <div
            className="absolute right-3 top-10 w-56 min-w-[220px] rounded-xl border p-1.5 shadow-2xl flex flex-col gap-1 text-xs animate-[fadeIn_0.1s_ease-out]"
            style={{
              backgroundColor: menuBg,
              borderColor: activeTheme.id === 'glass' ? 'rgba(255, 255, 255, 0.2)' : activeTheme.outlineVariant,
              color: activeTheme.textPrimary,
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.1)',
              isolation: 'isolate',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="px-2.5 pt-1.5 pb-0.5 font-bold text-[9px] uppercase tracking-wider select-none shrink-0"
              style={{ color: activeTheme.textMuted }}
            >
              Widget Size
            </div>
            <button
              onClick={() => handleSetSize('compact')}
              className="w-full h-8 min-h-[32px] px-2.5 py-1.5 rounded-lg hover:bg-surface-container-high flex items-center justify-between transition-colors whitespace-nowrap shrink-0 text-left cursor-pointer"
            >
              <span className="font-medium">Compact (300×420)</span>
              {settings?.widgetSize === 'compact' && <Check className="w-3.5 h-3.5 text-amber-500 shrink-0 ml-2" />}
            </button>
            <button
              onClick={() => handleSetSize('standard')}
              className="w-full h-8 min-h-[32px] px-2.5 py-1.5 rounded-lg hover:bg-surface-container-high flex items-center justify-between transition-colors whitespace-nowrap shrink-0 text-left cursor-pointer"
            >
              <span className="font-medium">Standard (340×520)</span>
              {settings?.widgetSize === 'standard' && <Check className="w-3.5 h-3.5 text-amber-500 shrink-0 ml-2" />}
            </button>
            <button
              onClick={() => handleSetSize('large')}
              className="w-full h-8 min-h-[32px] px-2.5 py-1.5 rounded-lg hover:bg-surface-container-high flex items-center justify-between transition-colors whitespace-nowrap shrink-0 text-left cursor-pointer"
            >
              <span className="font-medium">Large (380×640)</span>
              {settings?.widgetSize === 'large' && <Check className="w-3.5 h-3.5 text-amber-500 shrink-0 ml-2" />}
            </button>
            <div className="my-1 border-t shrink-0" style={{ borderColor: activeTheme.outlineVariant + '40' }} />
            <button
              onClick={handleToggleAlwaysOnTop}
              className="w-full h-8 min-h-[32px] px-2.5 py-1.5 rounded-lg hover:bg-surface-container-high flex items-center justify-between transition-colors whitespace-nowrap shrink-0 text-left cursor-pointer"
            >
              <span className="flex items-center gap-1.5 font-medium">
                <Pin className="w-3 h-3 shrink-0" />
                <span>Always on Top</span>
              </span>
              {settings?.alwaysOnTop && <Check className="w-3.5 h-3.5 text-amber-500 shrink-0 ml-2" />}
            </button>
          </div>
        </div>
      )}

      {/* 5. Popovers & Modals */}
      {showCalendarPopover && (
        <CalendarPopover
          compact={settings?.widgetSize === 'compact'}
          selectedDate={selectedDate}
          onSelectDate={(newDateStr) => {
            setSelectedDate(newDateStr);
            setShowCalendarPopover(false);
          }}
          onClose={() => setShowCalendarPopover(false)}
          activeTheme={activeTheme}
          events={events}
          tasks={tasks}
        />
      )}

      {addModalMode && (
        <AddEventModal
          selectedDate={selectedDate}
          initialMode={addModalMode}
          onSaveEvent={handleSaveEvent}
          onSaveTask={handleSaveTask}
          onClose={() => setAddModalMode(null)}
          activeTheme={activeTheme}
        />
      )}
    </div>
  );
};
