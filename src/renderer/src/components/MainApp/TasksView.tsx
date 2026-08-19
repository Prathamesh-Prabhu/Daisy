import React, { useState, useMemo } from 'react';
import { Task, Priority } from '../../../../shared/types';
import { ThemeTokens } from '../../theme';
import {
  CheckSquare,
  Plus,
  Search,
  Check,
  Trash2,
  Filter,
  Calendar,
  Sparkles,
} from 'lucide-react';

interface TasksViewProps {
  tasks: Task[];
  onToggleTask: (id: string) => Promise<void>;
  onAddTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  onDeleteTask: (id: string) => Promise<void>;
  activeTheme: ThemeTokens;
}

type FilterMode = 'all' | 'pending' | 'completed' | 'high' | 'medium' | 'low';

export const TasksView: React.FC<TasksViewProps> = ({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  activeTheme,
}) => {
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<Priority>('medium');
  const [newTaskDate, setNewTaskDate] = useState(() => new Date().toISOString().split('T')[0]);

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchTitle = t.title.toLowerCase().includes(q);
        const matchDesc = t.description?.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc) return false;
      }

      // Mode filter
      if (filterMode === 'pending') return !t.completed;
      if (filterMode === 'completed') return t.completed;
      if (filterMode === 'high') return t.priority === 'high';
      if (filterMode === 'medium') return t.priority === 'medium';
      if (filterMode === 'low') return t.priority === 'low';

      return true;
    });
  }, [tasks, filterMode, searchQuery]);

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    await onAddTask({
      title: newTaskTitle.trim(),
      date: newTaskDate,
      completed: false,
      priority: newTaskPriority,
      position: tasks.length,
    });

    setNewTaskTitle('');
  };

  const pendingCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  return (
    <div className="space-y-6 pb-16">
      {/* 1. View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-headline font-extrabold text-2xl md:text-3xl tracking-tight">
            Task Management
          </h1>
          <p className="text-xs font-semibold mt-1" style={{ color: activeTheme.textSecondary }}>
            {pendingCount} active · {completedCount} completed
          </p>
        </div>

        {/* Search bar */}
        <div
          className="flex items-center gap-2 px-3 py-2 rounded-xl border-2 max-w-xs w-full"
          style={{
            backgroundColor: activeTheme.surfaceContainer,
            borderColor: activeTheme.border,
            boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
          }}
        >
          <Search className="w-4 h-4" style={{ color: activeTheme.textMuted }} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tasks..."
            className="bg-transparent text-xs font-semibold outline-none w-full"
          />
        </div>
      </div>

      {/* 2. Quick Task Creator Card */}
      <form
        onSubmit={handleCreateTask}
        className="p-4 md:p-5 rounded-2xl border-2 space-y-3"
        style={{
          backgroundColor: activeTheme.surfaceContainerHigh,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark ? '3px 3px 0px 0px #ffffff' : '3px 3px 0px 0px #000000',
        }}
      >
        <div className="flex items-center gap-2">
          <CheckSquare className="w-4 h-4" style={{ color: activeTheme.primary }} />
          <span className="font-headline font-bold text-xs uppercase tracking-wider">
            Quick Add Task
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5">
          <input
            type="text"
            required
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            placeholder="What needs to be done?"
            className="flex-1 w-full px-4 py-2.5 rounded-xl border-2 font-semibold text-xs outline-none"
            style={{
              backgroundColor: activeTheme.surfaceContainerLowest,
              borderColor: activeTheme.border,
            }}
          />

          <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
            <input
              type="date"
              value={newTaskDate}
              onChange={(e) => setNewTaskDate(e.target.value)}
              className="px-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
              style={{
                backgroundColor: activeTheme.surfaceContainerLowest,
                borderColor: activeTheme.border,
              }}
            />

            <select
              value={newTaskPriority}
              onChange={(e) => setNewTaskPriority(e.target.value as Priority)}
              className="px-3 py-2 rounded-xl border-2 font-semibold text-xs outline-none"
              style={{
                backgroundColor: activeTheme.surfaceContainerLowest,
                borderColor: activeTheme.border,
              }}
            >
              <option value="low">Low Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="high">High Priority</option>
            </select>

            <button
              type="submit"
              disabled={!newTaskTitle.trim()}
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
          </div>
        </div>
      </form>

      {/* 3. Filter Chips */}
      <div className="flex items-center gap-2 flex-wrap">
        {[
          { id: 'all', label: `All (${tasks.length})` },
          { id: 'pending', label: `Pending (${pendingCount})` },
          { id: 'completed', label: `Completed (${completedCount})` },
          { id: 'high', label: 'High Priority' },
          { id: 'medium', label: 'Medium' },
          { id: 'low', label: 'Low' },
        ].map((tab) => {
          const isSelected = filterMode === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setFilterMode(tab.id as FilterMode)}
              className={`px-3 py-1.5 rounded-xl border-2 font-bold text-xs transition-all cursor-pointer ${
                isSelected ? 'scale-105' : 'hover:bg-surface-container-high'
              }`}
              style={{
                backgroundColor: isSelected ? activeTheme.secondaryContainer : activeTheme.surfaceContainer,
                color: isSelected ? activeTheme.onSecondaryContainer : activeTheme.textPrimary,
                borderColor: activeTheme.border,
                boxShadow: isSelected
                  ? activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000'
                  : 'none',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* 4. Task List */}
      <div className="space-y-2.5">
        {filteredTasks.map((t) => (
          <div
            key={t.id}
            onClick={() => onToggleTask(t.id)}
            className="flex items-center justify-between p-4 rounded-xl border-2 transition-all hover:translate-x-1 cursor-pointer group"
            style={{
              backgroundColor: activeTheme.surfaceContainer,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
              opacity: t.completed ? 0.6 : 1,
            }}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className="w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all"
                style={{
                  borderColor: activeTheme.border,
                  backgroundColor: t.completed ? activeTheme.primary : 'transparent',
                  color: activeTheme.onPrimary,
                }}
              >
                {t.completed && <Check className="w-3 h-3 stroke-[3]" />}
              </div>

              <div className="flex flex-col min-w-0">
                <span
                  className={`font-semibold text-xs md:text-sm truncate ${
                    t.completed ? 'line-through' : ''
                  }`}
                  style={{
                    color: t.completed ? activeTheme.textMuted : activeTheme.textPrimary,
                  }}
                >
                  {t.title}
                </span>
                {t.description && (
                  <span className="text-[11px] truncate" style={{ color: activeTheme.textMuted }}>
                    {t.description}
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span
                className="text-[10px] font-mono px-2 py-0.5 rounded border"
                style={{
                  backgroundColor: activeTheme.surfaceContainerHighest,
                  borderColor: activeTheme.border,
                }}
              >
                {t.date}
              </span>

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
                className="p-1.5 rounded-lg hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}

        {filteredTasks.length === 0 && (
          <div
            className="py-12 text-center rounded-2xl border-2 border-dashed space-y-2"
            style={{
              borderColor: activeTheme.outlineVariant,
              backgroundColor: activeTheme.surfaceContainer,
            }}
          >
            <Sparkles className="w-8 h-8 mx-auto text-amber-400 opacity-80" />
            <h3 className="font-headline font-bold text-sm">No tasks matching current filter</h3>
            <p className="text-xs" style={{ color: activeTheme.textMuted }}>
              Add a new task above or adjust your search filter.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
