import jwt from 'jsonwebtoken';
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

describe('concurrent booking requests', () => {
  it('never oversells the last available seats', async () => {
    const user = await UserModel.create({
      name: 'Concurrent Booking User',
      email: 'concurrent-booking-user@example.com',
      passwordHash: 'not-used-in-this-test',
      role: 'USER',
    });
    const event = await EventModel.create({
      eventCode: 'BOOK-CONCURRENT',
      name: 'Concurrent Booking Event',
      venue: 'Test Venue',
      category: 'CONCERT',
      startsAt: new Date(Date.now() + 3_600_000),
      ticketPricePaise: 12500,
      seatsAvailable: 3,
    });
    const token = jwt.sign({ role: 'USER' }, jwtSecret, {
      expiresIn: '1h',
      subject: user._id.toString(),
    });
    const app = createApp();

    const responses = await Promise.all(
      Array.from({ length: 5 }, () =>
        request(app)
          .post(`/api/events/${event._id.toString()}/book`)
          .set('Authorization', `Bearer ${token}`)
          .send({ tickets: 1 }),
      ),
    );

    expect(responses.map((response) => response.status).sort()).toEqual([201, 201, 201, 400, 400]);
    for (const response of responses.filter((response) => response.status === 400)) {
      expect(errorResponseSchema.parse(response.body).error.code).toBe('INSUFFICIENT_SEATS');
    }
    await expect(
      EventModel.findById(event._id).select('seatsAvailable').lean().exec(),
    ).resolves.toMatchObject({
      seatsAvailable: 0,
    });
    await expect(BookingModel.countDocuments({ event: event._id }).exec()).resolves.toBe(3);
  });
});
