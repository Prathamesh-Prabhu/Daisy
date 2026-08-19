import {
  getCurrentAndNextEvent,
  filterActiveAndUpcomingEvents,
  getEventLifecycleStatus,
  formatEventTimeString,
  getLocalTodayStr,
  shiftDays,
} from '../src/shared/calendarUtils';
import { CalendarEvent } from '../src/shared/types';

function runCalendarUtilsTests() {
  console.log('--- Testing Live Real-Time Event Status & Lifecycle Engine ---');

  const todayStr = '2026-08-19';

  // Base Event A: 19:00 - 20:00 (7:00 PM - 8:00 PM)
  const eventA: CalendarEvent = {
    id: 'evt-a',
    title: 'Study Session',
    date: todayStr,
    startTime: '19:00',
    endTime: '20:00',
    isAllDay: false,
    category: 'Study',
    createdAt: '',
    updatedAt: '',
  };

  // Base Event B: 20:30 - 21:00 (8:30 PM - 9:00 PM)
  const eventB: CalendarEvent = {
    id: 'evt-b',
    title: 'CP Contest Round',
    date: todayStr,
    startTime: '20:30',
    endTime: '21:00',
    isAllDay: false,
    category: 'Contest',
    createdAt: '',
    updatedAt: '',
  };

  const dayEvents = [eventA, eventB];

  // ==========================================
  // TEST 1: Event 1 minute before start, at start, at end
  // ==========================================
  // Event starts at 19:00 (7:00 PM) and ends at 20:00 (8:00 PM)
  // At 6:59 PM (18:59:00): NEXT (In 1 min)
  const t659 = new Date(`${todayStr}T18:59:00`);
  const res659 = getCurrentAndNextEvent([eventA], t659, todayStr);
  console.assert(res659.status === 'NEXT', 'Test 1.1 Failed: 6:59 PM should be NEXT');
  console.assert(res659.timeLabel === 'in 1 min', `Test 1.2 Failed: Expected "in 1 min", got "${res659.timeLabel}"`);
  console.assert(getEventLifecycleStatus(eventA, t659) === 'UPCOMING', 'Test 1.3: Lifecycle is UPCOMING');

  // At 7:00 PM (19:00:00): NOW (Ends in 60 min)
  const t700 = new Date(`${todayStr}T19:00:00`);
  const res700 = getCurrentAndNextEvent([eventA], t700, todayStr);
  console.assert(res700.status === 'CURRENT', 'Test 1.4 Failed: 7:00 PM should be CURRENT (NOW)');
  console.assert(res700.timeLabel === 'ends in 60 min', `Test 1.5 Failed: Expected "ends in 60 min", got "${res700.timeLabel}"`);
  console.assert(getEventLifecycleStatus(eventA, t700) === 'NOW', 'Test 1.6: Lifecycle is NOW');

  // At 7:30 PM (19:30:00): NOW (Ends in 30 min)
  const t730 = new Date(`${todayStr}T19:30:00`);
  const res730 = getCurrentAndNextEvent([eventA], t730, todayStr);
  console.assert(res730.status === 'CURRENT', 'Test 1.7 Failed: 7:30 PM should be CURRENT (NOW)');
  console.assert(res730.timeLabel === 'ends in 30 min', `Test 1.8 Failed: Expected "ends in 30 min", got "${res730.timeLabel}"`);

  // At 8:00 PM (20:00:00): Event finished (removed from active/upcoming)
  const t800 = new Date(`${todayStr}T20:00:00`);
  const res800 = getCurrentAndNextEvent([eventA], t800, todayStr);
  console.assert(res800.status === 'NONE', 'Test 1.9 Failed: 8:00 PM should be NONE for finished event');
  console.assert(getEventLifecycleStatus(eventA, t800) === 'FINISHED', 'Test 1.10: Lifecycle is FINISHED');
  const activeList800 = filterActiveAndUpcomingEvents([eventA], t800, todayStr);
  console.assert(activeList800.length === 0, 'Test 1.11 Failed: Finished event removed from active list');
  console.log('✓ TEST 1: Event transitions 6:59 NEXT -> 7:00 NOW -> 7:30 NOW -> 8:00 FINISHED');

  // ==========================================
  // TEST 2: Two Events (7:00–8:00 Event A, 8:30–9:00 Event B)
  // ==========================================
  // At 7:30: NOW Event A
  const t2_730 = new Date(`${todayStr}T19:30:00`);
  const res2_730 = getCurrentAndNextEvent(dayEvents, t2_730, todayStr);
  console.assert(res2_730.status === 'CURRENT' && res2_730.activeEvent?.id === 'evt-a', 'Test 2.1: At 7:30, NOW is Event A');

  // At 8:00: NEXT Event B
  const t2_800 = new Date(`${todayStr}T20:00:00`);
  const res2_800 = getCurrentAndNextEvent(dayEvents, t2_800, todayStr);
  console.assert(res2_800.status === 'NEXT' && res2_800.activeEvent?.id === 'evt-b', 'Test 2.2: At 8:00, NEXT is Event B');
  console.assert(res2_800.timeLabel === 'in 30 min', `Test 2.3: Expected "in 30 min", got "${res2_800.timeLabel}"`);

  // At 8:30: NOW Event B
  const t2_830 = new Date(`${todayStr}T20:30:00`);
  const res2_830 = getCurrentAndNextEvent(dayEvents, t2_830, todayStr);
  console.assert(res2_830.status === 'CURRENT' && res2_830.activeEvent?.id === 'evt-b', 'Test 2.4: At 8:30, NOW is Event B');
  console.assert(res2_830.timeLabel === 'ends in 30 min', `Test 2.5: Expected "ends in 30 min", got "${res2_830.timeLabel}"`);

  // At 9:00: No upcoming events
  const t2_900 = new Date(`${todayStr}T21:00:00`);
  const res2_900 = getCurrentAndNextEvent(dayEvents, t2_900, todayStr);
  console.assert(res2_900.status === 'NONE', 'Test 2.6: At 9:00, status is NONE (no upcoming events)');
  const activeList900 = filterActiveAndUpcomingEvents(dayEvents, t2_900, todayStr);
  console.assert(activeList900.length === 0, 'Test 2.7: Both finished events removed from active list');
  console.log('✓ TEST 2: Two sequential events: 7:30 NOW(A) -> 8:00 NEXT(B) -> 8:30 NOW(B) -> 9:00 NONE');

  // ==========================================
  // TEST 3 & 4: Continuous Transition NEXT -> NOW -> FINISHED
  // ==========================================
  const tPreStart = new Date(`${todayStr}T18:59:59`);
  const tAtStart = new Date(`${todayStr}T19:00:00`);
  const tPreEnd = new Date(`${todayStr}T19:59:59`);
  const tAtEnd = new Date(`${todayStr}T20:00:00`);

  console.assert(getEventLifecycleStatus(eventA, tPreStart) === 'UPCOMING', 'Test 3.1: 18:59:59 is UPCOMING');
  console.assert(getEventLifecycleStatus(eventA, tAtStart) === 'NOW', 'Test 3.2: 19:00:00 is NOW');
  console.assert(getEventLifecycleStatus(eventA, tPreEnd) === 'NOW', 'Test 4.1: 19:59:59 is NOW');
  console.assert(getEventLifecycleStatus(eventA, tAtEnd) === 'FINISHED', 'Test 4.2: 20:00:00 is FINISHED');
  console.log('✓ TEST 3 & 4: Exact boundary precision verified (18:59:59 UPCOMING -> 19:00:00 NOW -> 20:00:00 FINISHED)');

  // ==========================================
  // TEST 5: Restart / query after event has already finished
  // ==========================================
  const tAfter = new Date(`${todayStr}T22:00:00`);
  const resAfter = getCurrentAndNextEvent([eventA], tAfter, todayStr);
  console.assert(resAfter.status === 'NONE', 'Test 5.1: Finished event is never returned as NOW or NEXT');
  console.log('✓ TEST 5: Finished event is not shown as NEXT or NOW after restart');

  // ==========================================
  // TEST 6: Yesterday Navigation
  // ==========================================
  const yesterdayStr = shiftDays(todayStr, -1);
  const yesterdayEvent: CalendarEvent = {
    ...eventA,
    date: yesterdayStr,
  };
  const resYesterday = getCurrentAndNextEvent([yesterdayEvent], t730, yesterdayStr);
  console.assert(resYesterday.status === 'NONE', 'Test 6.1: Yesterday events are not shown as NOW on today clock');
  console.assert(getEventLifecycleStatus(yesterdayEvent, t730) === 'FINISHED', 'Test 6.2: Yesterday event status is FINISHED');
  console.log('✓ TEST 6: Yesterday events not incorrectly shown as NOW');

  // ==========================================
  // TEST 7: Tomorrow Navigation
  // ==========================================
  const tomorrowStr = shiftDays(todayStr, 1);
  const tomorrowEvent: CalendarEvent = {
    ...eventA,
    date: tomorrowStr,
  };
  const resTomorrow = getCurrentAndNextEvent([tomorrowEvent], t730, tomorrowStr);
  console.assert(resTomorrow.status === 'NONE', 'Test 7.1: Tomorrow events not shown as NOW on today clock');
  console.assert(getEventLifecycleStatus(tomorrowEvent, t730) === 'UPCOMING', 'Test 7.2: Tomorrow event status is UPCOMING');
  console.log('✓ TEST 7: Tomorrow events shown as upcoming/planned, not NOW');

  console.log('All calendarUtils tests PASSED successfully!\n');
}

runCalendarUtilsTests();
