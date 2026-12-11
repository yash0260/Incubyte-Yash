import request from 'supertest';

import { createApp } from '../../src/app.js';

describe('GET /health', () => {
  it('reports that the API is healthy', async () => {
    const response = await request(createApp()).get('/health');

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });
});
