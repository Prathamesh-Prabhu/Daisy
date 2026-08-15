import fs from 'fs';
import path from 'path';
import { app } from 'electron';
import { Task, CalendarEvent, AppSettings } from '../shared/types';

interface DatabaseSchema {
  tasks: Task[];
  calendarEvents: CalendarEvent[];
  settings: AppSettings;
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'daisy',
  widgetSize: 'standard',
  widgetPosition: null,
  alwaysOnTop: false,
  launchOnStartup: true,
  showCompletedTasks: true,
  widgetOpacity: 0.95,
  syncIntervalMinutes: 15,
};

const TODAY_DATE = new Date().toISOString().split('T')[0];

const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Revise Bitmasking & Trie',
    description: 'Focus on state representation and transition optimization',
    date: TODAY_DATE,
    completed: false,
    priority: 'high',
    position: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    title: 'Solve 3 DP problems',
    description: 'Codeforces 1600-1800 difficulty',
    date: TODAY_DATE,
    completed: false,
    priority: 'medium',
    position: 1,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-3',
    title: 'Review today\'s contest editorial',
    description: 'Check optimal solution for Problem D',
    date: TODAY_DATE,
    completed: false,
    priority: 'medium',
    position: 2,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'task-4',
    title: 'Morning workout & stretching',
    description: '30 mins cardio',
    date: TODAY_DATE,
    completed: true,
    priority: 'low',
    position: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

const INITIAL_EVENTS: CalendarEvent[] = [
  {
    id: 'evt-1',
    title: 'Codeforces Round (Div. 2)',
    description: 'Competitive programming contest on Codeforces',
    location: 'Codeforces Online',
    date: TODAY_DATE,
    startTime: '20:00',
    endTime: '22:00',
    isAllDay: false,
    category: 'Contest',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'evt-2',
    title: 'Algorithm & Data Structure Study Group',
    description: 'Review Graph Theory and Shortest Path algorithms',
    location: 'Study Desk',
    date: TODAY_DATE,
    startTime: '14:00',
    endTime: '15:30',
    isAllDay: false,
    category: 'Study',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

export class LocalDatabase {
  private dbPath: string;
  private data: DatabaseSchema;

  constructor() {
    const userDataPath = app.getPath('userData');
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
        return {
          tasks: Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_TASKS,
          calendarEvents: Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents : INITIAL_EVENTS,
          settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
        };
      }
    } catch (err) {
      console.error('Failed to load database, resetting to initial state:', err);
    }
    const initial: DatabaseSchema = {
      tasks: INITIAL_TASKS,
      calendarEvents: INITIAL_EVENTS,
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

  // Tasks API
  public getTasks(date: string): Task[] {
    return this.data.tasks
      .filter((t) => t.date === date)
      .sort((a, b) => a.position - b.position);
  }

  public addTask(taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>): Task {
    const now = new Date().toISOString();
    const newTask: Task = {
      ...taskData,
      id: 'task-' + Date.now() + '-' + Math.random().toString(36).substring(2, 7),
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
