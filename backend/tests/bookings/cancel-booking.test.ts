import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { BookingModel } from '../../src/models/booking.js';
import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';

const jwtSecret = 'a-very-long-test-secret';
const errorResponseSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});
const cancelledBookingSchema = z.object({
  id: z.string(),
  status: z.literal('CANCELLED'),
  cancelledAt: z.string().datetime({ offset: true }),
});

function tokenFor(userId: string): string {
  return jwt.sign({ role: 'USER' }, jwtSecret, { expiresIn: '1h', subject: userId });
}

async function createBookingFixture(startsAt = new Date(Date.now() + 3_600_000)) {
  const owner = await UserModel.create({
    name: 'Booking Owner',
    email: 'booking-owner@example.com',
    passwordHash: 'not-used-in-this-test',
    role: 'USER',
  });
  const otherUser = await UserModel.create({
    name: 'Other User',
    email: 'other-user@example.com',
    passwordHash: 'not-used-in-this-test',
    role: 'USER',
  });
  const event = await EventModel.create({
    eventCode: 'CANCEL-BOOKING',
    name: 'Cancellation Event',
    venue: 'Test Venue',
    category: 'CONCERT',
    startsAt,
    ticketPricePaise: 7000,
    seatsAvailable: 8,
  });
  const booking = await BookingModel.create({
    user: owner._id,
    event: event._id,
    tickets: 2,
    totalPricePaise: 14000,
    bookedAt: new Date(),
    status: 'CONFIRMED',
    cancelledAt: null,
  });

  return { booking, event, otherUser, owner };
}

describe('POST /api/bookings/:id/cancel', () => {
  it("cancels the owner's confirmed booking and restores its seats", async () => {
    const { booking, event, owner } = await createBookingFixture();

    const response = await request(createApp())
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set('Authorization', `Bearer ${tokenFor(owner._id.toString())}`);

    expect(response.status).toBe(200);
    expect(cancelledBookingSchema.parse(response.body)).toMatchObject({
      id: booking._id.toString(),
      status: 'CANCELLED',
    });
    const cancelledBooking = await BookingModel.findById(booking._id).lean().exec();
    expect(cancelledBooking?.status).toBe('CANCELLED');
    expect(cancelledBooking?.cancelledAt).toBeInstanceOf(Date);
    await expect(EventModel.findById(event._id).lean().exec()).resolves.toMatchObject({
      seatsAvailable: 10,
    });
  });

  it('forbids cancellation by anyone other than the booking owner', async () => {
    const { booking, otherUser } = await createBookingFixture();

    const response = await request(createApp())
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set('Authorization', `Bearer ${tokenFor(otherUser._id.toString())}`);

    expect(response.status).toBe(403);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('FORBIDDEN');
  });

  it('rejects cancellation after the event has started', async () => {
    const { booking, owner } = await createBookingFixture(new Date(Date.now() - 1_000));

    const response = await request(createApp())
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set('Authorization', `Bearer ${tokenFor(owner._id.toString())}`);

    expect(response.status).toBe(409);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('EVENT_ALREADY_STARTED');
  });

  it('rejects an already cancelled booking', async () => {
    const { booking, owner } = await createBookingFixture();
    await BookingModel.findByIdAndUpdate(booking._id, {
      $set: { status: 'CANCELLED', cancelledAt: new Date() },
    }).exec();

    const response = await request(createApp())
      .post(`/api/bookings/${booking._id.toString()}/cancel`)
      .set('Authorization', `Bearer ${tokenFor(owner._id.toString())}`);

    expect(response.status).toBe(409);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('BOOKING_ALREADY_CANCELLED');
  });

  it.each(['abc', new Types.ObjectId().toString()])(
    'returns 404 for a malformed or unknown booking id',
    async (bookingId) => {
      const { owner } = await createBookingFixture();

      const response = await request(createApp())
        .post(`/api/bookings/${bookingId}/cancel`)
        .set('Authorization', `Bearer ${tokenFor(owner._id.toString())}`);

      expect(response.status).toBe(404);
      expect(errorResponseSchema.parse(response.body).error.code).toBe('NOT_FOUND');
    },
  );
});
