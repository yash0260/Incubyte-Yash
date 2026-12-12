import jwt from 'jsonwebtoken';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { BookingModel } from '../../src/models/booking.js';
import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';

const jwtSecret = 'a-very-long-test-secret';
const bookingHistorySchema = z.array(
  z.object({
    id: z.string(),
    tickets: z.number().int(),
    totalPricePaise: z.number().int(),
    bookedAt: z.string().datetime({ offset: true }),
    status: z.enum(['CONFIRMED', 'CANCELLED']),
    cancelledAt: z.string().datetime({ offset: true }).nullable(),
    event: z.object({
      id: z.string(),
      eventCode: z.string(),
      name: z.string(),
      venue: z.string(),
      category: z.enum(['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']),
      startsAt: z.string().datetime({ offset: true }),
      ticketPricePaise: z.number().int(),
      seatsAvailable: z.number().int(),
    }),
  }),
);

describe('GET /api/bookings/me', () => {
  it('returns only the authenticated user\'s bookings with event details, newest first', async () => {
    const [user, otherUser] = await UserModel.create([
      {
        name: 'Booking History User',
        email: 'booking-history-user@example.com',
        passwordHash: 'not-used-in-this-test',
        role: 'USER',
      },
      {
        name: 'Other Booking History User',
        email: 'other-booking-history-user@example.com',
        passwordHash: 'not-used-in-this-test',
        role: 'USER',
      },
    ]);
    const [olderEvent, newerEvent, otherEvent] = await EventModel.create([
      {
        eventCode: 'HISTORY-OLDER',
        name: 'Older Event',
        venue: 'Old Venue',
        category: 'CONCERT',
        startsAt: new Date(Date.now() + 3_600_000),
        ticketPricePaise: 4500,
        seatsAvailable: 11,
      },
      {
        eventCode: 'HISTORY-NEWER',
        name: 'Newer Event',
        venue: 'New Venue',
        category: 'THEATRE',
        startsAt: new Date(Date.now() + 7_200_000),
        ticketPricePaise: 8000,
        seatsAvailable: 7,
      },
      {
        eventCode: 'HISTORY-OTHER',
        name: 'Other Event',
        venue: 'Other Venue',
        category: 'SPORTS',
        startsAt: new Date(Date.now() + 10_800_000),
        ticketPricePaise: 12000,
        seatsAvailable: 4,
      },
    ]);
    const [olderBooking, newerBooking] = await BookingModel.create([
      {
        user: user._id,
        event: olderEvent._id,
        tickets: 1,
        totalPricePaise: 4500,
        bookedAt: new Date('2026-01-01T10:00:00.000Z'),
        status: 'CONFIRMED',
        cancelledAt: null,
      },
      {
        user: user._id,
        event: newerEvent._id,
        tickets: 2,
        totalPricePaise: 16000,
        bookedAt: new Date('2026-01-02T10:00:00.000Z'),
        status: 'CANCELLED',
        cancelledAt: new Date('2026-01-02T11:00:00.000Z'),
      },
      {
        user: otherUser._id,
        event: otherEvent._id,
        tickets: 1,
        totalPricePaise: 12000,
        bookedAt: new Date('2026-01-03T10:00:00.000Z'),
        status: 'CONFIRMED',
        cancelledAt: null,
      },
    ]);
    const token = jwt.sign({ role: 'USER' }, jwtSecret, {
      expiresIn: '1h',
      subject: user._id.toString(),
    });

    const response = await request(createApp())
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(bookingHistorySchema.parse(response.body)).toMatchObject([
      {
        id: newerBooking._id.toString(),
        tickets: 2,
        status: 'CANCELLED',
        event: { id: newerEvent._id.toString(), eventCode: 'HISTORY-NEWER' },
      },
      {
        id: olderBooking._id.toString(),
        tickets: 1,
        status: 'CONFIRMED',
        event: { id: olderEvent._id.toString(), eventCode: 'HISTORY-OLDER' },
      },
    ]);
  });
});
