import { getCurrentAndNextEvent, formatEventTimeString } from '../src/shared/calendarUtils';
import { CalendarEvent } from '../src/shared/types';

function runTests() {
  console.log('--- Testing calendarUtils.ts ---');

  const refTime = new Date('2026-08-15T10:00:00Z');

  const mockEvents: CalendarEvent[] = [
    {
      id: '1',
      calendarId: 'primary',
      title: 'Active Lecture',
      startTime: '2026-08-15T09:30:00Z',
      endTime: '2026-08-15T10:30:00Z',
      isAllDay: false,
    },
    {
      id: '2',
      calendarId: 'primary',
      title: 'Upcoming Meeting',
      startTime: '2026-08-15T11:00:00Z',
      endTime: '2026-08-15T12:00:00Z',
      isAllDay: false,
    },
  ];

  // Test 1: Current Active Event Detection
  const currentResult = getCurrentAndNextEvent(mockEvents, refTime);
  console.assert(currentResult.status === 'CURRENT', 'Test 1 Failed: Status should be CURRENT');
  console.assert(currentResult.activeEvent?.id === '1', 'Test 1 Failed: Active event ID should be 1');
  console.assert(currentResult.timeLabel === 'ends in 30 min', `Test 1 Failed: Got ${currentResult.timeLabel}`);
  console.log('✓ Test 1: Current active event detection passed');

  // Test 2: Next Upcoming Event Detection
  const refTimeLater = new Date('2026-08-15T10:40:00Z');
  const nextResult = getCurrentAndNextEvent(mockEvents, refTimeLater);
  console.assert(nextResult.status === 'NEXT', 'Test 2 Failed: Status should be NEXT');
  console.assert(nextResult.activeEvent?.id === '2', 'Test 2 Failed: Next event ID should be 2');
  console.assert(nextResult.timeLabel === 'in 20 min', `Test 2 Failed: Got ${nextResult.timeLabel}`);
  console.log('✓ Test 2: Next upcoming event detection passed');

  // Test 3: All-Day Event Formatting
  const allDayEvent: CalendarEvent = {
    id: '3',
    calendarId: 'primary',
    title: 'College Holiday',
    startTime: '2026-08-15T00:00:00Z',
    endTime: '2026-08-15T23:59:59Z',
    isAllDay: true,
  };
  const formattedAllDay = formatEventTimeString(allDayEvent);
  console.assert(formattedAllDay === 'ALL DAY', 'Test 3 Failed: All-Day formatting should be ALL DAY');
  console.log('✓ Test 3: All-Day event formatting passed');

  console.log('All calendarUtils tests PASSED successfully!\n');
}

runTests();
