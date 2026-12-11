import express, { type NextFunction, type Request, type Response } from 'express';
import request from 'supertest';

import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../src/errors/application-errors.js';
import { errorHandler } from '../../src/middleware/error-handler.js';

function appThatThrows(error: Error) {
  const app = express();

  app.get('/error', (_request: Request, _response: Response, next: NextFunction) => {
    next(error);
  });
  app.use(errorHandler);

  return app;
}

describe('errorHandler', () => {
  it.each([
    [new ValidationError('Invalid input'), 400, 'VALIDATION_ERROR', 'Invalid input'],
    [
      new UnauthorizedError('Authentication required'),
      401,
      'UNAUTHORIZED',
      'Authentication required',
    ],
    [new ForbiddenError('Access denied'), 403, 'FORBIDDEN', 'Access denied'],
    [new NotFoundError('Event not found'), 404, 'NOT_FOUND', 'Event not found'],
    [new ConflictError('Event code already exists'), 409, 'CONFLICT', 'Event code already exists'],
  ])('returns the standard envelope for expected errors', async (error, status, code, message) => {
    const response = await request(appThatThrows(error)).get('/error');

    expect(response.status).toBe(status);
    expect(response.body).toEqual({ error: { code, message } });
  });

  it('does not expose unexpected error details', async () => {
    const response = await request(appThatThrows(new Error('database credential leaked'))).get(
      '/error',
    );

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'An unexpected error occurred.' },
    });
  });
});
