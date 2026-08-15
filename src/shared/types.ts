export type Priority = 'low' | 'medium' | 'high';
export type WidgetSize = 'compact' | 'standard' | 'large';
export type ThemeId = 'daisy' | 'light' | 'dark' | 'glass' | 'focus' | 'midnight';
export type EventCategory = 'Contest' | 'Study' | 'College' | 'Reminder' | 'Personal' | 'Other';

export interface Task {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  priority: Priority;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  location?: string;
  date: string; // YYYY-MM-DD
  startTime?: string; // HH:mm format, e.g. "20:05"
  endTime?: string;   // HH:mm format, e.g. "22:05"
  isAllDay: boolean;
  category?: EventCategory;
  url?: string; // Contest link or event URL
  notes?: string;
  colorId?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AppSettings {
  theme: ThemeId;
  widgetSize: WidgetSize;
  widgetPosition: { x: number; y: number } | null;
  alwaysOnTop: boolean;
  launchOnStartup: boolean;
  showCompletedTasks: boolean;
  widgetOpacity: number;
  syncIntervalMinutes: number;
}

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DaisyAPI {
  // Tasks
  getTasks: (date: string) => Promise<Task[]>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task>;
  toggleTask: (id: string) => Promise<Task | null>;
  deleteTask: (id: string) => Promise<boolean>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<Task | null>;
  
  // Local Calendar Events
  getCalendarEvents: (date: string) => Promise<CalendarEvent[]>;
  addCalendarEvent: (event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<CalendarEvent>;
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => Promise<CalendarEvent | null>;
  deleteCalendarEvent: (id: string) => Promise<boolean>;
  
  // Settings & Window
  getSettings: () => Promise<AppSettings>;
  saveSettings: (settings: Partial<AppSettings>) => Promise<AppSettings>;
  setWidgetSize: (size: WidgetSize) => Promise<void>;
  setAlwaysOnTop: (flag: boolean) => Promise<void>;
  openMainWindow: () => Promise<void>;
  closeWidget: () => Promise<void>;
  minimizeMainWindow: () => Promise<void>;
  maximizeMainWindow: () => Promise<void>;
  closeMainWindow: () => Promise<void>;
  openExternalUrl: (url: string) => Promise<boolean>;
  onStateUpdate: (callback: () => void) => () => void;
}

declare global {
  interface Window {
    daisyAPI: DaisyAPI;
  }
}
