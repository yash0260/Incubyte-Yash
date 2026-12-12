import type { CreateEvent, Event, EventSearchCriteria } from '../domain/event.js';

export interface EventRepository {
  create(event: CreateEvent): Promise<Event>;
  deleteById(id: string): Promise<boolean>;
  findUpcoming(now: Date): Promise<Event[]>;
  search(criteria: EventSearchCriteria): Promise<Event[]>;
  update(id: string, event: CreateEvent): Promise<Event | null>;
}
