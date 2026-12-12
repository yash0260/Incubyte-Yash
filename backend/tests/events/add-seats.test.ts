import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/models/event.js';

const jwtSecret = 'a-very-long-test-secret';
const errorResponseSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});
const eventResponseSchema = z.object({ seatsAvailable: z.number().int() });

function tokenFor(role: 'USER' | 'ADMIN'): string {
  return jwt.sign({ role }, jwtSecret, { expiresIn: '1h', subject: `${role.toLowerCase()}-id` });
}

async function createEvent() {
  return EventModel.create({
    eventCode: 'ADD-SEATS',
    name: 'Add Seats Event',
    venue: 'Test Venue',
    category: 'CONFERENCE',
    startsAt: new Date(Date.now() + 3_600_000),
    ticketPricePaise: 12500,
    seatsAvailable: 10,
  });
}

describe('POST /api/events/:id/add-seats', () => {
  it('atomically adds seats for an administrator', async () => {
    const event = await createEvent();

    const response = await request(createApp())
      .post(`/api/events/${event._id.toString()}/add-seats`)
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send({ seats: 5 });

    expect(response.status).toBe(200);
    expect(eventResponseSchema.parse(response.body).seatsAvailable).toBe(15);
    await expect(
      EventModel.findById(event._id).select('seatsAvailable').lean().exec(),
    ).resolves.toMatchObject({
      seatsAvailable: 15,
    });
  });

  it.each([{ seats: 0 }, { seats: -1 }, { seats: 1.5 }, { seats: '1' }, {}])(
    'rejects invalid seat additions',
    async (payload) => {
      const event = await createEvent();

      const response = await request(createApp())
        .post(`/api/events/${event._id.toString()}/add-seats`)
        .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
        .send(payload);

      expect(response.status).toBe(400);
      expect(errorResponseSchema.parse(response.body).error.code).toBe('VALIDATION_ERROR');
      await expect(
        EventModel.findById(event._id).select('seatsAvailable').lean().exec(),
      ).resolves.toMatchObject({ seatsAvailable: 10 });
    },
  );

  it.each(['abc', new Types.ObjectId().toString()])(
    'returns 404 for a malformed or missing event id',
    async (eventId) => {
      const response = await request(createApp())
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
        .send({ seats: 1 });

      expect(response.status).toBe(404);
      expect(errorResponseSchema.parse(response.body)).toEqual({
        error: { code: 'NOT_FOUND', message: 'Event not found.' },
      });
    },
  );

  it('requires an administrator', async () => {
    const event = await createEvent();

    const response = await request(createApp())
      .post(`/api/events/${event._id.toString()}/add-seats`)
      .set('Authorization', `Bearer ${tokenFor('USER')}`)
      .send({ seats: 1 });

    expect(response.status).toBe(403);
  });
});
