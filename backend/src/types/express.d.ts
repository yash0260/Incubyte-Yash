import type { AuthenticatedUser } from '../domain/authenticated-user.js';

declare global {
  namespace Express {
    interface Request {
      authenticatedUser?: AuthenticatedUser;
    }
  }
}

export {};
