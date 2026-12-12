import jwt from 'jsonwebtoken';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/models/event.js';

const jwtSecret = 'a-very-long-test-secret';
const startsAt = '2030-05-01T19:30:00.000Z';
const validEvent = {
  eventCode: 'CON-2030-001',
  name: 'The Future of Music',
  venue: 'Innovation Hall',
  category: 'CONFERENCE',
  startsAt,
  ticketPricePaise: 249900,
  seatsAvailable: 250,
};
const eventResponseSchema = z.object({
  id: z.string(),
  eventCode: z.string(),
  name: z.string(),
  venue: z.string(),
  category: z.enum(['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE']),
  startsAt: z.string().datetime({ offset: true }),
  ticketPricePaise: z.number().int(),
  seatsAvailable: z.number().int(),
});
const errorResponseSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

function tokenFor(role: 'USER' | 'ADMIN'): string {
  return jwt.sign({ role }, jwtSecret, { expiresIn: '1h', subject: `${role.toLowerCase()}-id` });
}

describe('POST /api/events', () => {
  it('creates an event with integer paise and seats for an administrator', async () => {
    const response = await request(createApp())
      .post('/api/events')
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send(validEvent);

    const event = eventResponseSchema.parse(response.body);

    expect(response.status).toBe(201);
    expect(event.id).toEqual(expect.any(String));
    expect(event).toEqual({
      id: event.id,
      ...validEvent,
      startsAt,
    });

    const storedEvent = await EventModel.findOne({ eventCode: validEvent.eventCode }).exec();
    expect(storedEvent).not.toBeNull();

    if (storedEvent === null) {
      throw new Error('Expected created event to be stored');
    }

    expect(storedEvent.ticketPricePaise).toBe(249900);
    expect(storedEvent.seatsAvailable).toBe(250);
    expect(storedEvent.startsAt.toISOString()).toBe(startsAt);
    expect(storedEvent.createdAt).toBeInstanceOf(Date);
    expect(storedEvent.updatedAt).toBeInstanceOf(Date);
  });

  it.each([
    { ...validEvent, eventCode: '' },
    { ...validEvent, name: '' },
    { ...validEvent, venue: '' },
    { ...validEvent, category: 'FESTIVAL' },
    { ...validEvent, startsAt: 'tomorrow' },
    { ...validEvent, ticketPricePaise: 2499.5 },
    { ...validEvent, ticketPricePaise: -1 },
    { ...validEvent, seatsAvailable: 2.5 },
    { ...validEvent, seatsAvailable: -1 },
  ])('rejects invalid event data', async (payload) => {
    const response = await request(createApp())
      .post('/api/events')
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send(payload);

    expect(response.status).toBe(400);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('VALIDATION_ERROR');
  });

  it('translates a duplicate event code into a duplicate-code conflict', async () => {
    await EventModel.init();
    const app = createApp();

    await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send(validEvent);
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send({ ...validEvent, name: 'A competing event' });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'DUPLICATE_EVENT_CODE',
        message: 'An event with this event code already exists.',
      },
    });
  });

  it('allows exactly one of two simultaneous requests with the same event code', async () => {
    await EventModel.init();
    const app = createApp();

    const responses = await Promise.all([
      request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
        .send(validEvent),
      request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
        .send({ ...validEvent, name: 'Simultaneous duplicate' }),
    ]);

    expect(responses.map((response) => response.status).sort()).toEqual([201, 409]);
  });

  it('requires an administrator', async () => {
    const unauthenticatedResponse = await request(createApp()).post('/api/events').send(validEvent);
    const userResponse = await request(createApp())
      .post('/api/events')
      .set('Authorization', `Bearer ${tokenFor('USER')}`)
      .send(validEvent);

    expect(unauthenticatedResponse.status).toBe(401);
    expect(userResponse.status).toBe(403);
  });
});
