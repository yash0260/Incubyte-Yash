import jwt from 'jsonwebtoken';
import request from 'supertest';

import { createApp } from '../../src/app.js';
import { BookingModel } from '../../src/models/booking.js';
import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';

const jwtSecret = 'a-very-long-test-secret';

describe('concurrent booking cancellations', () => {
  it('restores seats exactly once when the same booking is cancelled concurrently', async () => {
    const user = await UserModel.create({
      name: 'Concurrent Cancellation User',
      email: 'concurrent-cancellation-user@example.com',
      passwordHash: 'not-used-in-this-test',
      role: 'USER',
    });
    const event = await EventModel.create({
      eventCode: 'CONCURRENT-CANCEL',
      name: 'Concurrent Cancellation Event',
      venue: 'Test Venue',
      category: 'SPORTS',
      startsAt: new Date(Date.now() + 3_600_000),
      ticketPricePaise: 6000,
      seatsAvailable: 8,
    });
    const booking = await BookingModel.create({
      user: user._id,
      event: event._id,
      tickets: 2,
      totalPricePaise: 12000,
      bookedAt: new Date(),
      status: 'CONFIRMED',
      cancelledAt: null,
    });
    const token = jwt.sign({ role: 'USER' }, jwtSecret, {
      expiresIn: '1h',
      subject: user._id.toString(),
    });

    const responses = await Promise.all(
      Array.from({ length: 2 }, async () =>
        request(createApp())
          .post(`/api/bookings/${booking._id.toString()}/cancel`)
          .set('Authorization', `Bearer ${token}`),
      ),
    );

    expect(responses.map((response) => response.status).sort()).toEqual([200, 409]);
    await expect(BookingModel.findById(booking._id).lean().exec()).resolves.toMatchObject({
      status: 'CANCELLED',
    });
    await expect(EventModel.findById(event._id).lean().exec()).resolves.toMatchObject({
      seatsAvailable: 10,
    });
  });
});
