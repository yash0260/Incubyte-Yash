import type { CreateEvent, Event } from '../domain/event.js';
import type { EventRepository } from '../repositories/event-repository.js';

export class EventService {
  public constructor(private readonly eventRepository: EventRepository) {}

  public create(input: CreateEvent): Promise<Event> {
    return this.eventRepository.create({
      ...input,
      eventCode: input.eventCode.trim(),
      name: input.name.trim(),
      venue: input.venue.trim(),
    });
  }
}
