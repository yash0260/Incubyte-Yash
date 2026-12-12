import { Schema, model } from 'mongoose';
import type { Types } from 'mongoose';

import { bookingStatuses, type BookingStatus } from '../domain/booking.js';

export interface BookingDocument {
  bookedAt: Date;
  cancelledAt: Date | null;
  event: Types.ObjectId;
  status: BookingStatus;
  tickets: number;
  totalPricePaise: number;
  user: Types.ObjectId;
}

const bookingSchema = new Schema<BookingDocument>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
  tickets: { type: Number, required: true, min: 1 },
  totalPricePaise: { type: Number, required: true, min: 0 },
  bookedAt: { type: Date, required: true },
  status: { type: String, enum: bookingStatuses, required: true },
  cancelledAt: { type: Date, default: null },
});

bookingSchema.index({ event: 1, status: 1 });
bookingSchema.index({ user: 1, bookedAt: -1 });

export const BookingModel = model<BookingDocument>('Booking', bookingSchema);
