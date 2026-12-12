import jwt from 'jsonwebtoken';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { EventModel } from '../../src/models/event.js';

const jwtSecret = 'a-very-long-test-secret';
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
const eventListResponseSchema = z.array(eventResponseSchema);

function userToken(): string {
  return jwt.sign({ role: 'USER' }, jwtSecret, { expiresIn: '1h', subject: 'user-id' });
}

describe('GET /api/events', () => {
  it('returns only upcoming events ordered by nearest start time', async () => {
    const now = Date.now();
    await EventModel.create([
      {
        eventCode: 'PAST-001',
        name: 'Past Concert',
        venue: 'Old Hall',
        category: 'CONCERT',
        startsAt: new Date(now - 60_000),
        ticketPricePaise: 10000,
        seatsAvailable: 10,
      },
      {
        eventCode: 'LATER-001',
        name: 'Later Conference',
        venue: 'Future Hall',
        category: 'CONFERENCE',
        startsAt: new Date(now + 7_200_000),
        ticketPricePaise: 20000,
        seatsAvailable: 20,
      },
      {
        eventCode: 'SOON-001',
        name: 'Soon Theatre',
        venue: 'City Theatre',
        category: 'THEATRE',
        startsAt: new Date(now + 3_600_000),
        ticketPricePaise: 15000,
        seatsAvailable: 15,
      },
    ]);

    const response = await request(createApp())
      .get('/api/events')
      .set('Authorization', `Bearer ${userToken()}`);
    const events = eventListResponseSchema.parse(response.body);

    expect(response.status).toBe(200);
    expect(events.map((event) => event.eventCode)).toEqual(['SOON-001', 'LATER-001']);
  });
});
