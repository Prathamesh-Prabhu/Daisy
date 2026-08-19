import React, { useState, useMemo } from 'react';
import {
  Task,
  CalendarEvent,
  DailyTemplate,
} from '../../../../shared/types';
import {
  getCurrentAndNextEvent,
  filterActiveAndUpcomingEvents,
  formatEventTimeString,
  shiftDays,
  parseLocalDate,
} from '../../../../shared/calendarUtils';
import { ThemeTokens } from '../../theme';
import { useCurrentTime } from '../../services/useCurrentTime';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Check,
  Trash2,
  ExternalLink,
  Clock,
  Timer,
  CheckSquare,
  RotateCcw,
  Repeat,
  Calendar as CalendarIcon,
} from 'lucide-react';

interface DailyPlanningViewProps {
  selectedDate: string;
  onSelectDate: (date: string) => void;
  tasks: Task[];
  events: CalendarEvent[];
  activeTemplate: DailyTemplate;
  onToggleTask: (id: string) => Promise<void>;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  onDeleteEvent: (id: string) => Promise<void>;
  onOpenAddModal: (mode: 'intent' | 'event' | 'task') => void;
  onEditEvent?: (event: CalendarEvent) => void;
  activeTheme: ThemeTokens;
}

export const DailyPlanningView: React.FC<DailyPlanningViewProps> = ({
  selectedDate,
  onSelectDate,
  tasks,
  events,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onDeleteEvent,
  onOpenAddModal,
  onEditEvent,
  activeTheme,
}) => {
  const [newTaskInput, setNewTaskInput] = useState('');
  const { currentTime, todayStr } = useCurrentTime(1000);

  const isSelectedToday = selectedDate === todayStr;

  const formattedDateTitle = useMemo(() => {
    const dateObj = parseLocalDate(selectedDate);
    return dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    });
  }, [selectedDate]);

  // Date Navigation Handlers
  const handlePrevDay = () => {
    onSelectDate(shiftDays(selectedDate, -1));
  };

  const handleNextDay = () => {
    onSelectDate(shiftDays(selectedDate, 1));
  };

  const handleToday = () => {
    onSelectDate(todayStr);
  };

  const handleAddTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskInput.trim()) return;

    const title = newTaskInput.trim();
    setNewTaskInput('');

    await onAddTask({
      title,
      date: selectedDate,
      completed: false,
      priority: 'medium',
      position: tasks.length,
      isTemplateTask: false,
    });
  };

  // Live real-time derived NOW / NEXT status and active/upcoming filtered events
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

  const handleOpenContestUrl = async (url?: string) => {
    if (!url || !window.daisyAPI) return;
    await window.daisyAPI.openExternalUrl(url);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* 1. Header & Day Navigation */}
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
              Daily Overview
            </span>
          </div>
          <h1 className="font-headline font-extrabold text-2xl md:text-3xl mt-1 tracking-tight">
            {formattedDateTitle}
          </h1>
        </div>

        {/* Date Switcher Controls */}
        <div className="flex items-center gap-2">
          <div
            className="flex items-center rounded-xl border-2 p-1 gap-1"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
            }}
          >
            <button
              onClick={handlePrevDay}
              className="p-1.5 rounded-lg hover:bg-surface-container-high transition-colors cursor-pointer"
              title="Previous Day"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {!isSelectedToday ? (
              <button
                onClick={handleToday}
                className="px-3 py-1 font-bold text-xs rounded-lg hover:opacity-80 transition-opacity flex items-center gap-1 cursor-pointer"
                style={{
                  backgroundColor: activeTheme.secondaryContainer,
                  color: activeTheme.onSecondaryContainer,
                }}
              >
                <RotateCcw className="w-3 h-3" />
                <span>Today</span>
              </button>
            ) : (
              <span className="font-bold text-xs px-3 min-w-[70px] text-center">
                Today
              </span>
            )}

            <button
              onClick={handleNextDay}
              className="p-1.5 rounded-lg hover:bg-surface-container-high transition-colors cursor-pointer"
              title="Next Day"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => onOpenAddModal('intent')}
            className="px-4 py-2.5 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            style={{
              backgroundColor: activeTheme.primary,
              color: activeTheme.onPrimary,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Schedule</span>
          </button>
        </div>
      </div>

      {/* 2. Top Summary Hero Cards */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Schedule NOW / NEXT Card (8 cols) */}
        <div
          className="md:col-span-8 p-5 md:p-6 rounded-2xl border-2 flex flex-col justify-between"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
            boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
          }}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{
                  backgroundColor: currentNextStatus.status === 'CURRENT' ? activeTheme.primary : activeTheme.tertiary,
                }}
              />
              <span className="font-headline font-bold text-xs uppercase tracking-wider">
                {currentNextStatus.status === 'CURRENT' ? 'NOW ACTIVE' : currentNextStatus.status === 'NEXT' ? 'NEXT UPCOMING' : 'UPCOMING SCHEDULE'}
              </span>
            </div>

            {currentNextStatus.timeLabel && (
              <span
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1.5 animate-fade-in"
                style={{
                  backgroundColor: currentNextStatus.status === 'CURRENT' ? activeTheme.primaryContainer : activeTheme.tertiaryContainer,
                  color: currentNextStatus.status === 'CURRENT' ? activeTheme.onPrimaryContainer : activeTheme.tertiary,
                  borderColor: activeTheme.border,
                }}
              >
                <Timer className="w-3.5 h-3.5" />
                <span>{currentNextStatus.timeLabel}</span>
              </span>
            )}
          </div>

          <div className="my-4">
            {isSelectedToday && currentNextStatus.activeEvent ? (
              <div className="space-y-2 animate-fade-in">
                <h3 className="font-headline font-extrabold text-lg md:text-xl">
                  {currentNextStatus.activeEvent.title}
                </h3>
                <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: activeTheme.textSecondary }}>
                  <Clock className="w-4 h-4" />
                  <span>{formatEventTimeString(currentNextStatus.activeEvent)}</span>
                  <span>·</span>
                  <span className="px-2 py-0.5 rounded border text-[10px]" style={{ borderColor: activeTheme.border }}>
                    {currentNextStatus.activeEvent.category || 'Event'}
                  </span>
                </div>
                {currentNextStatus.activeEvent.url && (
                  <button
                    onClick={() => handleOpenContestUrl(currentNextStatus.activeEvent?.url)}
                    className="mt-2 px-3.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 hover:opacity-80 cursor-pointer"
                    style={{
                      backgroundColor: activeTheme.secondaryContainer,
                      color: activeTheme.onSecondaryContainer,
                      borderColor: activeTheme.border,
                    }}
                  >
                    <span>Open Link</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ) : visibleEvents.length > 0 ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="font-headline font-bold text-sm md:text-base">
                    {visibleEvents[0].title}
                  </h3>
                  <span className="text-xs font-semibold" style={{ color: activeTheme.textSecondary }}>
                    {formatEventTimeString(visibleEvents[0])}
                  </span>
                </div>
                {visibleEvents.length > 1 && (
                  <p className="text-xs font-semibold" style={{ color: activeTheme.primary }}>
                    +{visibleEvents.length - 1} more upcoming event{visibleEvents.length > 2 ? 's' : ''}
                  </p>
                )}
              </div>
            ) : (
              <div className="py-2 text-center text-xs font-semibold" style={{ color: activeTheme.textMuted }}>
                {isSelectedToday ? 'No upcoming events for the rest of today.' : `No events scheduled for ${selectedDate}.`}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between pt-2 border-t text-xs font-bold" style={{ borderColor: activeTheme.outlineVariant + '30' }}>
            <span style={{ color: activeTheme.textSecondary }}>
              {visibleEvents.length} Event{visibleEvents.length === 1 ? '' : 's'} {isSelectedToday ? 'Upcoming/Active' : 'on Schedule'}
            </span>
            <button
              onClick={() => onOpenAddModal('event')}
              className="text-xs font-bold hover:underline cursor-pointer"
              style={{ color: activeTheme.primary }}
            >
              + Add Event
            </button>
          </div>
        </div>

        {/* Task Progress Card (4 cols) */}
        <div
          className="md:col-span-4 p-5 rounded-2xl border-2 flex flex-col justify-between"
          style={{
            backgroundColor: activeTheme.surfaceContainerHigh,
            borderColor: activeTheme.border,
            boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
          }}
        >
          <div className="flex items-center justify-between">
            <span className="font-headline font-bold text-xs uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
              Daily Progress
            </span>
            <span className="font-mono font-bold text-xs" style={{ color: activeTheme.primary }}>
              {completedCount} / {tasks.length} Done
            </span>
          </div>

          <div className="my-3">
            <div className="flex items-baseline gap-2">
              <span className="font-headline font-black text-3xl md:text-4xl tracking-tight">
                {progressPercent}%
              </span>
              <span className="text-xs font-semibold" style={{ color: activeTheme.textSecondary }}>
                completed
              </span>
            </div>

            <div
              className="w-full h-3 rounded-full border-2 overflow-hidden mt-3"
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
          </div>

          <p className="text-[11px] font-medium" style={{ color: activeTheme.textMuted }}>
            {tasks.length === 0
              ? 'No tasks for this day.'
              : completedCount === tasks.length
              ? 'All daily tasks completed! 🎉'
              : `${tasks.length - completedCount} task${tasks.length - completedCount === 1 ? '' : 's'} remaining.`}
          </p>
        </div>
      </div>

      {/* 3. Tasks List */}
      <div
        className="p-5 md:p-6 rounded-2xl border-2 space-y-4"
        style={{
          backgroundColor: activeTheme.surfaceContainer,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
        }}
      >
        <div className="flex items-center justify-between pb-3 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4" style={{ color: activeTheme.primary }} />
            <h2 className="font-headline font-bold text-base">Tasks</h2>
          </div>
          <span className="text-xs font-mono font-semibold" style={{ color: activeTheme.textMuted }}>
            {tasks.length} total
          </span>
        </div>

        {/* Quick Add Task Input */}
        <form onSubmit={handleAddTaskSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={newTaskInput}
            onChange={(e) => setNewTaskInput(e.target.value)}
            placeholder="Add a task for today..."
            className="flex-1 px-4 py-2.5 rounded-xl border-2 font-semibold text-xs outline-none"
            style={{
              backgroundColor: activeTheme.surfaceContainerLowest,
              borderColor: activeTheme.border,
            }}
          />
          <button
            type="submit"
            disabled={!newTaskInput.trim()}
            className="px-5 py-2.5 rounded-xl border-2 font-bold text-xs flex items-center gap-1 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all cursor-pointer shrink-0"
            style={{
              backgroundColor: activeTheme.primary,
              color: activeTheme.onPrimary,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
            }}
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        </form>

        {/* Tasks List */}
        <div className="space-y-2.5 pt-1">
          {tasks.map((t) => (
            <div
              key={t.id}
              onClick={() => onToggleTask(t.id)}
              className="p-3.5 rounded-xl border-2 flex items-center justify-between gap-3 transition-all hover:translate-x-1 cursor-pointer group"
              style={{
                backgroundColor: activeTheme.surfaceContainerLowest,
                borderColor: activeTheme.border,
                opacity: t.completed ? 0.6 : 1,
              }}
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors"
                  style={{
                    borderColor: activeTheme.border,
                    backgroundColor: t.completed ? activeTheme.primary : 'transparent',
                    color: activeTheme.onPrimary,
                  }}
                >
                  {t.completed && <Check className="w-3 h-3 stroke-[3]" />}
                </div>

                <span
                  className={`font-semibold text-xs truncate ${
                    t.completed ? 'line-through' : ''
                  }`}
                  style={{
                    color: t.completed ? activeTheme.textMuted : activeTheme.textPrimary,
                  }}
                >
                  {t.title}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {t.isTemplateTask && (
                  <span
                    className="text-[9px] font-bold px-1.5 py-0.5 rounded border flex items-center gap-0.5"
                    style={{
                      backgroundColor: activeTheme.primaryContainer,
                      color: activeTheme.onPrimaryContainer,
                      borderColor: activeTheme.border,
                    }}
                    title="Daily recurring template task"
                  >
                    <Repeat className="w-2.5 h-2.5" />
                    <span>Daily</span>
                  </span>
                )}

                <span
                  className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded border ${
                    t.priority === 'high'
                      ? 'bg-red-500/20 text-red-400'
                      : t.priority === 'medium'
                      ? 'bg-amber-500/20 text-amber-400'
                      : 'bg-green-500/20 text-green-400'
                  }`}
                  style={{ borderColor: activeTheme.border }}
                >
                  {t.priority}
                </span>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteTask(t.id);
                  }}
                  className="p-1 rounded hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  title="Delete task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {tasks.length === 0 && (
            <div
              className="py-6 text-center text-xs font-medium border border-dashed rounded-xl"
              style={{
                borderColor: activeTheme.outlineVariant + '60',
                color: activeTheme.textMuted,
              }}
            >
              No tasks for this date. Use the input above or press Ctrl + Space.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
