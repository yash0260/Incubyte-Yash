import jwt from 'jsonwebtoken';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';

const jwtSecret = 'a-very-long-test-secret';
const errorResponseSchema = z.object({ error: z.object({ code: z.string(), message: z.string() }) });

async function createUserToken(): Promise<string> {
  const user = await UserModel.create({
    name: 'Booking User',
    email: 'booking-user@example.com',
    passwordHash: 'not-used-in-this-test',
    role: 'USER',
  });

  return jwt.sign({ role: 'USER' }, jwtSecret, { expiresIn: '1h', subject: user._id.toString() });
}

async function createBookableEvent() {
  return EventModel.create({
    eventCode: 'BOOK-VALIDATION',
    name: 'Bookable Event',
    venue: 'Test Venue',
    category: 'CONCERT',
    startsAt: new Date(Date.now() + 3_600_000),
    ticketPricePaise: 12500,
    seatsAvailable: 2,
  });
}

describe('POST /api/events/:id/book ticket validation', () => {
  it.each([
    ['zero tickets', { tickets: 0 }],
    ['negative tickets', { tickets: -1 }],
    ['decimal tickets', { tickets: 1.5 }],
    ['string tickets', { tickets: '1' }],
    ['missing tickets', {}],
    ['too many tickets', { tickets: 3 }],
  ])('rejects %s without changing seats available', async (_caseName, payload) => {
    const [token, event] = await Promise.all([createUserToken(), createBookableEvent()]);

    const response = await request(createApp())
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send(payload);

    expect(response.status).toBe(400);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('VALIDATION_ERROR');
    await expect(EventModel.findById(event._id).select('seatsAvailable').lean().exec()).resolves.toMatchObject({
      seatsAvailable: 2,
    });
  });
});
