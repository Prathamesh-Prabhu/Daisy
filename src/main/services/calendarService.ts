import { LocalDatabase } from '../database';
import { CalendarEvent } from '../../shared/types';

export class LocalCalendarService {
  private db: LocalDatabase;

  constructor(db: LocalDatabase) {
    this.db = db;
  }

  public getEventsForDate(date: string): CalendarEvent[] {
    return this.db.getCalendarEvents(date);
  }

  public addEvent(eventData: Omit<CalendarEvent, 'id' | 'createdAt' | 'updatedAt'>): CalendarEvent {
    return this.db.addCalendarEvent(eventData);
  }

  public updateEvent(id: string, updates: Partial<CalendarEvent>): CalendarEvent | null {
    return this.db.updateCalendarEvent(id, updates);
  }

  public deleteEvent(id: string): boolean {
    return this.db.deleteCalendarEvent(id);
  }

  public getAllEvents(): CalendarEvent[] {
    return this.db.getAllCalendarEvents();
  }
}
