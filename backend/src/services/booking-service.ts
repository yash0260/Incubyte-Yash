import type { Booking, BookingWithEvent } from '../domain/booking.js';
import {
  BookingAlreadyCancelledError,
  EventAlreadyStartedError,
  ForbiddenError,
  InsufficientSeatsError,
  NotFoundError,
} from '../errors/application-errors.js';
import type { BookingRepository } from '../repositories/booking-repository.js';

export interface BookTicketsInput {
  eventId: string;
  now: Date;
  tickets: number;
  userId: string;
}

export interface CancelBookingInput {
  bookingId: string;
  now: Date;
  userId: string;
}

export class BookingService {
  public constructor(private readonly bookingRepository: BookingRepository) {}

  public async book(input: BookTicketsInput): Promise<Booking> {
    const result = await this.bookingRepository.reserveAndCreate(input);

    switch (result.kind) {
      case 'RESERVED':
        return result.booking;
      case 'EVENT_NOT_FOUND':
        throw new NotFoundError('Event not found.');
      case 'EVENT_ALREADY_STARTED':
        throw new EventAlreadyStartedError();
      case 'INSUFFICIENT_SEATS':
        throw new InsufficientSeatsError();
    }
  }

  public async listForUser(userId: string): Promise<BookingWithEvent[]> {
    return this.bookingRepository.findForUser(userId);
  }

  public async cancel(input: CancelBookingInput): Promise<Booking> {
    const result = await this.bookingRepository.cancelAndRestore(input);

    switch (result.kind) {
      case 'CANCELLED':
        return result.booking;
      case 'BOOKING_NOT_FOUND':
        throw new NotFoundError('Booking not found.');
      case 'BOOKING_FORBIDDEN':
        throw new ForbiddenError('You can only cancel your own bookings.');
      case 'BOOKING_ALREADY_CANCELLED':
        throw new BookingAlreadyCancelledError();
      case 'EVENT_ALREADY_STARTED':
        throw new EventAlreadyStartedError();
    }
  }
}
