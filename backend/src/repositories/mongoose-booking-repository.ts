import type { ClientSession, Model } from 'mongoose';
import { Types } from 'mongoose';

import type {
  Booking,
  BookingCancellationInput,
  BookingCancellationResult,
  BookingReservationInput,
  BookingReservationResult,
  BookingWithEvent,
} from '../domain/booking.js';
import type { BookingDocument } from '../models/booking.js';
import type { EventDocument } from '../models/event.js';
import type { Event } from '../domain/event.js';

import type { BookingRepository } from './booking-repository.js';

function toBooking(document: BookingDocument & { _id: { toString(): string } }): Booking {
  return {
    id: document._id.toString(),
    user: document.user,
    event: document.event,
    tickets: document.tickets,
    totalPricePaise: document.totalPricePaise,
    bookedAt: document.bookedAt,
    status: document.status,
    cancelledAt: document.cancelledAt,
  };
}

function toEvent(document: EventDocument & { _id: { toString(): string } }): Event {
  return {
    id: document._id.toString(),
    eventCode: document.eventCode,
    name: document.name,
    venue: document.venue,
    category: document.category,
    startsAt: document.startsAt,
    ticketPricePaise: document.ticketPricePaise,
    seatsAvailable: document.seatsAvailable,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

export class MongooseBookingRepository implements BookingRepository {
  public constructor(
    private readonly eventModel: Model<EventDocument>,
    private readonly bookingModel: Model<BookingDocument>,
  ) {}

  public async hasConfirmedBookings(eventId: string): Promise<boolean> {
    const booking = await this.bookingModel.exists({ event: eventId, status: 'CONFIRMED' }).exec();
    return booking !== null;
  }

  public async findForUser(userId: string): Promise<BookingWithEvent[]> {
    const bookings = await this.bookingModel
      .find({ user: new Types.ObjectId(userId) })
      .sort({ bookedAt: -1 })
      .exec();
    const events = await this.eventModel
      .find({ _id: { $in: bookings.map((booking) => booking.event) } })
      .exec();
    const eventsById = new Map(events.map((event) => [event._id.toString(), toEvent(event)]));

    return bookings.flatMap((booking) => {
      const event = eventsById.get(booking.event.toString());
      return event === undefined ? [] : [{ booking: toBooking(booking), event }];
    });
  }

  public async cancelAndRestore(
    input: BookingCancellationInput,
  ): Promise<BookingCancellationResult> {
    const session = await this.eventModel.db.startSession();

    try {
      let result: BookingCancellationResult | undefined;

      await session.withTransaction(async () => {
        const booking = await this.bookingModel.findById(input.bookingId).session(session).exec();

        if (booking === null) {
          result = { kind: 'BOOKING_NOT_FOUND' };
          return;
        }

        if (booking.user.toString() !== input.userId) {
          result = { kind: 'BOOKING_FORBIDDEN' };
          return;
        }

        if (booking.status !== 'CONFIRMED') {
          result = { kind: 'BOOKING_ALREADY_CANCELLED' };
          return;
        }

        const event = await this.eventModel.findById(booking.event).session(session).exec();

        if (event === null) {
          result = { kind: 'BOOKING_NOT_FOUND' };
          return;
        }

        if (event.startsAt <= input.now) {
          result = { kind: 'EVENT_ALREADY_STARTED' };
          return;
        }

        const cancelledBooking = await this.bookingModel
          .findOneAndUpdate(
            { _id: booking._id, status: 'CONFIRMED' },
            { $set: { status: 'CANCELLED', cancelledAt: input.now } },
            { new: true, session },
          )
          .exec();

        if (cancelledBooking === null) {
          result = { kind: 'BOOKING_ALREADY_CANCELLED' };
          return;
        }

        await this.eventModel
          .updateOne({ _id: event._id }, { $inc: { seatsAvailable: booking.tickets } }, { session })
          .exec();
        result = { kind: 'CANCELLED', booking: toBooking(cancelledBooking) };
      });

      if (result === undefined) {
        throw new Error('Booking cancellation transaction completed without a result.');
      }

      return result;
    } finally {
      await session.endSession();
    }
  }

  public async reserveAndCreate(input: BookingReservationInput): Promise<BookingReservationResult> {
    const session = await this.eventModel.db.startSession();

    try {
      let result: BookingReservationResult | undefined;

      await session.withTransaction(async () => {
        const reservedEvent = await this.eventModel
          .findOneAndUpdate(
            {
              _id: input.eventId,
              startsAt: { $gt: input.now },
              seatsAvailable: { $gte: input.tickets },
            },
            { $inc: { seatsAvailable: -input.tickets } },
            { new: false, session },
          )
          .exec();

        if (reservedEvent === null) {
          result = await this.classifyUnavailableEvent(input, session);
          return;
        }

        const [booking] = await this.bookingModel.create(
          [
            {
              user: new Types.ObjectId(input.userId),
              event: reservedEvent._id,
              tickets: input.tickets,
              totalPricePaise: reservedEvent.ticketPricePaise * input.tickets,
              bookedAt: input.now,
              status: 'CONFIRMED',
              cancelledAt: null,
            },
          ],
          { session },
        );

        if (booking === undefined) {
          throw new Error('Booking insertion completed without a booking.');
        }

        result = { kind: 'RESERVED', booking: toBooking(booking) };
      });

      if (result === undefined) {
        throw new Error('Booking transaction completed without a result.');
      }

      return result;
    } finally {
      await session.endSession();
    }
  }

  private async classifyUnavailableEvent(
    input: BookingReservationInput,
    session: ClientSession,
  ): Promise<BookingReservationResult> {
    const event = await this.eventModel
      .findById(input.eventId)
      .select('startsAt seatsAvailable')
      .session(session)
      .exec();

    if (event === null) {
      return { kind: 'EVENT_NOT_FOUND' };
    }

    if (event.startsAt <= input.now) {
      return { kind: 'EVENT_ALREADY_STARTED' };
    }

    return { kind: 'INSUFFICIENT_SEATS' };
  }
}
