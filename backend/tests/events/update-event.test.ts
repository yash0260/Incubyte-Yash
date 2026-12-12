import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/models/event.js';

const jwtSecret = 'a-very-long-test-secret';
const originalEvent = {
  eventCode: 'CON-2030-001',
  name: 'The Future of Music',
  venue: 'Innovation Hall',
  category: 'CONFERENCE',
  startsAt: new Date('2030-05-01T19:30:00.000Z'),
  ticketPricePaise: 249900,
  seatsAvailable: 250,
};
const updatedEvent = {
  eventCode: 'CON-2030-002',
  name: 'The Future of Live Music',
  venue: 'Grand Auditorium',
  category: 'CONCERT',
  startsAt: '2030-06-01T20:00:00.000Z',
  ticketPricePaise: 299900,
  seatsAvailable: 300,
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

describe('PUT /api/events/:id', () => {
  it('updates every event field for an administrator', async () => {
    const event = await EventModel.create(originalEvent);

    const response = await request(createApp())
      .put(`/api/events/${event._id.toString()}`)
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send(updatedEvent);
    const updatedResponse = eventResponseSchema.parse(response.body);

    expect(response.status).toBe(200);
    expect(updatedResponse).toEqual({ id: updatedResponse.id, ...updatedEvent });

    const storedEvent = await EventModel.findById(event._id).exec();
    expect(storedEvent?.toObject()).toMatchObject({
      ...updatedEvent,
      startsAt: new Date(updatedEvent.startsAt),
    });
  });

  it('allows an event to retain its own event code', async () => {
    const event = await EventModel.create(originalEvent);

    const response = await request(createApp())
      .put(`/api/events/${event._id.toString()}`)
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send({ ...updatedEvent, eventCode: originalEvent.eventCode });

    expect(response.status).toBe(200);
    expect(eventResponseSchema.parse(response.body).eventCode).toBe(originalEvent.eventCode);
  });

  it('translates an E11000 update clash into a duplicate-code conflict', async () => {
    await EventModel.init();
    const event = await EventModel.create(originalEvent);
    const conflictingEvent = await EventModel.create({
      ...originalEvent,
      eventCode: 'CON-2030-OTHER',
    });

    const response = await request(createApp())
      .put(`/api/events/${event._id.toString()}`)
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send({ ...updatedEvent, eventCode: conflictingEvent.eventCode });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'DUPLICATE_EVENT_CODE',
        message: 'An event with this event code already exists.',
      },
    });
  });

  it('returns 400 for invalid event data', async () => {
    const event = await EventModel.create(originalEvent);

    const response = await request(createApp())
      .put(`/api/events/${event._id.toString()}`)
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
      .send({ ...updatedEvent, ticketPricePaise: 2999.5 });

    expect(response.status).toBe(400);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('VALIDATION_ERROR');
  });

  it.each(['not-an-object-id', new Types.ObjectId().toString()])(
    'returns 404 for a malformed or missing event id',
    async (eventId) => {
      const response = await request(createApp())
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${tokenFor('ADMIN')}`)
        .send(updatedEvent);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Event not found.' } });
    },
  );

  it('requires an administrator', async () => {
    const event = await EventModel.create(originalEvent);

    const response = await request(createApp())
      .put(`/api/events/${event._id.toString()}`)
      .set('Authorization', `Bearer ${tokenFor('USER')}`)
      .send(updatedEvent);

    expect(response.status).toBe(403);
  });

  it('requires a token', async () => {
    const event = await EventModel.create(originalEvent);

    const response = await request(createApp())
      .put(`/api/events/${event._id.toString()}`)
      .send(updatedEvent);

    expect(response.status).toBe(401);
  });
});
