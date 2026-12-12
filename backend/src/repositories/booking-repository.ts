import type {
  BookingReservationInput,
  BookingReservationResult,
  BookingWithEvent,
} from '../domain/booking.js';

export interface BookingRepository {
  findForUser(userId: string): Promise<BookingWithEvent[]>;
  hasConfirmedBookings(eventId: string): Promise<boolean>;
  reserveAndCreate(input: BookingReservationInput): Promise<BookingReservationResult>;
}
