import { contextBridge, ipcRenderer } from 'electron';
import { Task, CalendarEvent, AppSettings, WidgetSize } from '../shared/types';

contextBridge.exposeInMainWorld('daisyAPI', {
  // Tasks
  getTasks: (date: string) => ipcRenderer.invoke('tasks:get', date),
  addTask: (taskData: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => ipcRenderer.invoke('tasks:add', taskData),
  toggleTask: (id: string) => ipcRenderer.invoke('tasks:toggle', id),
  deleteTask: (id: string) => ipcRenderer.invoke('tasks:delete', id),
  updateTask: (id: string, updates: Partial<Task>) => ipcRenderer.invoke('tasks:update', id, updates),

  // Local Calendar Events
  getCalendarEvents: (date: string) => ipcRenderer.invoke('calendar:get-events', date),
  addCalendarEvent: (eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>) => ipcRenderer.invoke('calendar:add-event', eventData),
  updateCalendarEvent: (id: string, updates: Partial<CalendarEvent>) => ipcRenderer.invoke('calendar:update-event', id, updates),
  deleteCalendarEvent: (id: string) => ipcRenderer.invoke('calendar:delete-event', id),

  // Settings & Window
  getSettings: () => ipcRenderer.invoke('settings:get'),
  saveSettings: (settings: Partial<AppSettings>) => ipcRenderer.invoke('settings:save', settings),
  setWidgetSize: (size: WidgetSize) => ipcRenderer.invoke('widget:set-size', size),
  setAlwaysOnTop: (flag: boolean) => ipcRenderer.invoke('widget:set-always-on-top', flag),
  openMainWindow: () => ipcRenderer.invoke('window:open-main'),
  closeWidget: () => ipcRenderer.invoke('widget:close'),
  minimizeMainWindow: () => ipcRenderer.invoke('window:minimize-main'),
  maximizeMainWindow: () => ipcRenderer.invoke('window:maximize-main'),
  closeMainWindow: () => ipcRenderer.invoke('window:close-main'),
  openExternalUrl: (url: string) => ipcRenderer.invoke('system:open-url', url),

  onStateUpdate: (callback: () => void) => {
    const handler = () => callback();
    ipcRenderer.on('daisy:state-updated', handler);
    return () => {
      ipcRenderer.removeListener('daisy:state-updated', handler);
    };
  },
});
