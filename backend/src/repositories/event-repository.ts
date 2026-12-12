import type { CreateEvent, Event } from '../domain/event.js';

export interface EventRepository {
  create(event: CreateEvent): Promise<Event>;
  update(id: string, event: CreateEvent): Promise<Event | null>;
}
