import React, { useState, useEffect } from 'react';
import {
  X,
  Trophy,
  BookOpen,
  GraduationCap,
  Bell,
  User,
  Tag,
  ArrowLeft,
  Calendar as CalendarIcon,
  Clock,
  Link as LinkIcon,
  CheckCircle2,
  CheckSquare,
  Trash2,
} from 'lucide-react';
import { ThemeTokens } from '../../theme';
import { EventCategory, CalendarEvent, Priority, Task } from '../../../../shared/types';

interface AddEventModalProps {
  selectedDate: string;
  initialMode?: 'intent' | 'event' | 'task';
  initialEvent?: CalendarEvent | null;
  onSaveEvent: (eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onUpdateEvent?: (id: string, updates: Partial<CalendarEvent>) => Promise<void>;
  onDeleteEvent?: (id: string) => Promise<void>;
  onSaveTask?: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onClose: () => void;
  activeTheme: ThemeTokens;
}

export const AddEventModal: React.FC<AddEventModalProps> = ({
  selectedDate,
  initialMode = 'intent',
  initialEvent,
  onSaveEvent,
  onUpdateEvent,
  onDeleteEvent,
  onSaveTask,
  onClose,
  activeTheme,
}) => {
  const isEditing = Boolean(initialEvent);

  const [step, setStep] = useState<'intent' | 'category' | 'eventForm' | 'taskForm'>(() => {
    if (initialEvent) return 'eventForm';
    if (initialMode === 'intent') return 'intent';
    if (initialMode === 'task') return 'taskForm';
    return 'category';
  });

  const [category, setCategory] = useState<EventCategory>(initialEvent?.category || 'Contest');

  // Event State
  const [title, setTitle] = useState(initialEvent?.title || '');
  const [date, setDate] = useState(initialEvent?.date || selectedDate);
  const [startTime, setStartTime] = useState(initialEvent?.startTime || '20:00');
  const [endTime, setEndTime] = useState(initialEvent?.endTime || '22:00');
  const [isAllDay, setIsAllDay] = useState(initialEvent?.isAllDay || false);
  const [url, setUrl] = useState(initialEvent?.url || '');
  const [description, setDescription] = useState(initialEvent?.description || '');

  // Reminder State (Per-Event)
  const [reminderEnabled, setReminderEnabled] = useState(initialEvent?.reminderEnabled ?? true);
  const [reminderLeadTime, setReminderLeadTime] = useState(initialEvent?.reminderLeadTime ?? 10);
  const [reminderRepeatCount, setReminderRepeatCount] = useState(initialEvent?.reminderRepeatCount ?? 3);

  // Task State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<Priority>('medium');

  const [loading, setLoading] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const categories: Array<{
    id: EventCategory;
    name: string;
    description: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'Contest',
      name: 'Contest',
      description: 'Competitive programming / live rounds',
      icon: <Trophy className="w-5 h-5 text-amber-400" />,
    },
    {
      id: 'Study',
      name: 'Study',
      description: 'Study session, DSA or problem set',
      icon: <BookOpen className="w-5 h-5 text-emerald-400" />,
    },
    {
      id: 'College',
      name: 'College',
      description: 'Lecture, lab, or academic class',
      icon: <GraduationCap className="w-5 h-5 text-blue-400" />,
    },
    {
      id: 'Reminder',
      name: 'Reminder',
      description: 'Critical alert or task deadline',
      icon: <Bell className="w-5 h-5 text-purple-400" />,
    },
    {
      id: 'Personal',
      name: 'Personal',
      description: 'Personal activity or break',
      icon: <User className="w-5 h-5 text-pink-400" />,
    },
    {
      id: 'Other',
      name: 'Other',
      description: 'General scheduled item',
      icon: <Tag className="w-5 h-5 text-gray-400" />,
    },
  ];

  const handleSelectCategory = (cat: EventCategory) => {
    setCategory(cat);
    if (cat === 'Contest' && !url) {
      setUrl('https://codeforces.com/contests');
    }
    setStep('eventForm');
  };

  const handleEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setLoading(true);
    try {
      if (isEditing && initialEvent && onUpdateEvent) {
        await onUpdateEvent(initialEvent.id, {
          title: title.trim(),
          date,
          startTime: isAllDay ? undefined : startTime,
          endTime: isAllDay ? undefined : endTime,
          isAllDay,
          category,
          url: url.trim() || undefined,
          description: description.trim() || undefined,
          reminderEnabled,
          reminderLeadTime,
          reminderRepeatCount,
        });
      } else {
        await onSaveEvent({
          title: title.trim(),
          date,
          startTime: isAllDay ? undefined : startTime,
          endTime: isAllDay ? undefined : endTime,
          isAllDay,
          category,
          url: url.trim() || undefined,
          description: description.trim() || undefined,
          reminderEnabled,
          reminderLeadTime,
          reminderRepeatCount,
        });
      }
      onClose();
    } catch (err) {
      console.error('Failed to save event:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteCurrentEvent = async () => {
    if (!initialEvent || !onDeleteEvent) return;
    setLoading(true);
    try {
      await onDeleteEvent(initialEvent.id);
      onClose();
    } catch (err) {
      console.error('Failed to delete event:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim() || !onSaveTask) return;

    setLoading(true);
    try {
      await onSaveTask({
        title: taskTitle.trim(),
        date,
        completed: false,
        priority: taskPriority,
        position: 0,
      });
      onClose();
    } catch (err) {
      console.error('Failed to create task:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm select-none animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col transition-all animate-slide-up max-h-[90vh]"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.border,
          color: activeTheme.textPrimary,
          boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b-2 shrink-0"
          style={{ borderColor: activeTheme.outlineVariant + '40' }}
        >
          <div className="flex items-center gap-2">
            {!isEditing && step !== 'intent' && initialMode === 'intent' && (
              <button
                onClick={() => setStep(step === 'eventForm' ? 'category' : 'intent')}
                className="p-1 rounded-lg border hover:bg-surface-container-high transition-colors cursor-pointer"
                style={{ borderColor: activeTheme.border }}
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h3 className="font-headline font-bold text-base">
              {isEditing
                ? `Edit ${category}`
                : step === 'intent'
                ? 'Create New Item'
                : step === 'category'
                ? 'Select Category'
                : step === 'taskForm'
                ? 'Add Task'
                : `Schedule ${category}`}
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg border hover:bg-surface-container-high transition-colors cursor-pointer"
            style={{ borderColor: activeTheme.border }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-4">
          {/* STEP 1: Intent Selection */}
          {step === 'intent' && !isEditing && (
            <div className="space-y-3">
              <p className="text-xs font-semibold" style={{ color: activeTheme.textSecondary }}>
                Choose what you would like to schedule for{' '}
                <span className="font-bold font-mono">{selectedDate}</span>:
              </p>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button
                  onClick={() => setStep('category')}
                  className="p-4 rounded-xl border-2 flex flex-col items-center text-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerHigh,
                    borderColor: activeTheme.border,
                    boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center border"
                    style={{
                      backgroundColor: activeTheme.primaryContainer,
                      borderColor: activeTheme.border,
                    }}
                  >
                    <CalendarIcon className="w-5 h-5" style={{ color: activeTheme.primary }} />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-sm">Event / Schedule</h4>
                    <p className="text-[10px] mt-0.5" style={{ color: activeTheme.textMuted }}>
                      Contest, lecture, meeting, or study session
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => setStep('taskForm')}
                  className="p-4 rounded-xl border-2 flex flex-col items-center text-center gap-2.5 transition-all hover:scale-[1.02] cursor-pointer"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerHigh,
                    borderColor: activeTheme.border,
                    boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
                  }}
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center border"
                    style={{
                      backgroundColor: activeTheme.secondaryContainer,
                      borderColor: activeTheme.border,
                    }}
                  >
                    <CheckSquare className="w-5 h-5" style={{ color: activeTheme.onSecondaryContainer }} />
                  </div>
                  <div>
                    <h4 className="font-headline font-bold text-sm">Task / Action</h4>
                    <p className="text-[10px] mt-0.5" style={{ color: activeTheme.textMuted }}>
                      Checkable to-do item for your daily plan
                    </p>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Category Picker */}
          {step === 'category' && !isEditing && (
            <div className="space-y-3">
              <p className="text-xs font-semibold" style={{ color: activeTheme.textSecondary }}>
                Select an event category:
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => handleSelectCategory(cat.id)}
                    className="p-3 rounded-xl border-2 flex items-start gap-2.5 text-left transition-all hover:scale-[1.02] cursor-pointer"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerHigh,
                      borderColor: activeTheme.border,
                      boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
                    }}
                  >
                    <div className="p-1.5 rounded-lg border bg-surface shrink-0" style={{ borderColor: activeTheme.border }}>
                      {cat.icon}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs">{cat.name}</h4>
                      <p className="text-[10px] leading-tight mt-0.5" style={{ color: activeTheme.textMuted }}>
                        {cat.description}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 3: Event Form (Create or Edit) */}
          {step === 'eventForm' && (
            <form onSubmit={handleEventSubmit} className="space-y-4">
              {/* Category Selector Pill */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold transition-all cursor-pointer shrink-0 ${
                      category === cat.id ? 'scale-105' : 'opacity-60 hover:opacity-100'
                    }`}
                    style={{
                      backgroundColor: category === cat.id ? activeTheme.primary : activeTheme.surfaceContainerLowest,
                      color: category === cat.id ? activeTheme.onPrimary : activeTheme.textPrimary,
                      borderColor: activeTheme.border,
                    }}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Title Field */}
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                  Event Title *
                </label>
                <input
                  type="text"
                  required
                  autoFocus={!isEditing}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Codeforces Round #980 (Div. 2)"
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 font-semibold text-xs outline-none"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerLowest,
                    borderColor: activeTheme.border,
                  }}
                />
              </div>

              {/* Date & Time Row */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                    Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerLowest,
                      borderColor: activeTheme.border,
                    }}
                  />
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                      All Day
                    </label>
                    <input
                      type="checkbox"
                      checked={isAllDay}
                      onChange={(e) => setIsAllDay(e.target.checked)}
                      className="cursor-pointer"
                    />
                  </div>
                  {!isAllDay ? (
                    <div className="flex items-center gap-1">
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="w-1/2 px-2 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
                        style={{
                          backgroundColor: activeTheme.surfaceContainerLowest,
                          borderColor: activeTheme.border,
                        }}
                      />
                      <span className="text-xs font-bold">-</span>
                      <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="w-1/2 px-2 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
                        style={{
                          backgroundColor: activeTheme.surfaceContainerLowest,
                          borderColor: activeTheme.border,
                        }}
                      />
                    </div>
                  ) : (
                    <div className="px-3 py-2 rounded-xl border-2 text-xs font-bold text-center" style={{ backgroundColor: activeTheme.surfaceContainer, borderColor: activeTheme.border }}>
                      All Day Event
                    </div>
                  )}
                </div>
              </div>

              {/* URL Field (Especially for contests) */}
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                  Contest / Meeting Link (Optional)
                </label>
                <div className="relative">
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://codeforces.com/contest/..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerLowest,
                      borderColor: activeTheme.border,
                    }}
                  />
                  <LinkIcon className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
                </div>
              </div>

              {/* Description Notes */}
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                  Notes / Description (Optional)
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Additional event notes or guidelines..."
                  className="w-full px-3 py-2 rounded-xl border-2 font-medium text-xs outline-none resize-none"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerLowest,
                    borderColor: activeTheme.border,
                  }}
                />
              </div>

              {/* Reminder Configuration Section */}
              <div
                className="p-3 rounded-xl border-2 space-y-2.5"
                style={{
                  backgroundColor: activeTheme.surfaceContainerHigh,
                  borderColor: activeTheme.border,
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-4 h-4" style={{ color: activeTheme.primary }} />
                    <span className="text-xs font-bold">Event Reminders</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={reminderEnabled}
                    onChange={(e) => setReminderEnabled(e.target.checked)}
                    className="cursor-pointer"
                  />
                </div>

                {reminderEnabled && (
                  <div className="grid grid-cols-2 gap-2.5 pt-1 border-t" style={{ borderColor: activeTheme.outlineVariant + '30' }}>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold" style={{ color: activeTheme.textSecondary }}>
                        First Reminder
                      </label>
                      <select
                        value={reminderLeadTime}
                        onChange={(e) => setReminderLeadTime(Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg border font-semibold text-xs outline-none cursor-pointer"
                        style={{
                          backgroundColor: activeTheme.surfaceContainerLowest,
                          borderColor: activeTheme.border,
                        }}
                      >
                        <option value={5}>5m before</option>
                        <option value={10}>10m before</option>
                        <option value={15}>15m before</option>
                        <option value={30}>30m before</option>
                        <option value={60}>1h before</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold" style={{ color: activeTheme.textSecondary }}>
                        Number of Alerts
                      </label>
                      <select
                        value={reminderRepeatCount}
                        onChange={(e) => setReminderRepeatCount(Number(e.target.value))}
                        className="w-full px-2 py-1.5 rounded-lg border font-semibold text-xs outline-none cursor-pointer"
                        style={{
                          backgroundColor: activeTheme.surfaceContainerLowest,
                          borderColor: activeTheme.border,
                        }}
                      >
                        <option value={1}>1 Alert</option>
                        <option value={2}>2 Alerts</option>
                        <option value={3}>3 Alerts</option>
                        <option value={5}>5 Alerts</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                {isEditing && onDeleteEvent ? (
                  confirmDelete ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleDeleteCurrentEvent}
                        disabled={loading}
                        className="px-3 py-2 rounded-xl bg-red-600 text-white font-bold text-xs hover:bg-red-700 cursor-pointer"
                      >
                        Confirm Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDelete(false)}
                        className="px-2.5 py-2 text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDelete(true)}
                      className="px-3 py-2 rounded-xl border-2 text-red-500 hover:bg-red-500/10 font-bold text-xs flex items-center gap-1 cursor-pointer"
                      style={{ borderColor: activeTheme.border }}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  )
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-xs font-bold hover:opacity-80 cursor-pointer"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={loading || !title.trim()}
                    className="px-5 py-2 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                    style={{
                      backgroundColor: activeTheme.primary,
                      color: activeTheme.onPrimary,
                      borderColor: activeTheme.border,
                      boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isEditing ? 'Save Changes' : 'Schedule Event'}</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* STEP 4: Task Form */}
          {step === 'taskForm' && !isEditing && (
            <form onSubmit={handleTaskSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                  Task Title *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="e.g. Finish DBMS lab report..."
                  className="w-full px-3.5 py-2.5 rounded-xl border-2 font-semibold text-xs outline-none"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerLowest,
                    borderColor: activeTheme.border,
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                    Scheduled Date
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerLowest,
                      borderColor: activeTheme.border,
                    }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                    Priority
                  </label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as Priority)}
                    className="w-full px-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none cursor-pointer"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerLowest,
                      borderColor: activeTheme.border,
                    }}
                  >
                    <option value="high">High Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="low">Low Priority</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold hover:opacity-80 cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={loading || !taskTitle.trim()}
                  className="px-5 py-2 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                  style={{
                    backgroundColor: activeTheme.secondaryContainer,
                    color: activeTheme.onSecondaryContainer,
                    borderColor: activeTheme.border,
                    boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
                  }}
                >
                  <CheckSquare className="w-4 h-4" />
                  <span>Add Task</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
