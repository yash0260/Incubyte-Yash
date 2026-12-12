import { Schema, model } from 'mongoose';

import { eventCategories, type EventCategory } from '../domain/event.js';

export interface EventDocument {
  category: EventCategory;
  createdAt: Date;
  eventCode: string;
  name: string;
  seatsAvailable: number;
  startsAt: Date;
  ticketPricePaise: number;
  updatedAt: Date;
  venue: string;
}

const eventSchema = new Schema<EventDocument>(
  {
    eventCode: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, enum: eventCategories, required: true },
    startsAt: { type: Date, required: true },
    ticketPricePaise: { type: Number, required: true, min: 0 },
    seatsAvailable: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

eventSchema.index({ startsAt: 1 });
eventSchema.index({ category: 1, startsAt: 1 });
eventSchema.index({ ticketPricePaise: 1, startsAt: 1 });

export const EventModel = model<EventDocument>('Event', eventSchema);
