import type { ClientSession, Model } from 'mongoose';
import { Types } from 'mongoose';

import type {
  Booking,
  BookingReservationInput,
  BookingReservationResult,
} from '../domain/booking.js';
import type { BookingDocument } from '../models/booking.js';
import type { EventDocument } from '../models/event.js';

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

export class MongooseBookingRepository implements BookingRepository {
  public constructor(
    private readonly eventModel: Model<EventDocument>,
    private readonly bookingModel: Model<BookingDocument>,
  ) {}

  public async hasConfirmedBookings(eventId: string): Promise<boolean> {
    const booking = await this.bookingModel.exists({ event: eventId, status: 'CONFIRMED' }).exec();
    return booking !== null;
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
