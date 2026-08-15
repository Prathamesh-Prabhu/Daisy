import React, { useState } from 'react';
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
} from 'lucide-react';
import { ThemeTokens } from '../../theme';
import { EventCategory, CalendarEvent, Priority, Task } from '../../../../shared/types';

interface AddEventModalProps {
  selectedDate: string;
  initialMode?: 'intent' | 'event' | 'task';
  onSaveEvent: (eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onSaveTask?: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onClose: () => void;
  activeTheme: ThemeTokens;
}

export const AddEventModal: React.FC<AddEventModalProps> = ({
  selectedDate,
  initialMode = 'intent',
  onSaveEvent,
  onSaveTask,
  onClose,
  activeTheme,
}) => {
  const [step, setStep] = useState<'intent' | 'category' | 'eventForm' | 'taskForm'>(
    initialMode === 'intent' ? 'intent' : initialMode === 'task' ? 'taskForm' : 'category'
  );
  const [category, setCategory] = useState<EventCategory>('Contest');

  // Event State
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(selectedDate);
  const [startTime, setStartTime] = useState('20:05');
  const [endTime, setEndTime] = useState('22:05');
  const [isAllDay, setIsAllDay] = useState(false);
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');

  // Task State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<Priority>('medium');

  const [loading, setLoading] = useState(false);

  const categories: Array<{
    id: EventCategory;
    name: string;
    description: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'Contest',
      name: 'Contest',
      description: 'Competitive programming / events',
      icon: <Trophy className="w-5 h-5 text-amber-500" />,
    },
    {
      id: 'Study',
      name: 'Study',
      description: 'Study session or revision',
      icon: <BookOpen className="w-5 h-5 text-emerald-500" />,
    },
    {
      id: 'College',
      name: 'College',
      description: 'Lecture, lab, academic activity',
      icon: <GraduationCap className="w-5 h-5 text-blue-500" />,
    },
    {
      id: 'Reminder',
      name: 'Reminder',
      description: "Something you don't want to forget",
      icon: <Bell className="w-5 h-5 text-purple-500" />,
    },
    {
      id: 'Personal',
      name: 'Personal',
      description: 'Personal activity or appointment',
      icon: <User className="w-5 h-5 text-pink-500" />,
    },
    {
      id: 'Other',
      name: 'Other',
      description: 'Anything else',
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
      await onSaveEvent({
        title: title.trim(),
        date,
        startTime: isAllDay ? undefined : startTime,
        endTime: isAllDay ? undefined : endTime,
        isAllDay,
        category,
        url: url.trim() || undefined,
        description: description.trim() || undefined,
      });
      onClose();
    } catch (err) {
      console.error('Failed to create event:', err);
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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm select-none"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[380px] rounded-xl border shadow-xl overflow-hidden flex flex-col transition-all animate-[fadeIn_0.15s_ease-out]"
        style={{
          backgroundColor: activeTheme.surface,
          borderColor: activeTheme.outlineVariant,
          color: activeTheme.textPrimary,
          boxShadow: activeTheme.ambientShadow,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 border-b"
          style={{ borderColor: activeTheme.outlineVariant + '40' }}
        >
          <div className="flex items-center gap-2">
            {step !== 'intent' && initialMode === 'intent' && (
              <button
                onClick={() => setStep(step === 'eventForm' ? 'category' : 'intent')}
                className="p-1 rounded-full hover:bg-surface-container-high transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
            )}
            <h3 className="font-semibold text-base">
              {step === 'intent'
                ? 'Add Intent'
                : step === 'category'
                ? 'What kind of event?'
                : step === 'taskForm'
                ? 'Add Task'
                : `Add ${category} Event`}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-red-500 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* STEP 1: ADD INTENT (Task vs Event) */}
        {step === 'intent' && (
          <div className="p-5 space-y-3">
            <p className="text-xs" style={{ color: activeTheme.textSecondary }}>
              What would you like to add?
            </p>
            {/* Task Option */}
            <button
              onClick={() => setStep('taskForm')}
              className="flex items-start gap-3.5 p-4 rounded-xl border border-transparent text-left w-full transition-all hover:scale-[1.01] cursor-pointer"
              style={{ backgroundColor: activeTheme.surfaceContainer }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: activeTheme.primaryContainer,
                  color: activeTheme.onPrimaryContainer,
                }}
              >
                <CheckSquare className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm">Task</span>
                <span className="text-xs mt-0.5 leading-snug" style={{ color: activeTheme.textSecondary }}>
                  Something I need to DO. Stays until completed.
                </span>
              </div>
            </button>

            {/* Event Option */}
            <button
              onClick={() => setStep('category')}
              className="flex items-start gap-3.5 p-4 rounded-xl border border-transparent text-left w-full transition-all hover:scale-[1.01] cursor-pointer"
              style={{ backgroundColor: activeTheme.surfaceContainer }}
            >
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: activeTheme.tertiaryContainer,
                  color: activeTheme.tertiary,
                }}
              >
                <CalendarIcon className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm">Event</span>
                <span className="text-xs mt-0.5 leading-snug" style={{ color: activeTheme.textSecondary }}>
                  Something that OCCURS AT A TIME.
                </span>
              </div>
            </button>

            <div className="flex justify-end pt-2">
              <button
                onClick={onClose}
                className="text-xs font-semibold px-4 py-2 rounded-lg hover:opacity-80 transition-opacity"
                style={{ color: activeTheme.primary }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {/* STEP 2: WHAT KIND OF EVENT? */}
        {step === 'category' && (
          <div className="p-5 space-y-3">
            <p className="text-xs" style={{ color: activeTheme.textSecondary }}>
              Select a category to customize your template.
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => handleSelectCategory(cat.id)}
                  className="flex flex-col items-start p-3.5 rounded-xl border-2 border-transparent text-left transition-all hover:border-primary hover:bg-surface-container-high cursor-pointer min-h-[110px]"
                  style={{ backgroundColor: activeTheme.surfaceContainer }}
                >
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center mb-2"
                    style={{ backgroundColor: activeTheme.surface }}
                  >
                    {cat.icon}
                  </div>
                  <span className="font-bold text-xs">{cat.name}</span>
                  <span className="text-[10px] leading-tight mt-0.5 line-clamp-2" style={{ color: activeTheme.textMuted }}>
                    {cat.description}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: TASK FORM */}
        {step === 'taskForm' && (
          <form onSubmit={handleTaskSubmit} className="p-5 space-y-4 text-xs select-text">
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                Task Title *
              </label>
              <input
                type="text"
                required
                autoFocus
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                placeholder="e.g. Revise Bitmasking & Trie"
                className="w-full px-3 py-2 rounded-t font-medium text-xs border-0 border-b-2 outline-none transition-colors"
                style={{
                  backgroundColor: activeTheme.surfaceContainerHighest,
                  borderColor: activeTheme.outlineVariant,
                  color: activeTheme.textPrimary,
                }}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                Priority
              </label>
              <select
                value={taskPriority}
                onChange={(e) => setTaskPriority(e.target.value as Priority)}
                className="w-full px-3 py-2 rounded-t font-medium text-xs border-0 border-b-2 outline-none"
                style={{
                  backgroundColor: activeTheme.surfaceContainerHighest,
                  borderColor: activeTheme.outlineVariant,
                  color: activeTheme.textPrimary,
                }}
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded font-semibold text-xs hover:opacity-80"
                style={{ color: activeTheme.primary }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !taskTitle.trim()}
                className="px-5 py-2 rounded font-bold text-xs text-white shadow-sm hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: activeTheme.primary }}
              >
                {loading ? 'Adding...' : 'Add Task'}
              </button>
            </div>
          </form>
        )}

        {/* STEP 4: EVENT FORM */}
        {step === 'eventForm' && (
          <form onSubmit={handleEventSubmit} className="p-5 space-y-4 text-xs select-text">
            {/* Title */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                Title *
              </label>
              <input
                type="text"
                required
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={category === 'Contest' ? 'Codeforces Round #XXX' : 'e.g. Graph Theory Lecture'}
                className="w-full px-3 py-2 rounded-t font-medium text-xs border-0 border-b-2 outline-none transition-colors"
                style={{
                  backgroundColor: activeTheme.surfaceContainerHighest,
                  borderColor: activeTheme.outlineVariant,
                  color: activeTheme.textPrimary,
                }}
              />
            </div>

            {/* Date */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                Date
              </label>
              <div className="relative">
                <CalendarIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: activeTheme.textMuted }} />
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-t font-medium text-xs border-0 border-b-2 outline-none"
                  style={{
                    backgroundColor: activeTheme.surfaceContainerHighest,
                    borderColor: activeTheme.outlineVariant,
                    color: activeTheme.textPrimary,
                  }}
                />
              </div>
            </div>

            {/* Time Grid */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                  Start Time
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: activeTheme.textMuted }} />
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full pl-8 pr-2 py-1.5 rounded-t text-xs border-0 border-b-2 outline-none"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerHighest,
                      borderColor: activeTheme.outlineVariant,
                      color: activeTheme.textPrimary,
                    }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                  End Time
                </label>
                <div className="relative">
                  <Clock className="w-4 h-4 absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: activeTheme.textMuted }} />
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full pl-8 pr-2 py-1.5 rounded-t text-xs border-0 border-b-2 outline-none"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerHighest,
                      borderColor: activeTheme.outlineVariant,
                      color: activeTheme.textPrimary,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Contest Link */}
            {category === 'Contest' && (
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                  Contest Link
                </label>
                <div className="relative">
                  <LinkIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2" style={{ color: activeTheme.textMuted }} />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://codeforces.com/contest/xxxx"
                    className="w-full pl-9 pr-3 py-2 rounded-t text-xs border-0 border-b-2 font-mono outline-none"
                    style={{
                      backgroundColor: activeTheme.surfaceContainerHighest,
                      borderColor: url ? activeTheme.tertiary : activeTheme.outlineVariant,
                      color: activeTheme.textPrimary,
                    }}
                  />
                </div>
                {url && (
                  <div className="flex items-center gap-1 mt-1 text-[11px]" style={{ color: activeTheme.tertiary }}>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Contest link added</span>
                  </div>
                )}
              </div>
            )}

            {/* Description */}
            <div className="space-y-1">
              <label className="text-[10px] font-bold uppercase tracking-wider" style={{ color: activeTheme.textMuted }}>
                Description (Optional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Add details..."
                className="w-full px-3 py-2 rounded-t text-xs border-0 border-b-2 outline-none resize-none"
                style={{
                  backgroundColor: activeTheme.surfaceContainerHighest,
                  borderColor: activeTheme.outlineVariant,
                  color: activeTheme.textPrimary,
                }}
              />
            </div>

            {/* Footer Actions */}
            <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded font-semibold text-xs hover:opacity-80"
                style={{ color: activeTheme.primary }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading || !title.trim()}
                className="px-5 py-2 rounded font-bold text-xs text-white shadow-sm hover:opacity-90 disabled:opacity-50"
                style={{ backgroundColor: activeTheme.primary }}
              >
                {loading ? 'Adding...' : 'Add Event'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
