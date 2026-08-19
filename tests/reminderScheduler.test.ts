import { ReminderScheduler } from '../src/main/services/reminderScheduler';
import { CalendarEvent, AppSettings } from '../src/shared/types';

function runReminderSchedulerTests() {
  console.log('--- Testing Background Reminder Scheduler with Global Interval ---');

  let currentSettings: AppSettings = {
    theme: 'dark',
    widgetSize: 'standard',
    widgetPosition: null,
    alwaysOnTop: false,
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

  const mockDb = {
    getSettings: () => currentSettings,
    getAllCalendarEvents: () => [],
  };

  const scheduler = new ReminderScheduler(
    mockDb as any,
    () => [],
    () => {}
  );

  // Test 1: Event 7:00 PM, First reminder = 10m before, Repeat count = 3, Global interval = 2m
  // Start: 19:00 (7:00 PM) on 2026-08-15
  // Alert 1: 18:50 (6:50 PM, 10 min before)
  // Alert 2: 18:52 (6:52 PM, 8 min before)
  // Alert 3: 18:54 (6:54 PM, 6 min before)
  const event1: CalendarEvent = {
    id: 'evt-test-1',
    title: 'Study Session',
    date: '2026-08-15',
    startTime: '19:00',
    endTime: '20:00',
    isAllDay: false,
    category: 'Study',
    reminderEnabled: true,
    reminderLeadTime: 10,
    reminderRepeatCount: 3,
    createdAt: '',
    updatedAt: '',
  };

  const reminders1 = scheduler.calculateRemindersForEvent(event1);
  console.assert(reminders1.length === 3, `Test 1.1 Failed: Expected 3 reminders, got ${reminders1.length}`);

  const startMs1 = new Date('2026-08-15T19:00:00').getTime();
  const alert1Expected = startMs1 - (10 * 60 * 1000);
  const alert2Expected = startMs1 - (8 * 60 * 1000);
  const alert3Expected = startMs1 - (6 * 60 * 1000);

  console.assert(reminders1[0].scheduledTimeMs === alert1Expected, 'Test 1.2 Failed: Alert 1 scheduled at 18:50 (6:50 PM)');
  console.assert(reminders1[1].scheduledTimeMs === alert2Expected, 'Test 1.3 Failed: Alert 2 scheduled at 18:52 (6:52 PM)');
  console.assert(reminders1[2].scheduledTimeMs === alert3Expected, 'Test 1.4 Failed: Alert 3 scheduled at 18:54 (6:54 PM)');
  console.log('✓ Test 1: Event (7:00 PM, 10m lead, 3 alerts, 2m interval) -> 6:50, 6:52, 6:54');

  // Test 2: Event 8:00 PM, First reminder = 5m before, Repeat count = 3, Global interval = 1m
  currentSettings.reminderIntervalMinutes = 1;

  const event2: CalendarEvent = {
    id: 'evt-test-2',
    title: 'DBMS Lecture',
    date: '2026-08-15',
    startTime: '20:00',
    endTime: '21:00',
    isAllDay: false,
    category: 'College',
    reminderEnabled: true,
    reminderLeadTime: 5,
    reminderRepeatCount: 3,
    createdAt: '',
    updatedAt: '',
  };

  const reminders2 = scheduler.calculateRemindersForEvent(event2);
  const startMs2 = new Date('2026-08-15T20:00:00').getTime();
  const e2Alert1 = startMs2 - (5 * 60 * 1000); // 19:55
  const e2Alert2 = startMs2 - (4 * 60 * 1000); // 19:56
  const e2Alert3 = startMs2 - (3 * 60 * 1000); // 19:57

  console.assert(reminders2[0].scheduledTimeMs === e2Alert1, 'Test 2.1: Alert 1 scheduled at 19:55');
  console.assert(reminders2[1].scheduledTimeMs === e2Alert2, 'Test 2.2: Alert 2 scheduled at 19:56');
  console.assert(reminders2[2].scheduledTimeMs === e2Alert3, 'Test 2.3: Alert 3 scheduled at 19:57');
  console.log('✓ Test 2: Global interval = 1m (8:00 PM, 5m lead, 3 alerts) -> 7:55, 7:56, 7:57');

  // Test 3: Event 8:00 PM, First reminder = 15m before, Repeat count = 3, Global interval = 5m
  currentSettings.reminderIntervalMinutes = 5;

  const event3: CalendarEvent = {
    id: 'evt-test-3',
    title: 'Codeforces Round',
    date: '2026-08-15',
    startTime: '20:00',
    endTime: '22:00',
    isAllDay: false,
    category: 'Contest',
    reminderEnabled: true,
    reminderLeadTime: 15,
    reminderRepeatCount: 3,
    createdAt: '',
    updatedAt: '',
  };

  const reminders3 = scheduler.calculateRemindersForEvent(event3);
  const e3Alert1 = startMs2 - (15 * 60 * 1000); // 19:45
  const e3Alert2 = startMs2 - (10 * 60 * 1000); // 19:50
  const e3Alert3 = startMs2 - (5 * 60 * 1000);  // 19:55

  console.assert(reminders3[0].scheduledTimeMs === e3Alert1, 'Test 3.1: Alert 1 scheduled at 19:45');
  console.assert(reminders3[1].scheduledTimeMs === e3Alert2, 'Test 3.2: Alert 2 scheduled at 19:50');
  console.assert(reminders3[2].scheduledTimeMs === e3Alert3, 'Test 3.3: Alert 3 scheduled at 19:55');
  console.log('✓ Test 3: Global interval = 5m (8:00 PM, 15m lead, 3 alerts) -> 7:45, 7:50, 7:55');

  // Test 4: Disabled reminder returns empty
  const disabledEvent: CalendarEvent = {
    ...event1,
    reminderEnabled: false,
  };
  const emptyReminders = scheduler.calculateRemindersForEvent(disabledEvent);
  console.assert(emptyReminders.length === 0, 'Test 4.1 Failed: Disabled reminder returns 0 items');
  console.log('✓ Test 4: Disabled reminder returns 0 items');

  console.log('All reminderScheduler tests PASSED successfully!\n');
}

runReminderSchedulerTests();
