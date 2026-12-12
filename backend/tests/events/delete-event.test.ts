import jwt from 'jsonwebtoken';
import { Types } from 'mongoose';
import request from 'supertest';

import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/models/event.js';

const jwtSecret = 'a-very-long-test-secret';
const event = {
  eventCode: 'THE-2030-001',
  name: 'Hamlet',
  venue: 'City Theatre',
  category: 'THEATRE',
  startsAt: new Date('2030-05-01T19:30:00.000Z'),
  ticketPricePaise: 149900,
  seatsAvailable: 100,
};

function tokenFor(role: 'USER' | 'ADMIN'): string {
  return jwt.sign({ role }, jwtSecret, { expiresIn: '1h', subject: `${role.toLowerCase()}-id` });
}

describe('DELETE /api/events/:id', () => {
  it('deletes an event for an administrator', async () => {
    const storedEvent = await EventModel.create(event);

    const response = await request(createApp())
      .delete(`/api/events/${storedEvent._id.toString()}`)
      .set('Authorization', `Bearer ${tokenFor('ADMIN')}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
    await expect(EventModel.findById(storedEvent._id).exec()).resolves.toBeNull();
  });

  it.each(['not-an-object-id', new Types.ObjectId().toString()])(
    'returns 404 for a malformed or missing event id',
    async (eventId) => {
      const response = await request(createApp())
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${tokenFor('ADMIN')}`);

      expect(response.status).toBe(404);
      expect(response.body).toEqual({ error: { code: 'NOT_FOUND', message: 'Event not found.' } });
    },
  );

  it('requires an administrator', async () => {
    const storedEvent = await EventModel.create(event);

    const response = await request(createApp())
      .delete(`/api/events/${storedEvent._id.toString()}`)
      .set('Authorization', `Bearer ${tokenFor('USER')}`);

    expect(response.status).toBe(403);
    await expect(EventModel.findById(storedEvent._id).exec()).resolves.not.toBeNull();
  });

  it('requires a token', async () => {
    const storedEvent = await EventModel.create(event);

    const response = await request(createApp()).delete(`/api/events/${storedEvent._id.toString()}`);

    expect(response.status).toBe(401);
    await expect(EventModel.findById(storedEvent._id).exec()).resolves.not.toBeNull();
  });
});
