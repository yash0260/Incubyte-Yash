import type {
  BookingReservationInput,
  BookingReservationResult,
  BookingWithEvent,
  BookingCancellationInput,
  BookingCancellationResult,
} from '../domain/booking.js';

export interface BookingRepository {
  cancelAndRestore(input: BookingCancellationInput): Promise<BookingCancellationResult>;
  findForUser(userId: string): Promise<BookingWithEvent[]>;
  hasConfirmedBookings(eventId: string): Promise<boolean>;
  reserveAndCreate(input: BookingReservationInput): Promise<BookingReservationResult>;
}
