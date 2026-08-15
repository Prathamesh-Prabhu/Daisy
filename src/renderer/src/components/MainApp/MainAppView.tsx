import React, { useState, useEffect, useMemo } from 'react';
import {
  Task,
  CalendarEvent,
  AppSettings,
  ThemeId,
  EventCategory,
  Priority,
} from '../../../../shared/types';
import {
  getCurrentAndNextEvent,
  formatEventTimeString,
} from '../../../../shared/calendarUtils';
import { getTheme, THEMES, ThemeTokens } from '../../theme';
import { DaisyLogo } from '../Common/DaisyLogo';
import { CalendarPopover } from '../Calendar/CalendarPopover';
import { AddEventModal } from '../Calendar/AddEventModal';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckSquare,
  Settings as SettingsIcon,
  Plus,
  ChevronLeft,
  ChevronRight,
  Check,
  Trash2,
  X,
  Minus,
  Square,
  Tag,
  Trophy,
  BookOpen,
  GraduationCap,
  Bell,
  User,
  ExternalLink,
  Palette,
  Timer,
  CheckCircle2,
} from 'lucide-react';

export const MainAppView: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>(
    () => new Date().toISOString().split('T')[0]
  );
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [activeTab, setActiveTab] = useState<'daily' | 'settings'>('daily');

  // Modals & Popovers
  const [showCalendarPopover, setShowCalendarPopover] = useState(false);
  const [addModalMode, setAddModalMode] = useState<'intent' | 'event' | 'task' | null>(null);
  const [isAddingInlineTask, setIsAddingInlineTask] = useState(false);
  const [inlineTaskTitle, setInlineTaskTitle] = useState('');

  const activeTheme: ThemeTokens = getTheme(settings?.theme);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const formattedDateTitle = useMemo(() => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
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
      console.error('Failed to fetch MainApp data:', err);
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

  // Date Navigation
  const handlePrevDay = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d - 1);
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    setSelectedDate(`${dt.getFullYear()}-${mm}-${dd}`);
  };

  const handleNextDay = () => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d + 1);
    const mm = String(dt.getMonth() + 1).padStart(2, '0');
    const dd = String(dt.getDate()).padStart(2, '0');
    setSelectedDate(`${dt.getFullYear()}-${mm}-${dd}`);
  };

  const handleToday = () => {
    setSelectedDate(todayStr);
  };

  // Task Actions
  const handleToggleTask = async (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    if (window.daisyAPI) {
      await window.daisyAPI.toggleTask(id);
    }
  };

  const handleAddInlineTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inlineTaskTitle.trim() || !window.daisyAPI) return;
    const title = inlineTaskTitle.trim();
    setInlineTaskTitle('');
    setIsAddingInlineTask(false);

    const created = await window.daisyAPI.addTask({
      title,
      date: selectedDate,
      completed: false,
      priority: 'medium',
      position: tasks.length,
    });
    setTasks((prev) => [...prev, created]);
  };

  const handleDeleteTask = async (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
    if (window.daisyAPI) {
      await window.daisyAPI.deleteTask(id);
    }
  };

  // Event Actions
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

  const handleDeleteEvent = async (id: string) => {
    if (window.daisyAPI) {
      await window.daisyAPI.deleteCalendarEvent(id);
      loadData();
    }
  };

  const handleOpenContestUrl = async (url?: string) => {
    if (!url || !window.daisyAPI) return;
    await window.daisyAPI.openExternalUrl(url);
  };

  const handleSelectTheme = async (themeId: ThemeId) => {
    if (!window.daisyAPI) return;
    const updated = await window.daisyAPI.saveSettings({ theme: themeId });
    setSettings(updated);
  };

  const handleToggleLaunchOnStartup = async () => {
    if (!window.daisyAPI || !settings) return;
    const nextVal = !(settings.launchOnStartup ?? true);
    const updated = await window.daisyAPI.saveSettings({ launchOnStartup: nextVal });
    setSettings(updated);
  };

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
      className={`h-screen w-screen flex flex-col overflow-hidden select-none font-sans ${activeTheme.glassBlur || ''}`}
      style={{
        backgroundColor: activeTheme.bg,
        color: activeTheme.textPrimary,
      }}
    >
      {/* Top App Bar Header */}
      <header
        className="h-14 shrink-0 flex items-center justify-between px-6 border-b cursor-grab active:cursor-grabbing z-20"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.outlineVariant + '40',
          WebkitAppRegion: 'drag',
        } as React.CSSProperties}
      >
        {/* Brand & Date Navigation */}
        <div className="flex items-center gap-3" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <div className="flex items-center gap-2 mr-2">
            <DaisyLogo size={24} />
            <span
              className="font-bold text-base tracking-tight"
              style={{ color: activeTheme.primary }}
            >
              Daisy
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={handlePrevDay}
              className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={handleToday}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold hover:opacity-80 transition-opacity"
              style={{
                backgroundColor: activeTheme.accentSoft,
                color: activeTheme.primary,
              }}
            >
              Today
            </button>
            <button
              onClick={handleNextDay}
              className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <span className="font-semibold text-sm ml-1">{formattedDateTitle}</span>
          </div>
        </div>

        {/* Action Controls & Window Controls */}
        <div className="flex items-center gap-2" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
          <button
            onClick={() => setShowCalendarPopover(true)}
            className="p-2 rounded-full hover:bg-surface-container-high transition-colors flex items-center justify-center"
            title="Open Calendar"
          >
            <CalendarIcon className="w-4 h-4" />
          </button>

          <button
            onClick={() => setActiveTab(activeTab === 'settings' ? 'daily' : 'settings')}
            className="p-2 rounded-full hover:bg-surface-container-high transition-colors flex items-center justify-center"
            title="Appearance & Settings"
          >
            <Palette className="w-4 h-4" />
          </button>

          <button
            onClick={() => setAddModalMode('intent')}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-white flex items-center gap-1 shadow-sm hover:opacity-90 transition-opacity"
            style={{ backgroundColor: activeTheme.primary }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </button>

          {/* Window Control Chrome */}
          <div className="flex items-center gap-0.5 border-l pl-2 ml-1" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
            <button
              onClick={() => window.daisyAPI?.minimizeMainWindow()}
              className="p-1.5 rounded-lg hover:bg-surface-container-high transition-colors"
              title="Minimize"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => window.daisyAPI?.maximizeMainWindow()}
              className="p-1.5 rounded-lg hover:bg-surface-container-high transition-colors"
              title="Maximize / Restore"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => window.daisyAPI?.closeMainWindow()}
              className="p-1.5 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
              title="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Canvas Scroll Area */}
      <main className="flex-1 overflow-y-auto px-8 py-6 pb-20 max-w-3xl w-full mx-auto space-y-6">
        {activeTab === 'daily' && (
          <>
            {/* NEXT / NOW Section (Bento Grid Style) */}
            <section className="space-y-2">
              <h2
                className="text-[10px] font-bold tracking-wider uppercase"
                style={{ color: activeTheme.textMuted }}
              >
                {currentNextStatus.status === 'CURRENT' ? 'NOW' : 'NEXT'}
              </h2>

              <div
                className="p-4 rounded-xl border relative overflow-hidden group shadow-sm transition-all"
                style={{
                  backgroundColor: activeTheme.surfaceContainer,
                  borderColor: activeTheme.outlineVariant + '30',
                }}
              >
                {/* Radial ambient glow */}
                <div
                  className="absolute -right-4 -top-4 w-28 h-28 rounded-full blur-xl pointer-events-none transition-all duration-500"
                  style={{ backgroundColor: activeTheme.primary + '20' }}
                />

                {currentNextStatus.status !== 'NONE' && currentNextStatus.activeEvent ? (
                  <div className="relative z-10 space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="flex flex-col">
                        <span className="font-bold text-base">
                          {currentNextStatus.activeEvent.title}
                        </span>
                        <div className="flex items-center gap-1.5 mt-1 text-xs" style={{ color: activeTheme.textSecondary }}>
                          <Clock className="w-3.5 h-3.5" style={{ color: activeTheme.tertiary }} />
                          <span>{formatEventTimeString(currentNextStatus.activeEvent)}</span>
                        </div>
                      </div>

                      <div
                        className="px-2.5 py-1 rounded font-semibold text-xs flex items-center gap-1"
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
                        className="w-full py-2 rounded-lg font-bold text-xs text-white shadow-sm flex items-center justify-center gap-1.5 hover:brightness-95 transition-all cursor-pointer"
                        style={{ backgroundColor: activeTheme.primary }}
                      >
                        <span>[ Open Contest</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>]</span>
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="py-2 text-center relative z-10 space-y-1">
                    <div className="font-semibold text-xs">No upcoming events 🌼</div>
                    <div className="text-[11px]" style={{ color: activeTheme.textMuted }}>
                      Your schedule is clear for today
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* TODAY'S PLAN Section */}
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2
                  className="text-[10px] font-bold tracking-wider uppercase"
                  style={{ color: activeTheme.textMuted }}
                >
                  TODAY'S PLAN
                </h2>
                <span className="text-[11px]" style={{ color: activeTheme.textMuted }}>
                  {completedCount} / {tasks.length} complete
                </span>
              </div>

              {/* Horizontal Progress Meter */}
              <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: activeTheme.surfaceContainerHigh }}>
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${progressPercent}%`,
                    backgroundColor: activeTheme.primary,
                  }}
                />
              </div>

              {/* Chronological Unified Feed */}
              <div className="space-y-2 pt-1">
                {/* Events in Today's Plan */}
                {events.map((evt) => (
                  <div
                    key={evt.id}
                    className="flex items-start gap-3 p-3.5 rounded-xl border relative overflow-hidden transition-all group"
                    style={{
                      backgroundColor: evt.category === 'Contest' ? activeTheme.surfaceContainer : activeTheme.surfaceContainerLowest,
                      borderColor: activeTheme.outlineVariant + '40',
                    }}
                  >
                    {/* Left category accent bar */}
                    <div
                      className="absolute left-0 top-0 bottom-0 w-1"
                      style={{ backgroundColor: activeTheme.categoryColors[evt.category || 'Other'] || activeTheme.tertiary }}
                    />

                    {/* Time Chip */}
                    <div className="mt-0.5 pl-1.5">
                      <span
                        className="text-[10px] font-bold px-2 py-1 rounded-md"
                        style={{
                          backgroundColor: activeTheme.surfaceContainer,
                          color: activeTheme.textSecondary,
                        }}
                      >
                        {evt.startTime || 'All-Day'}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-xs leading-tight">{evt.title}</h3>
                      <div className="flex items-center gap-1 mt-1 text-[11px]" style={{ color: activeTheme.textMuted }}>
                        <span className="font-medium">{evt.category || 'Event'}</span>
                        {evt.description && <span>· {evt.description}</span>}
                      </div>

                      {evt.url && (
                        <button
                          onClick={() => handleOpenContestUrl(evt.url)}
                          className="inline-flex items-center gap-1 mt-2 text-xs font-semibold px-2.5 py-1 rounded-md hover:opacity-80 transition-opacity"
                          style={{
                            backgroundColor: activeTheme.accentSoft,
                            color: activeTheme.primary,
                          }}
                        >
                          <span>Open Contest</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>

                    <button
                      onClick={() => handleDeleteEvent(evt.id)}
                      className="p-1 rounded-full text-on-surface-variant hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {/* Tasks in Today's Plan */}
                {tasks.map((t) => (
                  <div
                    key={t.id}
                    className="flex items-center p-3 rounded-lg border border-transparent hover:border-outline-variant/30 transition-colors group cursor-pointer"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerLowest,
                      opacity: t.completed ? 0.6 : 1,
                    }}
                    onClick={() => handleToggleTask(t.id)}
                  >
                    {/* 20px Circular Checkbox */}
                    <div
                      className="w-5 h-5 rounded-full border-2 flex items-center justify-center mr-3 transition-colors shrink-0"
                      style={{
                        borderColor: t.completed ? activeTheme.primary : activeTheme.textMuted,
                        backgroundColor: t.completed ? activeTheme.primary : 'transparent',
                        color: activeTheme.onPrimary,
                      }}
                    >
                      {t.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>

                    <span
                      className={`text-xs flex-1 ${
                        t.completed ? 'line-through' : 'font-medium'
                      }`}
                      style={{
                        color: t.completed ? activeTheme.textMuted : activeTheme.textPrimary,
                      }}
                    >
                      {t.title}
                    </span>

                    <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: activeTheme.tertiary }} />

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteTask(t.id);
                      }}
                      className="p-1 rounded-full opacity-0 group-hover:opacity-100 hover:text-red-500 transition-opacity"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}

                {events.length === 0 && tasks.length === 0 && (
                  <div
                    className="p-8 rounded-xl border text-center text-xs space-y-1"
                    style={{
                      backgroundColor: activeTheme.surfaceContainer,
                      borderColor: activeTheme.outlineVariant + '30',
                      color: activeTheme.textMuted,
                    }}
                  >
                    <div>No items scheduled for this date.</div>
                    <div>Click + Add below to add a task or schedule an event!</div>
                  </div>
                )}
              </div>
            </section>
          </>
        )}

        {/* Settings View */}
        {activeTab === 'settings' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="font-bold text-lg">Settings</h1>
                <p className="text-xs" style={{ color: activeTheme.textSecondary }}>
                  Customize your workspace appearance.
                </p>
              </div>
              <button
                onClick={() => setActiveTab('daily')}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border hover:opacity-80"
                style={{ borderColor: activeTheme.outlineVariant }}
              >
                Back to Plan
              </button>
            </div>

            {/* Theme Grid */}
            <div className="grid grid-cols-2 gap-4">
              {(Object.keys(THEMES) as ThemeId[]).map((tId) => {
                const t = THEMES[tId];
                const isSelected = settings?.theme === tId;
                return (
                  <button
                    key={tId}
                    onClick={() => handleSelectTheme(tId)}
                    className={`flex flex-col gap-2.5 p-3.5 rounded-xl border text-left transition-all hover:scale-[1.01] cursor-pointer relative overflow-hidden ${
                      isSelected ? 'border-2 shadow-sm' : ''
                    }`}
                    style={{
                      backgroundColor: t.surface,
                      borderColor: isSelected ? t.primary : t.outlineVariant + '60',
                      color: t.textPrimary,
                    }}
                  >
                    {isSelected && (
                      <div className="absolute top-2.5 right-2.5 z-10" style={{ color: t.primary }}>
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                    )}
                    <div
                      className="w-full h-20 rounded-lg p-2 flex flex-col justify-between border"
                      style={{ backgroundColor: t.bg, borderColor: t.border }}
                    >
                      <div className="w-full h-5 rounded px-2 flex items-center" style={{ backgroundColor: t.surfaceContainer }}>
                        <div className="w-12 h-1.5 rounded-full" style={{ backgroundColor: t.primary }} />
                      </div>
                      <div className="w-3/4 h-6 rounded shadow-sm border px-2 flex items-center" style={{ backgroundColor: t.surfaceContainerLowest, borderColor: t.border }}>
                        <div className="w-2 h-2 rounded-full mr-2" style={{ backgroundColor: t.tertiary }} />
                        <div className="w-16 h-1 rounded" style={{ backgroundColor: t.textMuted }} />
                      </div>
                    </div>
                    <div>
                      <div className="font-bold text-xs">{t.name}</div>
                      <div className="text-[11px] leading-tight mt-0.5" style={{ color: t.textSecondary }}>
                        {t.description}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Startup Configuration */}
            <div
              className="p-4 rounded-xl border flex items-center justify-between"
              style={{
                backgroundColor: activeTheme.surfaceContainer,
                borderColor: activeTheme.outlineVariant + '40',
              }}
            >
              <div className="space-y-0.5">
                <div className="font-bold text-xs">Start Daisy with Windows</div>
                <div className="text-[11px]" style={{ color: activeTheme.textSecondary }}>
                  Launch the Daisy widget automatically when you sign in.
                </div>
              </div>
              <button
                onClick={handleToggleLaunchOnStartup}
                className="px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer flex items-center gap-1.5"
                style={{
                  backgroundColor: (settings?.launchOnStartup ?? true)
                    ? activeTheme.primary
                    : activeTheme.surfaceContainerHigh,
                  color: (settings?.launchOnStartup ?? true)
                    ? activeTheme.onPrimary
                    : activeTheme.textMuted,
                }}
              >
                {(settings?.launchOnStartup ?? true) ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>ON</span>
                  </>
                ) : (
                  <span>OFF</span>
                )}
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Bottom Action Bar */}
      <nav
        className="h-12 border-t fixed bottom-0 w-full z-30 flex justify-around items-center px-4"
        style={{
          backgroundColor: activeTheme.surfaceContainer,
          borderColor: activeTheme.outlineVariant + '40',
        }}
      >
        <button
          onClick={() => setShowCalendarPopover(true)}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <CalendarIcon className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] font-semibold">Calendar</span>
        </button>

        <button
          onClick={() => setAddModalMode('task')}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <CheckSquare className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] font-semibold">+ Task</span>
        </button>

        <button
          onClick={() => setAddModalMode('event')}
          className="flex flex-col items-center justify-center hover:opacity-80 transition-all flex-1 h-full cursor-pointer"
          style={{ color: activeTheme.textSecondary }}
        >
          <Plus className="w-4 h-4 mb-0.5" />
          <span className="text-[10px] font-semibold">+ Event</span>
        </button>
      </nav>

      {/* Popovers & Modals */}
      {showCalendarPopover && (
        <CalendarPopover
          selectedDate={selectedDate}
          onSelectDate={(d) => setSelectedDate(d)}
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
