import bcrypt from 'bcrypt';
import request from 'supertest';

import { createApp } from '../../src/app.js';
import { UserModel } from '../../src/models/user.js';

const password = 'correct-horse-battery-staple';

describe('POST /api/auth/register', () => {
  it('creates a lowercase USER account with a hashed password and safe response', async () => {
    const response = await request(createApp()).post('/api/auth/register').send({
      name: 'Ada Lovelace',
      email: 'ADA@EXAMPLE.COM',
      password,
    });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      token: expect.any(String),
      user: {
        id: expect.any(String),
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        role: 'USER',
      },
    });
    expect(response.body.user).not.toHaveProperty('passwordHash');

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

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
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
});
