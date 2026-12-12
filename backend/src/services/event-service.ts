import type { CreateEvent, Event, EventSearchCriteria } from '../domain/event.js';
import {
  EventHasConfirmedBookingsError,
  NotFoundError,
  ValidationError,
} from '../errors/application-errors.js';
import type { BookingRepository } from '../repositories/booking-repository.js';
import type { EventRepository } from '../repositories/event-repository.js';

export class EventService {
  public constructor(
    private readonly eventRepository: EventRepository,
    private readonly bookingRepository: BookingRepository,
  ) {}

  public create(input: CreateEvent): Promise<Event> {
    return this.eventRepository.create({
      ...input,
      eventCode: input.eventCode.trim(),
      name: input.name.trim(),
      venue: input.venue.trim(),
    });
  }

  public async addSeats(id: string, seats: number): Promise<Event> {
    const event = await this.eventRepository.addSeats(id, seats);

    if (event === null) {
      throw new NotFoundError('Event not found.');
    }

    return event;
  }

  public async delete(id: string): Promise<void> {
    if (await this.bookingRepository.hasConfirmedBookings(id)) {
      throw new EventHasConfirmedBookingsError();
    }

    const wasDeleted = await this.eventRepository.deleteById(id);

    if (!wasDeleted) {
      throw new NotFoundError('Event not found.');
    }
  }

  public listUpcoming(): Promise<Event[]> {
    return this.eventRepository.findUpcoming(new Date());
  }

  public search(criteria: EventSearchCriteria): Promise<Event[]> {
    if (criteria.from !== undefined && criteria.to !== undefined && criteria.from > criteria.to) {
      throw new ValidationError('The from date cannot be after the to date.');
    }

    if (
      criteria.minPrice !== undefined &&
      criteria.maxPrice !== undefined &&
      criteria.minPrice > criteria.maxPrice
    ) {
      throw new ValidationError('The minimum price cannot exceed the maximum price.');
    }

    return this.eventRepository.search({
      ...criteria,
      name: criteria.name?.trim(),
      venue: criteria.venue?.trim(),
    });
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
