import fs from 'fs';
import path from 'path';
import { app } from 'electron';
import { Task, CalendarEvent, AppSettings, DailyTemplate, TemplateTask } from '../shared/types';
import { getLocalTodayStr } from '../shared/calendarUtils';

const SCHEMA_VERSION = 2;

interface DatabaseSchema {
  schemaVersion: number;
  tasks: Task[];
  calendarEvents: CalendarEvent[];
  templates: DailyTemplate[];
  settings: AppSettings;
}

export const DEFAULT_DAILY_TEMPLATE: DailyTemplate = {
  id: 'tpl-default-daily',
  name: 'Daily Recurring Tasks',
  description: 'Tasks scheduled automatically for each day.',
  isDefault: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  tasks: [], // Starts completely empty - user defined
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  widgetSize: 'standard',
  widgetPosition: null,
  widgetMode: 'full',
  savedFullBounds: null,
  alwaysOnTop: false,
  launchOnStartup: true,
  showCompletedTasks: true,
  widgetOpacity: 0.95,
  syncIntervalMinutes: 15,
  notificationsEnabled: true,
  soundEnabled: true,
  soundProfile: 'chime',
  reminderIntervalMinutes: 2,
  defaultReminderLeadTime: 10,
  defaultReminderRepeatCount: 3,
  activeTemplateId: 'tpl-default-daily',
};

export class LocalDatabase {
  private dbPath: string;
  private data: DatabaseSchema;

  constructor() {
    let userDataPath: string;
    try {
      userDataPath = app.getPath('userData');
    } catch {
      userDataPath = path.join(process.cwd(), '.daisy_data');
    }
    if (!fs.existsSync(userDataPath)) {
      fs.mkdirSync(userDataPath, { recursive: true });
    }
    this.dbPath = path.join(userDataPath, 'daisy_db.json');
    this.data = this.load();
  }

  private load(): DatabaseSchema {
    try {
      if (fs.existsSync(this.dbPath)) {
        const content = fs.readFileSync(this.dbPath, 'utf-8');
        const parsed = JSON.parse(content);

        // One-time safe reset / migration for Schema Version 2
        if (parsed.schemaVersion !== SCHEMA_VERSION) {
          console.log(`Migrating database to schema version ${SCHEMA_VERSION}...`);
          const cleanState: DatabaseSchema = {
            schemaVersion: SCHEMA_VERSION,
            tasks: [],
            calendarEvents: [],
            templates: [DEFAULT_DAILY_TEMPLATE],
            settings: {
              ...DEFAULT_SETTINGS,
              theme: parsed.settings?.theme === 'light' ? 'light' : 'dark',
            },
          };
          this.save(cleanState);
          return cleanState;
        }

        let theme = parsed.settings?.theme;
        if (theme !== 'light' && theme !== 'dark') {
          theme = 'dark';
        }

        const settings: AppSettings = {
          ...DEFAULT_SETTINGS,
          ...(parsed.settings || {}),
          theme,
        };

        const templates: DailyTemplate[] = Array.isArray(parsed.templates) && parsed.templates.length > 0
          ? parsed.templates
          : [DEFAULT_DAILY_TEMPLATE];

        return {
          schemaVersion: SCHEMA_VERSION,
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
          calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : [],
          templates,
          settings,
        };
      }
    } catch (err) {
      console.error('Failed to load database, resetting to initial state:', err);
    }

    const initial: DatabaseSchema = {
      schemaVersion: SCHEMA_VERSION,
      tasks: [],
      calendarEvents: [],
      templates: [DEFAULT_DAILY_TEMPLATE],
      settings: DEFAULT_SETTINGS,
    };
    this.save(initial);
    return initial;
  }

  private save(data?: DatabaseSchema): void {
    if (data) this.data = data;
    try {
      fs.writeFileSync(this.dbPath, JSON.stringify(this.data, null, 2), 'utf-8');
    } catch (err) {
      console.error('Failed to save database:', err);
    }
  }

  /**
   * Ensures active recurring template tasks exist in the task store for the given date.
   */
  private ensureTemplateTasksForDate(date: string): void {
    const activeTemplate = this.getActiveTemplate();
    if (!activeTemplate || !Array.isArray(activeTemplate.tasks) || activeTemplate.tasks.length === 0) {
      return;
    }

    let hasChanges = false;
    const now = new Date().toISOString();

    for (const tplTask of activeTemplate.tasks) {
      const exists = this.data.tasks.some(
        (t) => t.date === date && t.templateTaskId === tplTask.id
      );

      if (!exists) {
        const newTask: Task = {
          id: `task-tpl-${tplTask.id}-${date}`,
          title: tplTask.title,
          date,
          completed: false,
          priority: tplTask.priority || 'medium',
          position: tplTask.position ?? this.data.tasks.length,
          isTemplateTask: true,
          templateTaskId: tplTask.id,
          createdAt: now,
          updatedAt: now,
        };
        this.data.tasks.push(newTask);
        hasChanges = true;
      }
    }

    if (hasChanges) {
      this.save();
    }
  }

  private getActiveTemplate(): DailyTemplate {
    const activeId = this.data.settings?.activeTemplateId;
    const templates = this.getTemplates();
    return templates.find((t) => t.id === activeId) || templates[0] || DEFAULT_DAILY_TEMPLATE;
  }

  // Tasks API
  public getTasks(date: string): Task[] {
    this.ensureTemplateTasksForDate(date);
    return this.data.tasks
      .filter((t) => t.date === date)
      .sort((a, b) => a.position - b.position);
  }

  public getAllTasks(): Task[] {
    this.ensureTemplateTasksForDate(getLocalTodayStr());
    return this.data.tasks || [];
  }

  public addTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...taskData,
      id: 'task-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      isTemplateTask: taskData.isTemplateTask ?? false,
      createdAt: now,
      updatedAt: now,
    };
    this.data.tasks.push(newTask);
    this.save();
    return newTask;
  }

  public toggleTask(id: string): Task | null {
    const task = this.data.tasks.find((t) => t.id === id);
    if (task) {
      task.completed = !task.completed;
      task.updatedAt = new Date().toISOString();
      this.save();
      return task;
    }
    return null;
  }

  public updateTask(id: string, updates: Partial<Task>): Task | null {
    const task = this.data.tasks.find((t) => t.id === id);
    if (task) {
      Object.assign(task, updates, { updatedAt: new Date().toISOString() });
      this.save();
      return task;
    }
    return null;
  }

  public deleteTask(id: string): boolean {
    const initialLen = this.data.tasks.length;
    this.data.tasks = this.data.tasks.filter((t) => t.id !== id);
    if (this.data.tasks.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Local Calendar Events API
  public getCalendarEvents(date: string): CalendarEvent[] {
    return this.data.calendarEvents
      .filter((evt) => evt.date === date)
      .sort((a, b) => {
        if (a.isAllDay && !b.isAllDay) return -1;
        if (!a.isAllDay && b.isAllDay) return 1;
        return (a.startTime || '00:00').localeCompare(b.startTime || '00:00');
      });
  }

  public getAllCalendarEvents(): CalendarEvent[] {
    return this.data.calendarEvents || [];
  }

  public addCalendarEvent(eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>): CalendarEvent {
    const now = new Date().toISOString();
    const newEvent: CalendarEvent = {
      ...eventData,
      id: 'evt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
      createdAt: now,
      updatedAt: now,
    };
    this.data.calendarEvents.push(newEvent);
    this.save();
    return newEvent;
  }

  public updateCalendarEvent(id: string, updates: Partial<CalendarEvent>): CalendarEvent | null {
    const event = this.data.calendarEvents.find((evt) => evt.id === id);
    if (event) {
      Object.assign(event, updates, { updatedAt: new Date().toISOString() });
      this.save();
      return event;
    }
    return null;
  }

  public deleteCalendarEvent(id: string): boolean {
    const initialLen = this.data.calendarEvents.length;
    this.data.calendarEvents = this.data.calendarEvents.filter((evt) => evt.id !== id);
    if (this.data.calendarEvents.length !== initialLen) {
      this.save();
      return true;
    }
    return false;
  }

  // Templates API (Recurring Daily Tasks)
  public getTemplates(): DailyTemplate[] {
    if (!this.data.templates || this.data.templates.length === 0) {
      this.data.templates = [DEFAULT_DAILY_TEMPLATE];
      this.save();
    }
    return this.data.templates;
  }

  public getTemplate(id: string): DailyTemplate | undefined {
    return this.getTemplates().find((t) => t.id === id);
  }

  /**
   * Saves the Daily Template and propagates title/priority changes across all days
   * for tasks generated from this template without modifying normal one-off tasks.
   */
  public saveTemplate(template: DailyTemplate): DailyTemplate {
    const now = new Date().toISOString();
    const existingIndex = this.data.templates.findIndex((t) => t.id === template.id);

    // Track previous template tasks to detect deleted ones
    const previousTasks = existingIndex >= 0 ? this.data.templates[existingIndex].tasks : [];

    const updatedTemplate: DailyTemplate = {
      ...template,
      id: template.id || 'tpl-' + Date.now(),
      updatedAt: now,
    };

    if (existingIndex >= 0) {
      this.data.templates[existingIndex] = updatedTemplate;
    } else {
      this.data.templates.push(updatedTemplate);
    }

    // 1. Cross-Day Propagation: Update all existing task instances where templateTaskId matches
    const newTemplateTaskIds = new Set(updatedTemplate.tasks.map((t) => t.id));
    for (const tplTask of updatedTemplate.tasks) {
      for (const t of this.data.tasks) {
        if (t.templateTaskId === tplTask.id) {
          t.title = tplTask.title;
          t.priority = tplTask.priority || t.priority;
          t.position = tplTask.position ?? t.position;
          t.updatedAt = now;
        }
      }
    }

    // 2. Removal: Delete task instances whose templateTask was removed
    const removedTaskIds = previousTasks
      .map((t) => t.id)
      .filter((id) => !newTemplateTaskIds.has(id));

    if (removedTaskIds.length > 0) {
      const removedSet = new Set(removedTaskIds);
      this.data.tasks = this.data.tasks.filter((t) => !t.templateTaskId || !removedSet.has(t.templateTaskId));
    }

    this.save();
    return updatedTemplate;
  }

  public deleteTemplate(id: string): boolean {
    if (this.data.templates.length <= 1) {
      return false;
    }
    const initialLen = this.data.templates.length;
    this.data.templates = this.data.templates.filter((t) => t.id !== id);
    if (this.data.templates.length !== initialLen) {
      if (this.data.settings.activeTemplateId === id) {
        this.data.settings.activeTemplateId = this.data.templates[0].id;
      }
      this.save();
      return true;
    }
    return false;
  }

  public resetTemplatesToDefault(): DailyTemplate[] {
    const defaultCopy: DailyTemplate = {
      ...DEFAULT_DAILY_TEMPLATE,
      tasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.data.templates = [defaultCopy];
    this.data.settings.activeTemplateId = DEFAULT_DAILY_TEMPLATE.id;

    // Reset template tasks across all days
    this.saveTemplate(defaultCopy);
    return this.data.templates;
  }

  // Settings API
  public getSettings(): AppSettings {
    return this.data.settings;
  }

  public saveSettings(updates: Partial<AppSettings>): AppSettings {
    this.data.settings = { ...this.data.settings, ...updates };
    this.save();
    return this.data.settings;
  }
}
