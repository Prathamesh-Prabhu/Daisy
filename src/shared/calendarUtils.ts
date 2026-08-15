import { CalendarEvent } from './types';

export interface CurrentNextEventStatus {
  status: 'CURRENT' | 'NEXT' | 'NONE';
  activeEvent: CalendarEvent | null;
  timeLabel: string; // e.g. "ends in 18 min", "in 42 min", "in 1h 20m"
}

function parseEventDate(event: CalendarEvent, timeStr?: string): Date {
  const dateBase = event.date || new Date().toISOString().split('T')[0];
  if (!timeStr) {
    return new Date(`${dateBase}T00:00:00`);
  }
  if (timeStr.includes('T')) {
    return new Date(timeStr);
  }
  return new Date(`${dateBase}T${timeStr.length === 5 ? timeStr + ':00' : timeStr}`);
}

export function getCurrentAndNextEvent(
  events: CalendarEvent[],
  referenceTime: Date = new Date()
): CurrentNextEventStatus {
  if (!events || events.length === 0) {
    return { status: 'NONE', activeEvent: null, timeLabel: '' };
  }

  const nowMs = referenceTime.getTime();

  // Sort timed events chronologically
  const timedEvents = events
    .filter((e) => !e.isAllDay)
    .sort((a, b) => {
      const aStart = parseEventDate(a, a.startTime).getTime();
      const bStart = parseEventDate(b, b.startTime).getTime();
      return aStart - bStart;
    });

  // 1. Check for CURRENT active event
  const current = timedEvents.find((evt) => {
    const startMs = parseEventDate(evt, evt.startTime).getTime();
    const endMs = parseEventDate(evt, evt.endTime || evt.startTime).getTime();
    return startMs <= nowMs && nowMs < endMs;
  });

  if (current) {
    const endMs = parseEventDate(current, current.endTime || current.startTime).getTime();
    const remainingMins = Math.max(1, Math.round((endMs - nowMs) / (1000 * 60)));
    const timeLabel = remainingMins >= 60
      ? `ends in ${Math.floor(remainingMins / 60)}h ${remainingMins % 60}m`
      : `ends in ${remainingMins} min`;

    return {
      status: 'CURRENT',
      activeEvent: current,
      timeLabel,
    };
  }

  // 2. Check for NEXT upcoming event
  const upcoming = timedEvents.find((evt) => {
    const startMs = parseEventDate(evt, evt.startTime).getTime();
    return startMs > nowMs;
  });

  if (upcoming) {
    const startMs = parseEventDate(upcoming, upcoming.startTime).getTime();
    const diffMins = Math.max(1, Math.round((startMs - nowMs) / (1000 * 60)));
    const timeLabel = diffMins >= 60
      ? `in ${Math.floor(diffMins / 60)}h ${diffMins % 60}m`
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
