import express, { type Request, type Response } from 'express';
import jwt, { type SignOptions } from 'jsonwebtoken';
import request from 'supertest';

import { errorHandler } from '../../src/middleware/error-handler.js';
import { authenticate, requireAdmin } from '../../src/middleware/authentication.js';

const jwtSecret = 'a-very-long-test-secret';
const errorResponse = {
  error: { code: 'UNAUTHORIZED', message: 'Invalid or expired authentication token.' },
};

function createProtectedApp() {
  const app = express();

  app.get('/protected', authenticate, (request: Request, response: Response) => {
    void request;
    response.status(200).json({ status: 'authenticated' });
  });
  app.get('/admin', authenticate, requireAdmin, (request: Request, response: Response) => {
    void request;
    response.status(200).json({ status: 'administrator' });
  });
  app.get('/admin-only', requireAdmin, (request: Request, response: Response) => {
    void request;
    response.status(200).json({ status: 'administrator' });
  });
  app.use(errorHandler);

  return app;
}

function issueToken(
  role: 'USER' | 'ADMIN',
  expiresIn: NonNullable<SignOptions['expiresIn']> = '1h',
): string {
  return jwt.sign({ role }, jwtSecret, { expiresIn, subject: 'user-id' });
}

describe('authentication middleware', () => {
  it('rejects a request without a token', async () => {
    const response = await request(createProtectedApp()).get('/protected');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: { code: 'UNAUTHORIZED', message: 'Authentication token is required.' },
    });
  });

  it.each([issueToken('USER', -1), 'not-a-jwt'])(
    'rejects an expired or malformed token',
    async (token) => {
      const response = await request(createProtectedApp())
        .get('/protected')
        .set('Authorization', `Bearer ${token}`);

      expect(response.status).toBe(401);
      expect(response.body).toEqual(errorResponse);
    },
  );

  it.each(['Basic token', 'Bearer'])('rejects malformed authorization headers', async (header) => {
    const response = await request(createProtectedApp())
      .get('/protected')
      .set('Authorization', header);

    expect(response.status).toBe(401);
    expect(response.body).toEqual(errorResponse);
  });

  it('rejects a token without the required authentication claims', async () => {
    const token = jwt.sign({}, jwtSecret, { expiresIn: '1h', subject: 'user-id' });
    const response = await request(createProtectedApp())
      .get('/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
    expect(response.body).toEqual(errorResponse);
  });

  it('allows a valid token to access a protected endpoint', async () => {
    const response = await request(createProtectedApp())
      .get('/protected')
      .set('Authorization', `Bearer ${issueToken('USER')}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'authenticated' });
  });

  it('rejects an authenticated non-admin user from an admin endpoint', async () => {
    const response = await request(createProtectedApp())
      .get('/admin')
      .set('Authorization', `Bearer ${issueToken('USER')}`);

    expect(response.status).toBe(403);
    expect(response.body).toEqual({
      error: { code: 'FORBIDDEN', message: 'Administrator access is required.' },
    });
  });

  it('rejects an admin guard used without authentication middleware', async () => {
    const response = await request(createProtectedApp()).get('/admin-only');

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: { code: 'UNAUTHORIZED', message: 'Authentication token is required.' },
    });
  });
});
