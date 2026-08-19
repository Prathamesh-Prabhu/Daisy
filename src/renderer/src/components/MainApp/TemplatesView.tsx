import React, { useState, useEffect } from 'react';
import { DailyTemplate, TemplateTask, Priority } from '../../../../shared/types';
import { ThemeTokens } from '../../theme';
import {
  LayoutTemplate,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  RotateCcw,
  Save,
  Check,
  Repeat,
} from 'lucide-react';

interface TemplatesViewProps {
  templates: DailyTemplate[];
  activeTemplateId: string;
  onSelectActiveTemplate: (templateId: string) => Promise<void>;
  onSaveTemplate: (template: DailyTemplate) => Promise<void>;
  onResetTemplates: () => Promise<void>;
  onRefreshData: () => void;
  activeTheme: ThemeTokens;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({
  templates,
  activeTemplateId,
  onSaveTemplate,
  onResetTemplates,
  onRefreshData,
  activeTheme,
}) => {
  const currentTemplate = templates[0] || {
    id: 'tpl-default-daily',
    name: 'Daily Recurring Tasks',
    description: 'Tasks scheduled automatically for each day.',
    isDefault: true,
    createdAt: '',
    updatedAt: '',
    tasks: [],
  };

  const [editingTemplate, setEditingTemplate] = useState<DailyTemplate | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [isSavedToast, setIsSavedToast] = useState(false);

  useEffect(() => {
    if (currentTemplate) {
      setEditingTemplate(JSON.parse(JSON.stringify(currentTemplate)));
    }
  }, [templates]);

  if (!editingTemplate) {
    return null;
  }

  const handleAddTask = () => {
    if (!newTitle.trim()) return;

    const newTask: TemplateTask = {
      id: 'tpl-task-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      title: newTitle.trim(),
      priority: 'medium',
      position: editingTemplate.tasks.length,
    };

    setEditingTemplate((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        tasks: [...prev.tasks, newTask],
      };
    });

    setNewTitle('');
  };

  const handleRemoveTask = (taskId: string) => {
    setEditingTemplate((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== taskId),
      };
    });
  };

  const handleMoveTask = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= editingTemplate.tasks.length) return;

    const tasks = [...editingTemplate.tasks];
    const [moved] = tasks.splice(index, 1);
    tasks.splice(targetIndex, 0, moved);

    tasks.forEach((t, i) => {
      t.position = i;
    });

    setEditingTemplate((prev) => (prev ? { ...prev, tasks } : null));
  };

  const handleUpdateTask = (taskId: string, updates: Partial<TemplateTask>) => {
    setEditingTemplate((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, ...updates } : t)),
      };
    });
  };

  const handleSave = async () => {
    if (!editingTemplate) return;
    await onSaveTemplate(editingTemplate);
    setIsSavedToast(true);
    setTimeout(() => setIsSavedToast(false), 2000);
    onRefreshData();
  };

  const handleResetToDefault = async () => {
    if (confirm('Reset daily template to default recurring tasks?')) {
      await onResetTemplates();
      onRefreshData();
    }
  };

  return (
    <div className="space-y-6 pb-16">
      {/* 1. Header with Save & Reset Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span
              className="text-[11px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded border flex items-center gap-1"
              style={{
                backgroundColor: activeTheme.primaryContainer,
                color: activeTheme.onPrimaryContainer,
                borderColor: activeTheme.border,
              }}
            >
              <Repeat className="w-3 h-3" />
              <span>Daily Recurring Template</span>
            </span>
          </div>
          <h1 className="font-headline font-extrabold text-2xl md:text-3xl mt-1 tracking-tight">
            Daily Template Tasks
          </h1>
          <p className="text-xs font-semibold mt-1" style={{ color: activeTheme.textSecondary }}>
            Tasks configured here automatically appear on each day. Edits made here update recurring tasks across all days.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleResetToDefault}
            className="px-3.5 py-2 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:bg-surface-container-high transition-colors cursor-pointer"
            style={{
              borderColor: activeTheme.border,
            }}
            title="Restore default recurring tasks"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Default</span>
          </button>

          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-xl border-2 font-bold text-xs flex items-center gap-1.5 hover:scale-105 active:scale-95 transition-all cursor-pointer"
            style={{
              backgroundColor: activeTheme.primary,
              color: activeTheme.onPrimary,
              borderColor: activeTheme.border,
              boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
            }}
          >
            <Save className="w-4 h-4" />
            <span>Save Template</span>
          </button>
        </div>
      </div>

      {/* Save Success Toast */}
      {isSavedToast && (
        <div
          className="p-3.5 rounded-xl border-2 font-bold text-xs flex items-center gap-2 animate-fade-in"
          style={{
            backgroundColor: activeTheme.secondaryContainer,
            color: activeTheme.onSecondaryContainer,
            borderColor: activeTheme.border,
          }}
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>Daily Template saved and propagated across all days!</span>
        </div>
      )}

      {/* 2. Add New Daily Template Task Input */}
      <div
        className="p-5 rounded-2xl border-2 space-y-3"
        style={{
          backgroundColor: activeTheme.surfaceContainerHigh,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark ? '3px 3px 0px 0px #ffffff' : '3px 3px 0px 0px #000000',
        }}
      >
        <div className="flex items-center gap-2">
          <Plus className="w-4 h-4" style={{ color: activeTheme.primary }} />
          <span className="font-headline font-bold text-xs uppercase tracking-wider">
            Add Recurring Daily Task
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAddTask();
          }}
          className="flex items-center gap-2.5"
        >
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="e.g. Solve 2 CP problems, Revise DSA..."
            className="flex-1 px-4 py-2.5 rounded-xl border-2 font-semibold text-xs outline-none"
            style={{
              backgroundColor: activeTheme.surfaceContainerLowest,
              borderColor: activeTheme.border,
            }}
          />

          <button
            type="submit"
            disabled={!newTitle.trim()}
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
      </div>

      {/* 3. Recurring Daily Tasks List */}
      <div
        className="p-5 md:p-6 rounded-2xl border-2 space-y-4"
        style={{
          backgroundColor: activeTheme.surfaceContainer,
          borderColor: activeTheme.border,
          boxShadow: activeTheme.isDark ? '4px 4px 0px 0px #ffffff' : '4px 4px 0px 0px #000000',
        }}
      >
        <div className="flex items-center justify-between pb-3 border-b-2" style={{ borderColor: activeTheme.outlineVariant + '40' }}>
          <h2 className="font-headline font-bold text-base">Recurring Daily Tasks</h2>
          <span className="text-xs font-mono font-semibold" style={{ color: activeTheme.textMuted }}>
            {editingTemplate.tasks.length} Daily Tasks
          </span>
        </div>

        <div className="space-y-3">
          {editingTemplate.tasks.map((task, idx) => (
            <div
              key={task.id}
              className="p-3.5 md:p-4 rounded-xl border-2 flex items-center justify-between gap-3 transition-all"
              style={{
                backgroundColor: activeTheme.surfaceContainerLowest,
                borderColor: activeTheme.border,
                boxShadow: activeTheme.isDark ? '2px 2px 0px 0px #ffffff' : '2px 2px 0px 0px #000000',
              }}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <span
                  className="w-6 h-6 rounded-lg border flex items-center justify-center font-mono font-bold text-xs shrink-0"
                  style={{
                    backgroundColor: activeTheme.primaryContainer,
                    color: activeTheme.onPrimaryContainer,
                    borderColor: activeTheme.border,
                  }}
                >
                  {idx + 1}
                </span>

                <input
                  type="text"
                  value={task.title}
                  onChange={(e) => handleUpdateTask(task.id, { title: e.target.value })}
                  className="flex-1 px-3 py-1.5 rounded-lg border font-semibold text-xs outline-none"
                  style={{
                    backgroundColor: activeTheme.surfaceContainer,
                    borderColor: activeTheme.border,
                  }}
                />

                <select
                  value={task.priority || 'medium'}
                  onChange={(e) => handleUpdateTask(task.id, { priority: e.target.value as Priority })}
                  className="px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold outline-none shrink-0"
                  style={{
                    backgroundColor: activeTheme.surfaceContainer,
                    borderColor: activeTheme.border,
                  }}
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  onClick={() => handleMoveTask(idx, 'up')}
                  disabled={idx === 0}
                  className="p-1.5 rounded-lg border hover:bg-surface-container-high disabled:opacity-30 cursor-pointer"
                  style={{ borderColor: activeTheme.border }}
                  title="Move up"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleMoveTask(idx, 'down')}
                  disabled={idx === editingTemplate.tasks.length - 1}
                  className="p-1.5 rounded-lg border hover:bg-surface-container-high disabled:opacity-30 cursor-pointer"
                  style={{ borderColor: activeTheme.border }}
                  title="Move down"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleRemoveTask(task.id)}
                  className="p-1.5 rounded-lg border hover:bg-red-500 hover:text-white transition-colors cursor-pointer ml-1"
                  style={{ borderColor: activeTheme.border }}
                  title="Delete recurring task"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}

          {editingTemplate.tasks.length === 0 && (
            <div
              className="py-8 text-center text-xs font-medium border border-dashed rounded-xl"
              style={{
                borderColor: activeTheme.outlineVariant + '60',
                color: activeTheme.textMuted,
              }}
            >
              No recurring daily tasks configured yet. Add your first daily task above.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
