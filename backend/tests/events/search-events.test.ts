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
const errorResponseSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

function userToken(): string {
  return jwt.sign({ role: 'USER' }, jwtSecret, { expiresIn: '1h', subject: 'user-id' });
}

async function seedEvents(): Promise<void> {
  await EventModel.create([
    {
      eventCode: 'ROCK-LITERAL',
      name: 'Rock.* Night',
      venue: 'Main (Hall)',
      category: 'CONCERT',
      startsAt: new Date('2031-03-15T19:00:00.000Z'),
      ticketPricePaise: 12500,
      seatsAvailable: 120,
    },
    {
      eventCode: 'ROCKSTAR',
      name: 'Rockstar Session',
      venue: 'Main Arena',
      category: 'CONFERENCE',
      startsAt: new Date('2031-03-18T10:00:00.000Z'),
      ticketPricePaise: 17500,
      seatsAvailable: 80,
    },
    {
      eventCode: 'JAZZ-HALL',
      name: 'Jazz Evening',
      venue: 'Main (Hall)',
      category: 'CONCERT',
      startsAt: new Date('2031-04-02T20:00:00.000Z'),
      ticketPricePaise: 26000,
      seatsAvailable: 100,
    },
  ]);
}

describe('GET /api/events/search', () => {
  it('escapes regex characters in partial name searches', async () => {
    await seedEvents();

    const response = await request(createApp())
      .get('/api/events/search')
      .set('Authorization', `Bearer ${userToken()}`)
      .query({ name: 'ROCK.*' });
    const events = eventListResponseSchema.parse(response.body);

    expect(response.status).toBe(200);
    expect(events.map((event) => event.eventCode)).toEqual(['ROCK-LITERAL']);
  });

  it('combines case-insensitive partial, category, date, and price filters', async () => {
    await seedEvents();

    const response = await request(createApp())
      .get('/api/events/search')
      .set('Authorization', `Bearer ${userToken()}`)
      .query({
        name: 'rock',
        venue: 'MAIN (hall)',
        category: 'CONCERT',
        from: '2031-03-01T00:00:00.000Z',
        to: '2031-03-31T23:59:59.999Z',
        minPrice: '10000',
        maxPrice: '15000',
      });
    const events = eventListResponseSchema.parse(response.body);

    expect(response.status).toBe(200);
    expect(events.map((event) => event.eventCode)).toEqual(['ROCK-LITERAL']);
  });

  it.each([
    { from: '2031-04-01T00:00:00.000Z', to: '2031-03-01T00:00:00.000Z' },
    { minPrice: '20000', maxPrice: '10000' },
  ])('rejects backwards search ranges', async (query) => {
    const response = await request(createApp())
      .get('/api/events/search')
      .set('Authorization', `Bearer ${userToken()}`)
      .query(query);

    expect(response.status).toBe(400);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('VALIDATION_ERROR');
  });
});
