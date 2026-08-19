import { useState, useEffect } from 'react';
import { getLocalTodayStr } from '../../../shared/calendarUtils';

/**
 * Custom React hook providing a centralized 1-second system clock tick.
 * Automatically handles live time updates and midnight date transitions.
 */
export function useCurrentTime(tickIntervalMs: number = 1000) {
  const [currentTime, setCurrentTime] = useState<Date>(() => new Date());
  const [todayStr, setTodayStr] = useState<string>(() => getLocalTodayStr());

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);

      const latestToday = getLocalTodayStr();
      setTodayStr((prev) => (prev !== latestToday ? latestToday : prev));
    }, tickIntervalMs);

    return () => clearInterval(timer);
  }, [tickIntervalMs]);

  return { currentTime, todayStr };
}
