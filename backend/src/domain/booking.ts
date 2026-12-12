import type { Types } from 'mongoose';

export const bookingStatuses = ['CONFIRMED', 'CANCELLED'] as const;

export type BookingStatus = (typeof bookingStatuses)[number];

export interface Booking {
  bookedAt: Date;
  cancelledAt: Date | null;
  event: Types.ObjectId;
  id: string;
  status: BookingStatus;
  tickets: number;
  totalPricePaise: number;
  user: Types.ObjectId;
}

export interface BookingReservationInput {
  eventId: string;
  now: Date;
  tickets: number;
  userId: string;
}

export type BookingReservationResult =
  | { booking: Booking; kind: 'RESERVED' }
  | { kind: 'EVENT_NOT_FOUND' }
  | { kind: 'EVENT_ALREADY_STARTED' }
  | { kind: 'INSUFFICIENT_SEATS' };
