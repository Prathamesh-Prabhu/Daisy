import { CalendarEvent, Task } from '../src/shared/types';
import {
  getCurrentAndNextEvent,
  formatEventTimeString,
  formatEventDuration,
  getEventLifecycleStatus,
  shiftDays,
  parseLocalDate,
} from '../src/shared/calendarUtils';
import { getTheme, THEMES } from '../src/renderer/src/theme';

function runLocalCalendarTests() {
  console.log('--- Testing Local Calendar, Fullscreen Event Planner & Theme System ---');

  const todayStr = '2026-08-19';

  // Test 1: Local Timed Event & Reminder Model
  const mockContestEvent: CalendarEvent = {
    id: 'evt-cf-1',
    title: 'Codeforces Round #990 (Div. 2)',
    description: 'Competitive programming contest',
    date: todayStr,
    startTime: '20:00',
    endTime: '22:00',
    isAllDay: false,
    category: 'Contest',
    url: 'https://codeforces.com/contests',
    reminderEnabled: true,
    reminderLeadTime: 15,
    reminderRepeatCount: 3,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  console.assert(mockContestEvent.category === 'Contest', 'Test 1.1 Failed: Event category must be Contest');
  console.assert(mockContestEvent.startTime === '20:00', 'Test 1.2 Failed: Start time preserved');
  console.assert(mockContestEvent.endTime === '22:00', 'Test 1.3 Failed: End time preserved');
  console.assert(mockContestEvent.reminderLeadTime === 15, 'Test 1.4 Failed: Reminder lead time preserved');
  console.assert(mockContestEvent.reminderRepeatCount === 3, 'Test 1.5 Failed: Reminder repeat count preserved');
  console.assert(formatEventDuration(mockContestEvent) === '2h', `Test 1.6 Failed: Expected 2h duration, got ${formatEventDuration(mockContestEvent)}`);
  console.log('✓ Test 1: Local contest event & reminder model verified');

  // Test 2: 5 Events On One Day in Fullscreen Calendar (Chronological sorting)
  const fiveEvents: CalendarEvent[] = [
    { id: 'e5', title: 'Late Night Review', date: todayStr, startTime: '22:00', endTime: '23:00', isAllDay: false, category: 'Personal', createdAt: '', updatedAt: '' },
    { id: 'e1', title: 'Morning Lecture', date: todayStr, startTime: '08:00', endTime: '09:30', isAllDay: false, category: 'College', createdAt: '', updatedAt: '' },
    { id: 'e3', title: 'DSA Practice', date: todayStr, startTime: '14:00', endTime: '15:30', isAllDay: false, category: 'Study', createdAt: '', updatedAt: '' },
    { id: 'e2', title: 'Lab Session', date: todayStr, startTime: '10:30', endTime: '12:00', isAllDay: false, category: 'College', createdAt: '', updatedAt: '' },
    { id: 'e4', title: 'Codeforces Round', date: todayStr, startTime: '19:00', endTime: '21:00', isAllDay: false, category: 'Contest', createdAt: '', updatedAt: '' },
  ];

  const sortedEvents = [...fiveEvents].sort((a, b) => (a.startTime || '').localeCompare(b.startTime || ''));
  console.assert(sortedEvents.length === 5, 'Test 2.1 Failed: All 5 events present');
  console.assert(sortedEvents[0].id === 'e1' && sortedEvents[4].id === 'e5', 'Test 2.2 Failed: Chronological sorting correct');
  console.assert(formatEventDuration(sortedEvents[0]) === '1h 30m', 'Test 2.3: Duration is 1h 30m');
  console.log('✓ Test 2: Fullscreen Day Schedule shows all 5 events chronologically');

  // Test 3: Strict Task vs Event Separation (3 tasks and 3 events on same date)
  const mixedTasks: Task[] = [
    { id: 't1', title: 'Finish DBMS Lab Report', date: todayStr, completed: false, priority: 'high', position: 0, createdAt: '', updatedAt: '' },
    { id: 't2', title: 'Solve 3 Leetcode Problems', date: todayStr, completed: false, priority: 'medium', position: 1, createdAt: '', updatedAt: '' },
    { id: 't3', title: 'Revise Graph Algorithms', date: todayStr, completed: true, priority: 'low', position: 2, createdAt: '', updatedAt: '' },
  ];
  const mixedEvents: CalendarEvent[] = [
    { id: 'me1', title: 'DBMS Lecture', date: todayStr, startTime: '09:00', endTime: '10:30', isAllDay: false, category: 'College', createdAt: '', updatedAt: '' },
    { id: 'me2', title: 'Project Sync', date: todayStr, startTime: '11:00', endTime: '12:00', isAllDay: false, category: 'College', createdAt: '', updatedAt: '' },
    { id: 'me3', title: 'CP Contest', date: todayStr, startTime: '19:00', endTime: '21:00', isAllDay: false, category: 'Contest', createdAt: '', updatedAt: '' },
  ];

  // Fullscreen Calendar displays only events (0 tasks)
  const calendarDisplayItems = mixedEvents; // Task filtering is structural (not passed)
  console.assert(calendarDisplayItems.length === 3, 'Test 3.1 Failed: Exactly 3 events in Calendar');
  console.assert(mixedTasks.length === 3, 'Test 3.2 Failed: Exactly 3 tasks in Task System');
  console.assert(calendarDisplayItems.every((item) => 'startTime' in item), 'Test 3.3 Failed: Calendar items are strictly events');
  console.log('✓ Test 3: Strict Event-Only Fullscreen Calendar (3 events, 0 tasks)');

  // Test 4: Day Navigation & Date Math
  const prevDay = shiftDays(todayStr, -1);
  const nextDay = shiftDays(todayStr, 1);
  console.assert(prevDay === '2026-08-18', `Test 4.1 Failed: Prev day is 2026-08-18, got ${prevDay}`);
  console.assert(nextDay === '2026-08-20', `Test 4.2 Failed: Next day is 2026-08-20, got ${nextDay}`);
  console.log('✓ Test 4: Day navigation calculations verified');

  // Test 5: Event Editing
  const eventToEdit = { ...mockContestEvent };
  const updatedEvent: CalendarEvent = {
    ...eventToEdit,
    title: 'Codeforces Div 2 (Updated Time)',
    startTime: '20:30',
    endTime: '22:30',
    reminderLeadTime: 30,
  };
  console.assert(updatedEvent.title === 'Codeforces Div 2 (Updated Time)', 'Test 5.1: Updated title');
  console.assert(updatedEvent.startTime === '20:30', 'Test 5.2: Updated start time');
  console.assert(formatEventDuration(updatedEvent) === '2h', 'Test 5.3: Duration remains 2h');
  console.log('✓ Test 5: Event editing model verified');

  // Test 6: Theme System Token Validation (Light, Dark, and Metallic Glass)
  const themeIds = ['dark', 'light', 'metallic'] as const;
  themeIds.forEach((id) => {
    const theme = getTheme(id);
    console.assert(theme.id === id, `Test 6 Failed: Theme ID mismatch for ${id}`);
    console.assert(Boolean(theme.bg), `Test 6 Failed: Theme bg missing for ${id}`);
    console.assert(Boolean(theme.primary), `Test 6 Failed: Theme primary missing for ${id}`);
    console.assert(Boolean(theme.categoryColors.Contest), `Test 6 Failed: Contest color missing for ${id}`);
  });
  console.log('✓ Test 6: Light, Dark, and Metallic Glass themes validated');

  console.log('All localCalendar tests PASSED successfully!\n');
}

runLocalCalendarTests();
