import type { BookingReservationInput, BookingReservationResult } from '../domain/booking.js';

export interface BookingRepository {
  hasConfirmedBookings(eventId: string): Promise<boolean>;
  reserveAndCreate(input: BookingReservationInput): Promise<BookingReservationResult>;
}
