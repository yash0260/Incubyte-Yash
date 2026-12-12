import type { CreateEvent, Event } from '../domain/event.js';
import { NotFoundError } from '../errors/application-errors.js';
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

  public async delete(id: string): Promise<void> {
    const wasDeleted = await this.eventRepository.deleteById(id);

    if (!wasDeleted) {
      throw new NotFoundError('Event not found.');
    }
  }

  public listUpcoming(): Promise<Event[]> {
    return this.eventRepository.findUpcoming(new Date());
  }

  public async update(id: string, input: CreateEvent): Promise<Event> {
    const event = await this.eventRepository.update(id, {
      ...input,
      eventCode: input.eventCode.trim(),
      name: input.name.trim(),
      venue: input.venue.trim(),
    });

    if (event === null) {
      throw new NotFoundError('Event not found.');
    }

    return event;
  }
}
