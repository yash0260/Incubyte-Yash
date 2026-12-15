import jwt from 'jsonwebtoken';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { BookingModel } from '../../src/models/booking.js';
import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';

const jwtSecret = 'a-very-long-test-secret';

const bookingResponseSchema = z.object({
  id: z.string(),
  eventId: z.string(),
  userId: z.string(),
  tickets: z.number().int(),
  totalPricePaise: z.number().int(),
  bookedAt: z.string().datetime({ offset: true }),
  status: z.literal('CONFIRMED'),
  cancelledAt: z.null(),
});

describe('POST /api/events/:id/book', () => {
  it('persists a confirmed booking with a price locked at booking time', async () => {
    const user = await UserModel.create({
      name: 'Confirmed Booking User',
      email: 'confirmed-booking-user@example.com',
      passwordHash: 'not-used-in-this-test',
      role: 'USER',
    });

    const event = await EventModel.create({
      eventCode: 'BOOK-CONFIRMED',
      name: 'Confirmed Booking Event',
      venue: 'Test Venue',
      category: 'SPORTS',
      startsAt: new Date(Date.now() + 3_600_000),
      ticketPricePaise: 12500,
      seatsAvailable: 10,
    });

    const token = jwt.sign({ role: 'USER' }, jwtSecret, {
      expiresIn: '1h',
      subject: user._id.toString(),
    });

    const response = await request(createApp())
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 3 });

    const bookingResponse = bookingResponseSchema.parse(response.body);

    expect(response.status).toBe(201);
    expect(bookingResponse).toMatchObject({
      eventId: event._id.toString(),
      userId: user._id.toString(),
      tickets: 3,
      totalPricePaise: 37500,
      status: 'CONFIRMED',
      cancelledAt: null,
    });

    const booking = await BookingModel.findById(bookingResponse.id).exec();
    expect(booking).not.toBeNull();

    if (booking === null) {
      throw new Error('Expected a persisted booking');
    }

    expect(booking.user.toString()).toBe(user._id.toString());
    expect(booking.event.toString()).toBe(event._id.toString());
    expect(booking.tickets).toBe(3);
    expect(booking.totalPricePaise).toBe(37500);
    expect(booking.bookedAt).toBeInstanceOf(Date);
    expect(booking.status).toBe('CONFIRMED');
    expect(booking.cancelledAt).toBeNull();

    await EventModel.findByIdAndUpdate(event._id, {
      $set: { ticketPricePaise: 99999 },
    }).exec();

    await expect(
      BookingModel.findById(booking._id).lean().exec(),
    ).resolves.toMatchObject({
      totalPricePaise: 37500,
    });
  });

  it('rejects a booking for more than five tickets', async () => {
    const user = await UserModel.create({
      name: 'Ticket Limit User',
      email: 'ticket-limit-user@example.com',
      passwordHash: 'not-used-in-this-test',
      role: 'USER',
    });

    const event = await EventModel.create({
      eventCode: 'BOOK-LIMIT',
      name: 'Ticket Limit Event',
      venue: 'Test Venue',
      category: 'SPORTS',
      startsAt: new Date(Date.now() + 3_600_000),
      ticketPricePaise: 12500,
      seatsAvailable: 10,
    });

    const token = jwt.sign({ role: 'USER' }, jwtSecret, {
      expiresIn: '1h',
      subject: user._id.toString(),
    });

    const response = await request(createApp())
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 6 });

    expect(response.status).toBe(400);

    const unchangedEvent = await EventModel.findById(event._id).lean().exec();
    expect(unchangedEvent?.seatsAvailable).toBe(10);

    const bookingCount = await BookingModel.countDocuments({
      event: event._id,
    });
    expect(bookingCount).toBe(0);
  });
});