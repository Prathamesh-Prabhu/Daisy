import { app, BrowserWindow, ipcMain, shell, globalShortcut } from 'electron';
import path from 'path';
import { LocalDatabase } from './database';
import { LocalCalendarService } from './services/calendarService';
import { ReminderScheduler } from './services/reminderScheduler';
import { createWidgetWindow, updateWidgetSize } from './windows/widgetWindow';
import { createMainWindow } from './windows/mainWindow';
import { createCommandWindow } from './windows/commandWindow';
import { AppSettings, WidgetSize, DailyTemplate, SoundProfile } from '../shared/types';

// Set application user model ID for proper Windows taskbar grouping & icon display
app.setAppUserModelId('com.prathamesh.daisy');

// Ensure single instance execution
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
}

let widgetWin: BrowserWindow | null = null;
let mainWin: BrowserWindow | null = null;
let commandWin: BrowserWindow | null = null;
let db: LocalDatabase;
let calendarService: LocalCalendarService;
let reminderScheduler: ReminderScheduler;
let moveDebounceTimer: NodeJS.Timeout | null = null;

const isDev = process.env.VITE_DEV_SERVER_URL !== undefined || !app.isPackaged;

function getRendererUrl(hashRoute = ''): string {
  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    return `${process.env.VITE_DEV_SERVER_URL}#${hashRoute}`;
  }
  const indexPath = path.join(app.getAppPath(), 'dist/index.html');
  return `file://${indexPath}#${hashRoute}`;
}

export function setupAutoLaunch() {
  if (app.isPackaged) {
    try {
      app.setLoginItemSettings({
        openAtLogin: true,
        path: process.execPath,
        args: ['--autostart'],
      });
    } catch (err) {
      console.error('Failed to configure Windows login item settings:', err);
    }
  }
}

function broadcastStateUpdate() {
  if (widgetWin && !widgetWin.isDestroyed()) {
    widgetWin.webContents.send('daisy:state-updated');
  }
  if (mainWin && !mainWin.isDestroyed()) {
    mainWin.webContents.send('daisy:state-updated');
  }
  if (commandWin && !commandWin.isDestroyed()) {
    commandWin.webContents.send('daisy:state-updated');
  }
  if (reminderScheduler) {
    reminderScheduler.refresh();
  }
}

function focusAppWindow() {
  if (mainWin && !mainWin.isDestroyed()) {
    if (mainWin.isMinimized()) mainWin.restore();
    mainWin.show();
    mainWin.focus();
  } else if (widgetWin && !widgetWin.isDestroyed()) {
    widgetWin.show();
    widgetWin.focus();
  } else {
    openMainWindowInternal();
  }
}

function openMainWindowInternal(tab?: string): BrowserWindow {
  if (mainWin && !mainWin.isDestroyed()) {
    if (mainWin.isMinimized()) mainWin.restore();
    mainWin.show();
    mainWin.focus();
    if (tab) {
      mainWin.webContents.send('daisy:navigate-tab', tab);
    }
    return mainWin;
  }
  mainWin = createMainWindow();
  mainWin.loadURL(getRendererUrl('main'));
  mainWin.once('ready-to-show', () => {
    if (tab && mainWin && !mainWin.isDestroyed()) {
      mainWin.webContents.send('daisy:navigate-tab', tab);
    }
  });
  mainWin.on('closed', () => {
    mainWin = null;
  });
  return mainWin;
}

function toggleCommandPaletteGlobal() {
  if (!commandWin || commandWin.isDestroyed()) {
    commandWin = createCommandWindow();
    commandWin.loadURL(getRendererUrl('command'));
  }

  if (commandWin.isVisible()) {
    commandWin.hide();
  } else {
    commandWin.show();
    commandWin.focus();
    commandWin.webContents.send('daisy:focus-input');
  }
}

function closeCommandPaletteInternal() {
  if (commandWin && !commandWin.isDestroyed() && commandWin.isVisible()) {
    commandWin.hide();
  }
}

function saveWidgetPositionNow() {
  if (widgetWin && !widgetWin.isDestroyed()) {
    const [x, y] = widgetWin.getPosition();
    db.saveSettings({ widgetPosition: { x, y } });
  }
}

function registerIpcHandlers() {
  // Tasks IPC
  ipcMain.handle('tasks:get', (_evt, date: string) => {
    return db.getTasks(date);
  });

  ipcMain.handle('tasks:get-all', () => {
    return db.getAllTasks();
  });

  ipcMain.handle('tasks:add', (_evt, taskData) => {
    const created = db.addTask(taskData);
    broadcastStateUpdate();
    return created;
  });

  ipcMain.handle('tasks:toggle', (_evt, id: string) => {
    const updated = db.toggleTask(id);
    broadcastStateUpdate();
    return updated;
  });

  ipcMain.handle('tasks:delete', (_evt, id: string) => {
    const deleted = db.deleteTask(id);
    broadcastStateUpdate();
    return deleted;
  });

  ipcMain.handle('tasks:update', (_evt, id: string, updates) => {
    const updated = db.updateTask(id, updates);
    broadcastStateUpdate();
    return updated;
  });

  // Local Calendar Events IPC
  ipcMain.handle('calendar:get-events', (_evt, date: string) => {
    return calendarService.getEventsForDate(date);
  });

  ipcMain.handle('calendar:get-all-events', () => {
    return calendarService.getAllEvents();
  });

  ipcMain.handle('calendar:add-event', (_evt, eventData) => {
    const created = calendarService.addEvent(eventData);
    broadcastStateUpdate();
    return created;
  });

  ipcMain.handle('calendar:update-event', (_evt, id: string, updates) => {
    const updated = calendarService.updateEvent(id, updates);
    broadcastStateUpdate();
    return updated;
  });

  ipcMain.handle('calendar:delete-event', (_evt, id: string) => {
    const deleted = calendarService.deleteEvent(id);
    broadcastStateUpdate();
    return deleted;
  });

  // Templates IPC
  ipcMain.handle('templates:get', () => {
    return db.getTemplates();
  });

  ipcMain.handle('templates:save', (_evt, template: DailyTemplate) => {
    const saved = db.saveTemplate(template);
    broadcastStateUpdate();
    return saved;
  });

  ipcMain.handle('templates:delete', (_evt, id: string) => {
    const deleted = db.deleteTemplate(id);
    broadcastStateUpdate();
    return deleted;
  });

  ipcMain.handle('templates:reset-default', () => {
    const templates = db.resetTemplatesToDefault();
    broadcastStateUpdate();
    return templates;
  });

  // Settings IPC
  ipcMain.handle('settings:get', () => {
    return db.getSettings();
  });

  ipcMain.handle('settings:save', (_evt, updates: Partial<AppSettings>) => {
    const updated = db.saveSettings(updates);
    if (widgetWin && !widgetWin.isDestroyed()) {
      if (updates.alwaysOnTop !== undefined) {
        widgetWin.setAlwaysOnTop(updates.alwaysOnTop);
      }
      if (updates.widgetSize !== undefined) {
        updateWidgetSize(widgetWin, updates.widgetSize);
      }
    }
    broadcastStateUpdate();
    return updated;
  });

  // Notification Sound & Test IPC
  ipcMain.handle('sound:play', (_evt, profile?: SoundProfile) => {
    const settings = db.getSettings();
    const soundProfile = profile || settings.soundProfile;
    const windows = [mainWin, widgetWin, commandWin];
    for (const win of windows) {
      if (win && !win.isDestroyed()) {
        win.webContents.send('daisy:play-sound', soundProfile);
      }
    }
  });

  ipcMain.handle('reminders:trigger-test', () => {
    reminderScheduler.triggerTestReminder();
  });

  // Command Palette IPC
  ipcMain.handle('command:open-palette', () => {
    toggleCommandPaletteGlobal();
  });

  ipcMain.handle('command:close-palette', () => {
    closeCommandPaletteInternal();
  });

  // Window IPC
  ipcMain.handle('widget:set-size', (_evt, size: WidgetSize) => {
    db.saveSettings({ widgetSize: size });
    if (widgetWin && !widgetWin.isDestroyed()) {
      updateWidgetSize(widgetWin, size);
      saveWidgetPositionNow();
    }
    broadcastStateUpdate();
  });

  ipcMain.handle('widget:set-always-on-top', (_evt, flag: boolean) => {
    db.saveSettings({ alwaysOnTop: flag });
    if (widgetWin && !widgetWin.isDestroyed()) {
      widgetWin.setAlwaysOnTop(flag);
    }
    broadcastStateUpdate();
  });

  ipcMain.handle('window:open-main', (_evt, tab?: string) => {
    openMainWindowInternal(tab);
  });

  ipcMain.handle('window:minimize-main', () => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.minimize();
    }
  });

  ipcMain.handle('window:maximize-main', () => {
    if (mainWin && !mainWin.isDestroyed()) {
      if (mainWin.isMaximized()) {
        mainWin.unmaximize();
      } else {
        mainWin.maximize();
      }
    }
  });

  ipcMain.handle('window:close-main', () => {
    if (mainWin && !mainWin.isDestroyed()) {
      mainWin.close();
    }
  });

  ipcMain.handle('widget:close', () => {
    if (widgetWin && !widgetWin.isDestroyed()) {
      saveWidgetPositionNow();
      widgetWin.close();
    }
  });

  ipcMain.handle('system:open-url', async (_evt, targetUrl: string) => {
    if (typeof targetUrl === 'string' && (targetUrl.startsWith('http://') || targetUrl.startsWith('https://'))) {
      await shell.openExternal(targetUrl);
      return true;
    }
    return false;
  });
}

app.on('second-instance', () => {
  focusAppWindow();
});

app.whenReady().then(() => {
  db = new LocalDatabase();
  calendarService = new LocalCalendarService(db);

  reminderScheduler = new ReminderScheduler(
    db,
    () => [mainWin, widgetWin],
    () => focusAppWindow()
  );
  reminderScheduler.start();

  registerIpcHandlers();

  // Always ensure Daisy is registered to launch automatically with Windows
  setupAutoLaunch();

  // Register Global Keyboard Shortcut: Ctrl + Space
  try {
    const registered = globalShortcut.register('CommandOrControl+Space', () => {
      toggleCommandPaletteGlobal();
    });
    if (!registered) {
      console.warn('Failed to register global CommandOrControl+Space shortcut');
    }
  } catch (err) {
    console.error('Error registering global shortcut:', err);
  }

  const settings = db.getSettings();

  // 1. Show the desktop widget at startup
  widgetWin = createWidgetWindow(settings);
  widgetWin.loadURL(getRendererUrl('widget'));

  // 2. Pre-create the Command Palette window in background for zero-latency popping
  commandWin = createCommandWindow();
  commandWin.loadURL(getRendererUrl('command'));

  // Track and persist widget position on move with debouncing
  widgetWin.on('move', () => {
    if (moveDebounceTimer) clearTimeout(moveDebounceTimer);
    moveDebounceTimer = setTimeout(() => {
      saveWidgetPositionNow();
    }, 250);
  });

  widgetWin.on('moved', () => {
    if (moveDebounceTimer) clearTimeout(moveDebounceTimer);
    saveWidgetPositionNow();
  });

  widgetWin.on('close', () => {
    saveWidgetPositionNow();
  });

  widgetWin.on('closed', () => {
    widgetWin = null;
  });
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  if (reminderScheduler) {
    reminderScheduler.stop();
  }
});

app.on('before-quit', () => {
  saveWidgetPositionNow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
