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

describe('DELETE /api/events/:id with confirmed bookings', () => {
  it('rejects deletion with a conflict and leaves the event in place', async () => {
    const user = await UserModel.create({
      name: 'Confirmed Booking Owner',
      email: 'confirmed-booking-owner@example.com',
      passwordHash: 'not-used-in-this-test',
      role: 'USER',
    });
    const event = await EventModel.create({
      eventCode: 'DELETE-CONFIRMED-BOOKING',
      name: 'Protected Event',
      venue: 'Test Venue',
      category: 'CONCERT',
      startsAt: new Date(Date.now() + 3_600_000),
      ticketPricePaise: 12500,
      seatsAvailable: 8,
    });
    await BookingModel.create({
      user: user._id,
      event: event._id,
      tickets: 2,
      totalPricePaise: 25000,
      bookedAt: new Date(),
      status: 'CONFIRMED',
      cancelledAt: null,
    });
    const adminToken = jwt.sign({ role: 'ADMIN' }, jwtSecret, {
      expiresIn: '1h',
      subject: new Types.ObjectId().toString(),
    });

    const response = await request(createApp())
      .delete(`/api/events/${event._id.toString()}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(response.status).toBe(409);
    expect(errorResponseSchema.parse(response.body)).toEqual({
      error: {
        code: 'EVENT_HAS_CONFIRMED_BOOKINGS',
        message: 'An event with confirmed bookings cannot be deleted.',
      },
    });
    await expect(EventModel.findById(event._id).exec()).resolves.not.toBeNull();
  });
});
