import bcrypt from 'bcrypt';
import request from 'supertest';
import { z } from 'zod';

import { createApp } from '../../src/app.js';
import { UserModel } from '../../src/models/user.js';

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

describe('POST /api/auth/register', () => {
  it('creates a lowercase USER account with a hashed password and safe response', async () => {
    const response = await request(createApp()).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: 'ADA@EXAMPLE.COM',
      password,
    });

    const authentication = authenticationResponseSchema.parse(response.body);

    expect(response.status).toBe(201);
    expect(authentication.token).toEqual(expect.any(String));
    expect(authentication.user.id).toEqual(expect.any(String));
    expect(authentication.user).toEqual({
      id: authentication.user.id,
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      role: 'USER',
    });
    expect(authentication.user).not.toHaveProperty('passwordHash');

    const storedUser = await UserModel.findOne({ email: 'ada@example.com' }).exec();
    expect(storedUser).not.toBeNull();

    if (storedUser === null) {
      throw new Error('Expected registered user to be stored');
    }

    expect(storedUser.role).toBe('USER');
    expect(storedUser.createdAt).toBeInstanceOf(Date);
    expect(storedUser.updatedAt).toBeInstanceOf(Date);
    expect(storedUser.passwordHash).not.toBe(password);
    await expect(bcrypt.compare(password, storedUser.passwordHash)).resolves.toBe(true);
  });

  it.each([
    { name: '', email: 'ada@example.com', password },
    { name: 'Ada Lovelace', email: 'not-an-email', password },
    { name: 'Ada Lovelace', email: 'ada@example.com', password: 'short' },
  ])('rejects invalid registration data', async (payload) => {
    const response = await request(createApp()).post('/api/auth/register').send(payload);

    const errorResponse = errorResponseSchema.parse(response.body);

    expect(response.status).toBe(400);
    expect(errorResponse.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects an email that is already registered', async () => {
    await request(createApp()).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password,
    });

    const response = await request(createApp()).post('/api/auth/register').send({
      name: 'Another Ada',
      email: 'ADA@EXAMPLE.COM',
      password,
    });

    expect(response.status).toBe(409);
    expect(response.body).toEqual({
      error: {
        code: 'CONFLICT',
        message: 'An account with this email already exists.',
      },
    });
  });

  it('preserves unique email enforcement for concurrent registration attempts', async () => {
    await UserModel.init();

    const requests = await Promise.all([
      request(createApp()).post('/api/auth/register').send({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password,
      }),
      request(createApp()).post('/api/auth/register').send({
        name: 'Another Ada',
        email: 'ADA@EXAMPLE.COM',
        password,
      }),
    ]);

    expect(requests.map((response) => response.status).sort()).toEqual([201, 409]);
  });
});
