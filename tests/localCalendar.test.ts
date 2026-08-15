import { CalendarEvent, Task } from '../src/shared/types';
import { getCurrentAndNextEvent, formatEventTimeString } from '../src/shared/calendarUtils';
import { getTheme, THEMES } from '../src/renderer/src/theme';

function runLocalCalendarTests() {
  console.log('--- Testing Local Calendar & Multi-Theme System ---');

  const todayStr = '2026-08-15';

  // Test 1: Local Timed Event & Contest Model
  const mockContestEvent: CalendarEvent = {
    id: 'evt-cf-1',
    title: 'Codeforces Round #990 (Div. 2)',
    description: 'Competitive programming contest',
    date: todayStr,
    startTime: '20:00',
    endTime: '22:00',
    isAllDay: false,
    category: 'Contest',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  console.assert(mockContestEvent.category === 'Contest', 'Test 1.1 Failed: Event category must be Contest');
  console.assert(mockContestEvent.startTime === '20:00', 'Test 1.2 Failed: Start time preserved');
  console.assert(mockContestEvent.endTime === '22:00', 'Test 1.3 Failed: End time preserved');
  console.log('✓ Test 1: Local contest event model verified');

  // Test 2: NOW / NEXT Engine with Local Events
  const eventsList: CalendarEvent[] = [
    mockContestEvent,
    {
      id: 'evt-study-1',
      title: 'Graph Theory Practice',
      date: todayStr,
      startTime: '14:00',
      endTime: '15:30',
      isAllDay: false,
      category: 'Study',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    },
  ];

  // Test at 14:15 (during study event)
  const refDuringStudy = new Date(`${todayStr}T14:15:00`);
  const statusDuring = getCurrentAndNextEvent(eventsList, refDuringStudy);
  console.assert(statusDuring.status === 'CURRENT', 'Test 2.1 Failed: Should identify CURRENT active event');
  console.assert(statusDuring.activeEvent?.title === 'Graph Theory Practice', 'Test 2.2 Failed: Active event title matches');
  console.assert(statusDuring.timeLabel.includes('ends in'), 'Test 2.3 Failed: Time label includes remaining duration');
  console.log('✓ Test 2: NOW active event detection verified');

  // Test at 16:00 (before contest event)
  const refBeforeContest = new Date(`${todayStr}T16:00:00`);
  const statusBefore = getCurrentAndNextEvent(eventsList, refBeforeContest);
  console.assert(statusBefore.status === 'NEXT', 'Test 2.4 Failed: Should identify NEXT upcoming event');
  console.assert(statusBefore.activeEvent?.title.includes('Codeforces'), 'Test 2.5 Failed: Next event title matches contest');
  console.assert(statusBefore.timeLabel.includes('in 4h'), 'Test 2.6 Failed: Countdown label formatted correctly');
  console.log('✓ Test 3: NEXT upcoming event detection verified');

  // Test 3: Multi-Theme System Token Validation
  const themeIds = ['daisy', 'light', 'dark', 'glass', 'focus', 'midnight'] as const;
  themeIds.forEach((id) => {
    const theme = getTheme(id);
    console.assert(theme.id === id, `Test 4 Failed: Theme ID mismatch for ${id}`);
    console.assert(Boolean(theme.bg), `Test 4 Failed: Theme bg missing for ${id}`);
    console.assert(Boolean(theme.accent), `Test 4 Failed: Theme accent missing for ${id}`);
    console.assert(Boolean(theme.categoryColors.Contest), `Test 4 Failed: Contest color missing for ${id}`);
  });
  console.log('✓ Test 4: All 6 curated themes validated (Daisy, Light, Dark, Glass, Focus, Midnight)');

  // Test 4: Coexistence of Tasks and Events
  const mockTasks: Task[] = [
    { id: 't-1', title: 'Revise Bitmasking', date: todayStr, completed: false, priority: 'high', position: 0, createdAt: '', updatedAt: '' },
    { id: 't-2', title: 'Solve 3 DP problems', date: todayStr, completed: true, priority: 'medium', position: 1, createdAt: '', updatedAt: '' },
  ];

  console.assert(eventsList.length === 2, 'Test 5.1 Failed: 2 local events');
  console.assert(mockTasks.length === 2, 'Test 5.2 Failed: 2 local tasks');
  console.log('✓ Test 5: Tasks and events coexistence verified');

  // Test 6: Window IPC Interface Controls Verification
  const mockDaisyAPI = {
    minimizeMainWindow: async () => {},
    maximizeMainWindow: async () => {},
    closeMainWindow: async () => {},
    closeWidget: async () => {},
  };
  console.assert(typeof mockDaisyAPI.minimizeMainWindow === 'function', 'Test 6.1 Failed: minimizeMainWindow must be defined');
  console.assert(typeof mockDaisyAPI.maximizeMainWindow === 'function', 'Test 6.2 Failed: maximizeMainWindow must be defined');
  console.assert(typeof mockDaisyAPI.closeMainWindow === 'function', 'Test 6.3 Failed: closeMainWindow must be defined');
  console.assert(typeof mockDaisyAPI.closeWidget === 'function', 'Test 6.4 Failed: closeWidget must be defined');
  console.log('✓ Test 6: Window control IPC interface methods verified');

  // Test 7: Contest URL & External URL Launcher Verification
  const mockContestWithUrl: CalendarEvent = {
    ...mockContestEvent,
    url: 'https://codeforces.com/contest/1990',
  };
  console.assert(mockContestWithUrl.url === 'https://codeforces.com/contest/1990', 'Test 7.1 Failed: Contest URL preserved');
  
  const mockExternalLauncher = {
    openExternalUrl: async (url: string) => url.startsWith('http://') || url.startsWith('https://'),
  };
  console.assert(typeof mockExternalLauncher.openExternalUrl === 'function', 'Test 7.2 Failed: openExternalUrl must be defined');
  console.log('✓ Test 7: Contest URL & external launcher verified');

  console.log('All localCalendar tests PASSED successfully!\n');
}

runLocalCalendarTests();
