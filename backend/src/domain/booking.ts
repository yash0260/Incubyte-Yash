import type { Types } from 'mongoose';

import type { Event } from './event.js';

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

export interface BookingWithEvent {
  booking: Booking;
  event: Event;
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

export interface BookingCancellationInput {
  bookingId: string;
  now: Date;
  userId: string;
}

export type BookingCancellationResult =
  | { booking: Booking; kind: 'CANCELLED' }
  | { kind: 'BOOKING_NOT_FOUND' }
  | { kind: 'BOOKING_FORBIDDEN' }
  | { kind: 'BOOKING_ALREADY_CANCELLED' }
  | { kind: 'EVENT_ALREADY_STARTED' };
