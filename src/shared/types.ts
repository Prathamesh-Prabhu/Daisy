export type Priority = 'low' | 'medium' | 'high';
export type WidgetSize = 'compact' | 'standard' | 'large';
export type ThemeId = 'light' | 'dark' | 'metallic';
export type EventCategory = 'Contest' | 'Study' | 'College' | 'Reminder' | 'Personal' | 'Other';

export interface Task {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  completed: boolean;
  priority: Priority;
  position: number;
  isTemplateTask?: boolean; // Generated from Daily Template recurring task
  templateTaskId?: string;  // ID of the template task for cross-day sync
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
  // Event Reminder Configuration (Per-Event)
  reminderEnabled?: boolean;
  reminderLeadTime?: number; // minutes before start for first reminder (e.g. 1, 5, 10, 15, 30, 60)
  reminderRepeatCount?: number; // number of alerts (e.g. 1, 2, 3, 5)
  createdAt: string;
  updatedAt: string;
}

export interface TemplateTask {
  id: string;
  title: string;
  priority?: Priority;
  position: number;
}

export interface DailyTemplate {
  id: string;
  name: string;
  description?: string;
  isDefault: boolean;
  tasks: TemplateTask[];
  createdAt: string;
  updatedAt: string;
}

export type SoundProfile = 'chime' | 'drop' | 'zap';

export interface AppSettings {
  theme: ThemeId;
  widgetSize: WidgetSize;
  widgetPosition: { x: number; y: number } | null;
  widgetMode?: 'full' | 'compact';
  savedFullBounds?: WindowBounds | null;
  alwaysOnTop: boolean;
  launchOnStartup?: boolean;
  showCompletedTasks: boolean;
  widgetOpacity: number;
  syncIntervalMinutes: number;
  // Global Reminder & Notification Settings
  notificationsEnabled: boolean;
  soundEnabled: boolean;
  soundProfile: SoundProfile;
  reminderIntervalMinutes: number; // Global interval between repeated reminders (e.g. 1, 2, 3, 5, 10, 15, 30)
  defaultReminderLeadTime: number; // Default lead time for new events (minutes)
  defaultReminderRepeatCount: number; // Default repeat count for new events
  activeTemplateId: string;
}

export interface WindowBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface NotificationPayload {
  eventId: string;
  title: string;
  timeStr: string;
  soundProfile?: SoundProfile;
  soundEnabled?: boolean;
}

export interface DaisyAPI {
  // Tasks
  getTasks: (date: string) => Promise<Task[]>;
  getAllTasks: () => Promise<Task[]>;
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Task>;
  toggleTask: (id: string) => Promise<Task | null>;
  deleteTask: (id: string) => Promise<boolean>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<Task | null>;

  // Local Calendar Events
  getCalendarEvents: (date: string) => Promise<CalendarEvent[]>;
  getAllCalendarEvents: () => Promise<CalendarEvent[]>;
  addCalendarEvent: (event: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => Promise<CalendarEvent>;
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => Promise<CalendarEvent | null>;
  deleteCalendarEvent: (id: string) => Promise<boolean>;

  // Templates (Recurring Daily Tasks)
  getTemplates: () => Promise<DailyTemplate[]>;
  saveTemplate: (template: DailyTemplate) => Promise<DailyTemplate>;
  deleteTemplate: (id: string) => Promise<boolean>;
  resetTemplatesToDefault: () => Promise<DailyTemplate[]>;

  // Settings & Window
  getSettings: () => Promise<AppSettings>;
  saveSettings: (settings: Partial<AppSettings>) => Promise<AppSettings>;
  setWidgetSize: (size: WidgetSize) => Promise<void>;
  setAlwaysOnTop: (flag: boolean) => Promise<void>;
  setWidgetCompact: (isCompact: boolean) => Promise<void>;
  toggleWidgetCompact: () => Promise<void>;
  showWidget: () => Promise<void>;
  getWidgetMode: () => Promise<'full' | 'compact'>;
  moveWidgetBy: (dx: number, dy: number) => Promise<void>;
  setWidgetPosition: (x: number, y: number) => Promise<void>;
  openMainWindow: (tab?: string) => Promise<void>;
  closeWidget: () => Promise<void>;
  minimizeMainWindow: () => Promise<void>;
  maximizeMainWindow: () => Promise<void>;
  closeMainWindow: () => Promise<void>;
  openExternalUrl: (url: string) => Promise<boolean>;
  playNotificationSound: (profile?: SoundProfile) => Promise<void>;
  triggerCommandPalette: () => Promise<void>;
  closeCommandPalette: () => Promise<void>;
  onStateUpdate: (callback: () => void) => () => void;
  onWidgetModeChanged?: (callback: (mode: 'full' | 'compact') => void) => () => void;
  onNotificationTriggered?: (callback: (payload: NotificationPayload) => void) => () => void;
  onOpenCommandPalette?: (callback: () => void) => () => void;
  onFocusCommandInput?: (callback: () => void) => () => void;
  onNavigateTab?: (callback: (tab: string) => void) => () => void;
}

declare global {
  interface Window {
    daisyAPI: DaisyAPI;
  }
}
