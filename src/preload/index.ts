import { contextBridge, ipcRenderer } from 'electron';
import { Task, CalendarEvent, AppSettings, WidgetSize, DailyTemplate, SoundProfile, NotificationPayload } from '../shared/types';

contextBridge.exposeInMainWorld('daisyAPI', {
  // Tasks
  getTasks: (date: string) => ipcRenderer.invoke('tasks:get', date),
  getAllTasks: () => ipcRenderer.invoke('tasks:get-all'),
  addTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => ipcRenderer.invoke('tasks:add', taskData),
  toggleTask: (id: string) => ipcRenderer.invoke('tasks:toggle', id),
  deleteTask: (id: string) => ipcRenderer.invoke('tasks:delete', id),
  updateTask: (id: string, updates: Partial<Task>) => ipcRenderer.invoke('tasks:update', id, updates),

  // Local Calendar Events
  getCalendarEvents: (date: string) => ipcRenderer.invoke('calendar:get-events', date),
  getAllCalendarEvents: () => ipcRenderer.invoke('calendar:get-all-events'),
  addCalendarEvent: (eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => ipcRenderer.invoke('calendar:add-event', eventData),
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => ipcRenderer.invoke('calendar:update-event', id, updates),
  deleteCalendarEvent: (id: string) => ipcRenderer.invoke('calendar:delete-event', id),

  // Templates
  getTemplates: () => ipcRenderer.invoke('templates:get'),
  saveTemplate: (template: DailyTemplate) => ipcRenderer.invoke('templates:save', template),
  deleteTemplate: (id: string) => ipcRenderer.invoke('templates:delete', id),
  resetTemplatesToDefault: () => ipcRenderer.invoke('templates:reset-default'),

  // Settings & Window
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (updates: Partial<AppSettings>) => ipcRenderer.invoke('settings:save', updates),
  setWidgetSize: (size: WidgetSize) => ipcRenderer.invoke('widget:set-size', size),
  setAlwaysOnTop: (flag: boolean) => ipcRenderer.invoke('widget:set-always-on-top', flag),
  setWidgetCompact: (isCompact: boolean) => ipcRenderer.invoke('widget:set-compact', isCompact),
  toggleWidgetCompact: () => ipcRenderer.invoke('widget:toggle-compact'),
  showWidget: () => ipcRenderer.invoke('widget:show'),
  getWidgetMode: () => ipcRenderer.invoke('widget:get-mode'),
  moveWidgetBy: (dx: number, dy: number) => ipcRenderer.invoke('widget:move-by', dx, dy),
  setWidgetPosition: (x: number, y: number) => ipcRenderer.invoke('widget:set-position', x, y),
  openMainWindow: (tab?: string) => ipcRenderer.invoke('window:open-main', tab),
  closeWidget: () => ipcRenderer.invoke('widget:close'),
  minimizeMainWindow: () => ipcRenderer.invoke('window:minimize-main'),
  maximizeMainWindow: () => ipcRenderer.invoke('window:maximize-main'),
  closeMainWindow: () => ipcRenderer.invoke('window:close-main'),
  openExternalUrl: (url: string) => ipcRenderer.invoke('system:open-url', url),
  playNotificationSound: (profile?: SoundProfile) => ipcRenderer.invoke('sound:play', profile),

  // Command Palette
  triggerCommandPalette: () => ipcRenderer.invoke('command:open-palette'),
  closeCommandPalette: () => ipcRenderer.invoke('command:close-palette'),

  // Subscriptions
  onStateUpdate: (callback: () => void) => {
    const subscription = () => callback();
    ipcRenderer.on('daisy:state-updated', subscription);
    return () => {
      ipcRenderer.removeListener('daisy:state-updated', subscription);
    };
  },
  onWidgetModeChanged: (callback: (mode: 'full' | 'compact') => void) => {
    const subscription = (_evt: any, mode: 'full' | 'compact') => callback(mode);
    ipcRenderer.on('daisy:widget-mode-changed', subscription);
    return () => {
      ipcRenderer.removeListener('daisy:widget-mode-changed', subscription);
    };
  },
  onNotificationTriggered: (callback: (payload: NotificationPayload) => void) => {
    const subscription = (_evt: any, payload: NotificationPayload) => callback(payload);
    ipcRenderer.on('daisy:notification-triggered', subscription);
    return () => {
      ipcRenderer.removeListener('daisy:notification-triggered', subscription);
    };
  },
  onOpenCommandPalette: (callback: () => void) => {
    const subscription = () => callback();
    ipcRenderer.on('daisy:open-command-palette', subscription);
    return () => {
      ipcRenderer.removeListener('daisy:open-command-palette', subscription);
    };
  },
  onFocusCommandInput: (callback: () => void) => {
    const subscription = () => callback();
    ipcRenderer.on('daisy:focus-input', subscription);
    return () => {
      ipcRenderer.removeListener('daisy:focus-input', subscription);
    };
  },
  onNavigateTab: (callback: (tab: string) => void) => {
    const subscription = (_evt: any, tab: string) => callback(tab);
    ipcRenderer.on('daisy:navigate-tab', subscription);
    return () => {
      ipcRenderer.removeListener('daisy:navigate-tab', subscription);
    };
  },
});
