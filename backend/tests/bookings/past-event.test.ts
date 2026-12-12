import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/models/event.js';
import { UserModel } from '../../src/models/user.js';

const jwtSecret = 'a-very-long-test-secret';
const errorResponseSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

async function createUserToken(): Promise<string> {
  const user = await UserModel.create({
    name: 'Past Event User',
    email: 'past-event-user@example.com',
    passwordHash: 'not-used-in-this-test',
    role: 'USER',
  });

  return jwt.sign({ role: 'USER' }, jwtSecret, { expiresIn: '1h', subject: user._id.toString() });
}

describe('POST /api/events/:id/book for an event that already started', () => {
  it('rejects the booking with a conflict and does not change seats', async () => {
    const [token, event] = await Promise.all([
      createUserToken(),
      EventModel.create({
        eventCode: 'BOOK-PAST',
        name: 'Past Event',
        venue: 'Test Venue',
        category: 'THEATRE',
        startsAt: new Date(Date.now() - 60_000),
        ticketPricePaise: 12500,
        seatsAvailable: 2,
      }),
    ]);

    const response = await request(createApp())
      .post(`/api/events/${event._id.toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(409);
    expect(errorResponseSchema.parse(response.body)).toEqual({
      error: { code: 'EVENT_ALREADY_STARTED', message: 'This event has already started.' },
    });
    await expect(
      EventModel.findById(event._id).select('seatsAvailable').lean().exec(),
    ).resolves.toMatchObject({
      seatsAvailable: 2,
    });
  });

  it('returns not found for a valid but missing event id', async () => {
    const token = await createUserToken();

    const response = await request(createApp())
      .post(`/api/events/${new Types.ObjectId().toString()}/book`)
      .set('Authorization', `Bearer ${token}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(404);
    expect(errorResponseSchema.parse(response.body)).toEqual({
      error: { code: 'NOT_FOUND', message: 'Event not found.' },
    });
  });
});
