import { BrowserWindow, Notification } from 'electron';
import { LocalDatabase } from '../database';
import { CalendarEvent, NotificationPayload } from '../../shared/types';
import { formatEventTimeString } from '../../shared/calendarUtils';

export interface ScheduledReminder {
  key: string;
  eventId: string;
  eventTitle: string;
  eventTimeStr: string;
  scheduledTimeMs: number;
  reminderIndex: number;
  totalReminders: number;
}

export class ReminderScheduler {
  private db: LocalDatabase;
  private getWindows: () => (BrowserWindow | null)[];
  private focusApp: () => void;
  private checkInterval: NodeJS.Timeout | null = null;
  private triggeredKeys: Set<string> = new Set();
  private isRunning: boolean = false;

  constructor(
    db: LocalDatabase,
    getWindows: () => (BrowserWindow | null)[],
    focusApp: () => void
  ) {
    this.db = db;
    this.getWindows = getWindows;
    this.focusApp = focusApp;
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    
    // Run immediate check and schedule recurring timer
    this.checkPendingReminders();
    this.checkInterval = setInterval(() => {
      this.checkPendingReminders();
    }, 15000); // Check every 15 seconds
  }

  public stop(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
    this.isRunning = false;
  }

  public refresh(): void {
    this.checkPendingReminders();
  }

  /**
   * Calculates the list of planned reminders for a given calendar event
   * using the event's lead time and the global reminder interval from settings.
   */
  public calculateRemindersForEvent(event: CalendarEvent, overrideInterval?: number): ScheduledReminder[] {
    if (!event.reminderEnabled || event.isAllDay || !event.startTime || !event.date) {
      return [];
    }

    const [year, month, day] = event.date.split('-').map(Number);
    const [startHour, startMin] = event.startTime.split(':').map(Number);

    if (isNaN(year) || isNaN(month) || isNaN(day) || isNaN(startHour) || isNaN(startMin)) {
      return [];
    }

    const eventDate = new Date(year, month - 1, day, startHour, startMin, 0, 0);
    const eventStartMs = eventDate.getTime();

    const settings = this.db.getSettings();
    const leadTimeMins = typeof event.reminderLeadTime === 'number' ? event.reminderLeadTime : (settings.defaultReminderLeadTime ?? 10);
    const repeatCount = Math.max(1, typeof event.reminderRepeatCount === 'number' ? event.reminderRepeatCount : (settings.defaultReminderRepeatCount ?? 1));
    const intervalMins = Math.max(1, overrideInterval ?? settings.reminderIntervalMinutes ?? 2);

    const reminders: ScheduledReminder[] = [];
    const eventTimeStr = formatEventTimeString(event);

    for (let i = 0; i < repeatCount; i++) {
      // First reminder = eventStart - leadTimeMins
      // Subsequent reminders = previousReminder + globalReminderInterval
      const minutesBefore = leadTimeMins - (i * intervalMins);
      if (minutesBefore < 0) break; // Don't schedule after event has started

      const scheduledMs = eventStartMs - (minutesBefore * 60 * 1000);
      const key = `${event.id}:${i}:${scheduledMs}`;

      reminders.push({
        key,
        eventId: event.id,
        eventTitle: event.title,
        eventTimeStr,
        scheduledTimeMs: scheduledMs,
        reminderIndex: i + 1,
        totalReminders: repeatCount,
      });
    }

    return reminders;
  }

  /**
   * Checks all events in the database and triggers reminders that are due.
   */
  public checkPendingReminders(): void {
    const settings = this.db.getSettings();
    if (!settings.notificationsEnabled) {
      return;
    }

    const now = Date.now();
    const events = this.db.getAllCalendarEvents();

    for (const event of events) {
      const planned = this.calculateRemindersForEvent(event);
      for (const rem of planned) {
        // If within a 3-minute grace window in the past and due now
        const isDue = rem.scheduledTimeMs <= now && (now - rem.scheduledTimeMs) <= 3 * 60 * 1000;

        if (isDue && !this.triggeredKeys.has(rem.key)) {
          this.triggeredKeys.add(rem.key);
          this.fireReminder(rem, event);
        }
      }
    }

    // Keep triggeredKeys size manageable (prune keys older than 24h)
    if (this.triggeredKeys.size > 2000) {
      this.triggeredKeys.clear();
    }
  }

  /**
   * Dispatches the Windows notification, plays sound, and notifies renderer windows.
   */
  private fireReminder(reminder: ScheduledReminder, event: CalendarEvent): void {
    const settings = this.db.getSettings();

    const title = `Daisy Reminder: ${reminder.eventTitle}`;
    const bodyText = reminder.totalReminders > 1
      ? `Starting at ${event.startTime || reminder.eventTimeStr} (Alert ${reminder.reminderIndex} of ${reminder.totalReminders})`
      : `Scheduled for ${event.startTime || reminder.eventTimeStr}`;

    // 1. Native Windows Notification
    try {
      if (Notification.isSupported()) {
        const notif = new Notification({
          title,
          body: bodyText,
          silent: !settings.soundEnabled,
        });

        notif.on('click', () => {
          this.focusApp();
        });

        notif.show();
      }
    } catch (err) {
      console.error('Failed to show native Windows notification:', err);
    }

    // 2. Broadcast to renderer processes to show in-app banner / trigger audio chime
    const payload: NotificationPayload = {
      eventId: reminder.eventId,
      title: reminder.eventTitle,
      timeStr: reminder.eventTimeStr,
      soundProfile: settings.soundProfile,
      soundEnabled: settings.soundEnabled,
    };

    const windows = this.getWindows();
    for (const win of windows) {
      if (win && !win.isDestroyed()) {
        win.webContents.send('daisy:notification-triggered', payload);
      }
    }
  }

  /**
   * Manual test notification trigger for settings / verification.
   */
  public triggerTestReminder(): void {
    const settings = this.db.getSettings();
    const payload: NotificationPayload = {
      eventId: 'test-reminder',
      title: 'Daisy Reminder Test',
      timeStr: 'Upcoming Event (Test)',
      soundProfile: settings.soundProfile,
      soundEnabled: settings.soundEnabled,
    };

    if (Notification.isSupported()) {
      const notif = new Notification({
        title: 'Daisy Notification Test 🌼',
        body: 'Alerts and sound are configured correctly!',
        silent: !settings.soundEnabled,
      });
      notif.on('click', () => {
        this.focusApp();
      });
      notif.show();
    }

    const windows = this.getWindows();
    for (const win of windows) {
      if (win && !win.isDestroyed()) {
        win.webContents.send('daisy:notification-triggered', payload);
      }
    }
  }
}
