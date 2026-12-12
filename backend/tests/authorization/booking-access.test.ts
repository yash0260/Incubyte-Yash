import request from 'supertest';

import { createApp } from '../../src/app.js';

describe('booking and seat endpoints without authentication', () => {
  it.each([
    ['post', '/api/events/507f1f77bcf86cd799439011/add-seats'],
    ['get', '/api/bookings/me'],
    ['post', '/api/bookings/507f1f77bcf86cd799439011/cancel'],
  ] as const)('returns 401 for %s %s', async (method, path) => {
    const response = await request(createApp())[method](path).send({ seats: 1 });

    expect(response.status).toBe(401);
  });
});
