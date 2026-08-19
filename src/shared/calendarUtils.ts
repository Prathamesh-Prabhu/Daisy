import { CalendarEvent } from './types';

export type EventLifecycleStatus = 'UPCOMING' | 'NOW' | 'FINISHED';

export interface CurrentNextEventStatus {
  status: 'CURRENT' | 'NEXT' | 'NONE';
  activeEvent: CalendarEvent | null;
  timeLabel: string; // e.g. "ends in 60 min", "ends in 30 min", "in 1 min", "in 45 min"
}

/**
 * Returns the user's current local date in YYYY-MM-DD format (no UTC shifts).
 */
export function getLocalTodayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Formats a Date object to YYYY-MM-DD using local time components.
 */
export function formatLocalDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Parses YYYY-MM-DD into a local Date object.
 */
export function parseLocalDate(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d || 1);
}

/**
 * Offsets a YYYY-MM-DD string by a given number of days.
 */
export function shiftDays(dateStr: string, offset: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, m - 1, d + offset);
  return formatLocalDate(dt);
}

export function parseEventDate(event: CalendarEvent, timeStr?: string): Date {
  const dateBase = event.date || getLocalTodayStr();
  if (!timeStr) {
    return new Date(`${dateBase}T00:00:00`);
  }
  if (timeStr.includes('T')) {
    return new Date(timeStr);
  }
  return new Date(`${dateBase}T${timeStr.length === 5 ? timeStr + ':00' : timeStr}`);
}

/**
 * Evaluates the real-time lifecycle status of a single event relative to referenceTime.
 * - 'UPCOMING': Event start time is in the future
 * - 'NOW': Event is currently ongoing (start <= now < end)
 * - 'FINISHED': Event end time has passed (now >= end)
 */
export function getEventLifecycleStatus(
  event: CalendarEvent,
  referenceTime: Date = new Date()
): EventLifecycleStatus {
  const todayStr = formatLocalDate(referenceTime);
  const eventDate = event.date || todayStr;

  if (eventDate < todayStr) {
    return 'FINISHED';
  }
  if (eventDate > todayStr) {
    return 'UPCOMING';
  }

  // Same day (today)
  if (event.isAllDay || !event.startTime) {
    return 'NOW';
  }

  const nowMs = referenceTime.getTime();
  const startMs = parseEventDate(event, event.startTime).getTime();
  const endMs = parseEventDate(event, event.endTime || event.startTime).getTime();

  if (nowMs < startMs) {
    return 'UPCOMING';
  }
  if (nowMs >= startMs && nowMs < endMs) {
    return 'NOW';
  }
  return 'FINISHED';
}

/**
 * Filters a day's event list for the active/upcoming schedule display.
 * For today: excludes FINISHED events (end <= now).
 * For past/future days: preserves the day's event list as recorded.
 */
export function filterActiveAndUpcomingEvents(
  events: CalendarEvent[],
  referenceTime: Date = new Date(),
  targetDate?: string
): CalendarEvent[] {
  if (!events || events.length === 0) return [];

  const todayStr = formatLocalDate(referenceTime);
  const selDate = targetDate || todayStr;

  if (selDate < todayStr) {
    // Past day: show as historical record
    return events;
  }
  if (selDate > todayStr) {
    // Future day: all are upcoming
    return events;
  }

  // Today: exclude finished events where now >= end
  const nowMs = referenceTime.getTime();
  return events.filter((evt) => {
    if (evt.isAllDay || !evt.startTime) return true;
    const endMs = parseEventDate(evt, evt.endTime || evt.startTime).getTime();
    return nowMs < endMs;
  });
}

/**
 * Computes the active NOW and next upcoming NEXT event with live countdown labels.
 */
export function getCurrentAndNextEvent(
  events: CalendarEvent[],
  referenceTime: Date = new Date(),
  targetDate?: string
): CurrentNextEventStatus {
  if (!events || events.length === 0) {
    return { status: 'NONE', activeEvent: null, timeLabel: '' };
  }

  const todayStr = formatLocalDate(referenceTime);
  // Real-time NOW / NEXT status only applies to today's active schedule
  if (targetDate && targetDate !== todayStr) {
    return { status: 'NONE', activeEvent: null, timeLabel: '' };
  }

  const nowMs = referenceTime.getTime();

  // Sort timed events chronologically
  const timedEvents = events
    .filter((e) => !e.isAllDay && e.startTime)
    .sort((a, b) => {
      const aStart = parseEventDate(a, a.startTime).getTime();
      const bStart = parseEventDate(b, b.startTime).getTime();
      return aStart - bStart;
    });

  // 1. Check for CURRENT active event (start <= now < end)
  const current = timedEvents.find((evt) => {
    const startMs = parseEventDate(evt, evt.startTime).getTime();
    const endMs = parseEventDate(evt, evt.endTime || evt.startTime).getTime();
    return startMs <= nowMs && nowMs < endMs;
  });

  if (current) {
    const endMs = parseEventDate(current, current.endTime || current.startTime).getTime();
    const remainingMins = Math.max(1, Math.ceil((endMs - nowMs) / (1000 * 60)));
    const timeLabel = remainingMins > 90
      ? `ends in ${Math.floor(remainingMins / 60)}h ${remainingMins % 60 ? (remainingMins % 60) + 'm' : ''}`
      : `ends in ${remainingMins} min`;

    return {
      status: 'CURRENT',
      activeEvent: current,
      timeLabel,
    };
  }

  // 2. Check for NEXT upcoming event (start > now)
  const upcoming = timedEvents.find((evt) => {
    const startMs = parseEventDate(evt, evt.startTime).getTime();
    return startMs > nowMs;
  });

  if (upcoming) {
    const startMs = parseEventDate(upcoming, upcoming.startTime).getTime();
    const diffMins = Math.max(1, Math.ceil((startMs - nowMs) / (1000 * 60)));
    const timeLabel = diffMins > 90
      ? `in ${Math.floor(diffMins / 60)}h ${diffMins % 60 ? (diffMins % 60) + 'm' : ''}`
      : `in ${diffMins} min`;

    return {
      status: 'NEXT',
      activeEvent: upcoming,
      timeLabel,
    };
  }

  return {
    status: 'NONE',
    activeEvent: null,
    timeLabel: '',
  };
}

export function formatEventTimeString(event: CalendarEvent): string {
  if (event.isAllDay) {
    return 'ALL DAY';
  }
  if (!event.startTime) {
    return 'ALL DAY';
  }
  const start = parseEventDate(event, event.startTime);
  const end = event.endTime ? parseEventDate(event, event.endTime) : start;

  const startStr = start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const endStr = end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return `${startStr} – ${endStr}`;
}

/**
 * Calculates human-readable duration of an event, e.g. "1h 30m", "45m", "All Day".
 */
export function formatEventDuration(event: CalendarEvent): string {
  if (event.isAllDay) return 'All Day';
  if (!event.startTime || !event.endTime) return '';

  const start = parseEventDate(event, event.startTime);
  const end = parseEventDate(event, event.endTime);
  const diffMs = end.getTime() - start.getTime();

  if (diffMs <= 0) return '';
  const totalMins = Math.round(diffMs / 60000);
  const hours = Math.floor(totalMins / 60);
  const mins = totalMins % 60;

  if (hours > 0 && mins > 0) return `${hours}h ${mins}m`;
  if (hours > 0) return `${hours}h`;
  return `${mins}m`;
}

