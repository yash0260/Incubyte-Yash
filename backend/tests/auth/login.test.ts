import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';

const password = 'correct-horse-battery-staple';
const authenticationResponseSchema = z.object({
  token: z.string(),
  user: z.object({
    id: z.string(),
    name: z.string(),
    email: z.string().email(),
    role: z.enum(['USER', 'ADMIN']),
  }),
});
const errorResponseSchema = z.object({
  error: z.object({ code: z.string(), message: z.string() }),
});

async function registerAda(): Promise<void> {
  await request(createApp()).post('/api/auth/register').send({
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    password,
  });
}

describe('POST /api/auth/login', () => {
  it('returns a token and safe user for correct credentials', async () => {
    await registerAda();

    const response = await request(createApp()).post('/api/auth/login').send({
      email: 'ADA@EXAMPLE.COM',
      password,
    });
    const authentication = authenticationResponseSchema.parse(response.body);

    expect(response.status).toBe(200);
    expect(authentication.token).toEqual(expect.any(String));
    expect(authentication.user).toEqual({
      id: authentication.user.id,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: 'USER',
    });
    expect(authentication.user).not.toHaveProperty('passwordHash');
  });

  it.each([
    { email: 'ada@example.com', password: 'incorrect-password' },
    { email: 'missing@example.com', password },
  ])('rejects wrong credentials without disclosing which field failed', async (credentials) => {
    await registerAda();

    const response = await request(createApp()).post('/api/auth/login').send(credentials);

    expect(response.status).toBe(401);
    expect(errorResponseSchema.parse(response.body)).toEqual({
      error: { code: 'UNAUTHORIZED', message: 'Invalid email or password.' },
    });
  });

  it.each([
    { email: 'not-an-email', password },
    { email: 'ada@example.com', password: '' },
  ])('rejects invalid login data', async (payload) => {
    const response = await request(createApp()).post('/api/auth/login').send(payload);

    expect(response.status).toBe(400);
    expect(errorResponseSchema.parse(response.body).error.code).toBe('VALIDATION_ERROR');
  });
});
