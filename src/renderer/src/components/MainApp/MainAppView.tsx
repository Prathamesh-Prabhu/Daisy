import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Task,
  CalendarEvent,
  AppSettings,
  DailyTemplate,
  ThemeId,
  NotificationPayload,
} from '../../../../shared/types';
import { getLocalTodayStr } from '../../../../shared/calendarUtils';
import { getTheme, ThemeTokens } from '../../theme';
import { AppShell } from './AppShell';
import { MainNavTab } from './Sidebar';
import { DailyPlanningView } from './DailyPlanningView';
import { TasksView } from './TasksView';
import { CalendarView } from './CalendarView';
import { TemplatesView } from './TemplatesView';
import { SettingsView } from './SettingsView';
import { CommandPalette } from '../CommandPalette/CommandPalette';
import { AddEventModal } from '../Calendar/AddEventModal';
import { audioService } from '../../services/audioService';
import { useCurrentTime } from '../../services/useCurrentTime';

export const MainAppView: React.FC = () => {
  const { currentTime, todayStr } = useCurrentTime(1000);
  const [selectedDate, setSelectedDate] = useState<string>(() => todayStr);
  const [activeTab, setActiveTab] = useState<MainNavTab>('today');

  // If user is on 'today' tab and midnight rolls over, advance selectedDate to new today
  useEffect(() => {
    if (activeTab === 'today') {
      setSelectedDate(todayStr);
    }
  }, [todayStr, activeTab]);

  // Date-scoped and global collections
  const [dateTasks, setDateTasks] = useState<Task[]>([]);
  const [allTasks, setAllTasks] = useState<Task[]>([]);
  const [dateEvents, setDateEvents] = useState<CalendarEvent[]>([]);
  const [allEvents, setAllEvents] = useState<CalendarEvent[]>([]);
  const [templates, setTemplates] = useState<DailyTemplate[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);

  // Command Palette & Modals
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [addModalMode, setAddModalMode] = useState<'intent' | 'event' | 'task' | null>(null);
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);

  const activeTheme: ThemeTokens = useMemo(() => {
    return getTheme(settings?.theme);
  }, [settings?.theme]);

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

  // Active Daily Template
  const activeTemplate: DailyTemplate = useMemo(() => {
    if (settings?.activeTemplateId && templates.length > 0) {
      const found = templates.find((t) => t.id === settings.activeTemplateId);
      if (found) return found;
    }
    return templates[0] || {
      id: 'tpl-default-daily',
      name: 'Daily Recurring Tasks',
      isDefault: true,
      createdAt: '',
      updatedAt: '',
      tasks: [],
    };
  }, [templates, settings?.activeTemplateId]);

  const loadData = useCallback(async () => {
    try {
      if (window.daisyAPI) {
        const [
          fetchedDateTasks,
          fetchedAllTasks,
          fetchedDateEvents,
          fetchedAllEvents,
          fetchedTemplates,
          fetchedSettings,
        ] = await Promise.all([
          window.daisyAPI.getTasks(selectedDate),
          window.daisyAPI.getAllTasks?.() || window.daisyAPI.getTasks(selectedDate),
          window.daisyAPI.getCalendarEvents(selectedDate),
          window.daisyAPI.getAllCalendarEvents(),
          window.daisyAPI.getTemplates?.() || Promise.resolve([]),
          window.daisyAPI.getSettings(),
        ]);

        setDateTasks(fetchedDateTasks || []);
        setAllTasks(fetchedAllTasks || []);
        setDateEvents(fetchedDateEvents || []);
        setAllEvents(fetchedAllEvents || []);
        if (fetchedTemplates && fetchedTemplates.length > 0) {
          setTemplates(fetchedTemplates);
        }
        setSettings(fetchedSettings);
      }
    } catch (err) {
      console.error('Failed to load MainApp workspace data:', err);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadData();

    // Listen for background state synchronization across windows
    if (window.daisyAPI?.onStateUpdate) {
      const cleanup = window.daisyAPI.onStateUpdate(() => {
        loadData();
      });
      return cleanup;
    }
  }, [loadData]);

  // Global Keyboard Shortcut: Ctrl + Space in renderer window triggers command palette window
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        if (window.daisyAPI?.triggerCommandPalette) {
          window.daisyAPI.triggerCommandPalette();
        } else {
          setIsCommandPaletteOpen((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  // Listen for navigation tab updates from command palette launcher or widget
  useEffect(() => {
    if (window.daisyAPI?.onNavigateTab) {
      const cleanup = window.daisyAPI.onNavigateTab((tab: string) => {
        if (tab === 'calendar:add-event' || tab === 'event') {
          setActiveTab('calendar');
          setAddModalMode('event');
        } else if (['today', 'tasks', 'calendar', 'templates', 'settings'].includes(tab)) {
          setActiveTab(tab as MainNavTab);
        }
      });
      return cleanup;
    }
  }, []);

  // Listen for main process command palette trigger or notification audio trigger
  useEffect(() => {
    if (window.daisyAPI?.onOpenCommandPalette) {
      const cleanup = window.daisyAPI.onOpenCommandPalette(() => {
        if (window.daisyAPI?.triggerCommandPalette) {
          window.daisyAPI.triggerCommandPalette();
        } else {
          setIsCommandPaletteOpen(true);
        }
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

  // Task Operations (Canonical Store)
  const handleToggleTask = async (id: string) => {
    // Optimistic update
    setDateTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
    setAllTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );

    if (window.daisyAPI) {
      await window.daisyAPI.toggleTask(id);
    }
  };

  const handleAddTask = async (
    taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    if (window.daisyAPI) {
      await window.daisyAPI.addTask(taskData);
      await loadData();
    }
  };

  const handleDeleteTask = async (id: string) => {
    // Optimistic update
    setDateTasks((prev) => prev.filter((t) => t.id !== id));
    setAllTasks((prev) => prev.filter((t) => t.id !== id));

    if (window.daisyAPI) {
      await window.daisyAPI.deleteTask(id);
    }
  };

  // Event Operations
  const handleSaveEvent = async (
    eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    if (window.daisyAPI) {
      await window.daisyAPI.addCalendarEvent(eventData);
      await loadData();
    }
  };

  const handleUpdateEvent = async (
    id: string,
    updates: Partial<CalendarEvent>
  ) => {
    if (window.daisyAPI) {
      await window.daisyAPI.updateCalendarEvent(id, updates);
      await loadData();
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (window.daisyAPI) {
      await window.daisyAPI.deleteCalendarEvent(id);
      await loadData();
    }
  };

  // Template Operations
  const handleSaveTemplate = async (template: DailyTemplate) => {
    if (window.daisyAPI) {
      await window.daisyAPI.saveTemplate(template);
      await loadData();
    }
  };

  const handleResetTemplates = async () => {
    if (window.daisyAPI) {
      const reset = await window.daisyAPI.resetTemplatesToDefault();
      setTemplates(reset);
      await loadData();
    }
  };

  const handleSelectActiveTemplate = async (templateId: string) => {
    if (window.daisyAPI) {
      const updated = await window.daisyAPI.saveSettings({ activeTemplateId: templateId });
      setSettings(updated);
    }
  };

  // Settings & Theme Operations
  const handleSaveSettings = async (updates: Partial<AppSettings>) => {
    if (window.daisyAPI) {
      const updated = await window.daisyAPI.saveSettings(updates);
      setSettings(updated);
    }
  };

  const handleToggleTheme = async () => {
    const cycle: ThemeId[] = ['light', 'dark', 'metallic'];
    const currentIndex = cycle.indexOf(activeTheme.id);
    const nextIndex = (currentIndex === -1 ? 0 : currentIndex + 1) % cycle.length;
    const nextTheme = cycle[nextIndex];
    await handleSaveSettings({ theme: nextTheme });
  };

  return (
    <>
      <AppShell
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onToggleTheme={handleToggleTheme}
        activeTheme={activeTheme}
      >
        {activeTab === 'today' && (
          <DailyPlanningView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            tasks={dateTasks}
            events={dateEvents}
            activeTemplate={activeTemplate}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            onDeleteEvent={handleDeleteEvent}
            onOpenAddModal={(mode) => setAddModalMode(mode)}
            onEditEvent={(evt) => setEditingEvent(evt)}
            activeTheme={activeTheme}
          />
        )}

        {activeTab === 'tasks' && (
          <TasksView
            tasks={allTasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            activeTheme={activeTheme}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView
            selectedDate={selectedDate}
            onSelectDate={setSelectedDate}
            events={allEvents}
            onDeleteEvent={handleDeleteEvent}
            onOpenAddEventModal={() => setAddModalMode('event')}
            onEditEvent={(evt) => setEditingEvent(evt)}
            activeTheme={activeTheme}
          />
        )}

        {activeTab === 'templates' && (
          <TemplatesView
            templates={templates}
            activeTemplateId={settings?.activeTemplateId || 'tpl-default-daily'}
            onSelectActiveTemplate={handleSelectActiveTemplate}
            onSaveTemplate={handleSaveTemplate}
            onResetTemplates={handleResetTemplates}
            onRefreshData={loadData}
            activeTheme={activeTheme}
          />
        )}

        {activeTab === 'settings' && settings && (
          <SettingsView
            settings={settings}
            onSaveSettings={handleSaveSettings}
            activeTheme={activeTheme}
            onRefreshData={loadData}
          />
        )}
      </AppShell>

      {/* Global Command Palette (Ctrl + Space) */}
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={(dest) => setActiveTab(dest)}
        onRefreshData={loadData}
        activeTheme={activeTheme}
      />

      {/* Add / Edit Item Modal */}
      {(addModalMode || editingEvent) && (
        <AddEventModal
          selectedDate={selectedDate}
          initialMode={addModalMode || 'event'}
          initialEvent={editingEvent}
          onSaveEvent={handleSaveEvent}
          onUpdateEvent={handleUpdateEvent}
          onDeleteEvent={handleDeleteEvent}
          onSaveTask={handleAddTask}
          onClose={() => {
            setAddModalMode(null);
            setEditingEvent(null);
          }}
          activeTheme={activeTheme}
        />
      )}
    </>
  );
};
