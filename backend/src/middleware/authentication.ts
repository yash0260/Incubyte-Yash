import type { NextFunction, Request, Response } from 'express';
import jwt, { type JwtPayload } from 'jsonwebtoken';

import type { AuthenticatedUser } from '../domain/authenticated-user.js';
import { userRoles, type UserRole } from '../domain/user.js';
import { UnauthorizedError, ForbiddenError } from '../errors/application-errors.js';
import { loadEnvironment } from '../config/env.js';

const { jwtSecret } = loadEnvironment(process.env);

function isUserRole(value: unknown): value is UserRole {
  return typeof value === 'string' && userRoles.includes(value as UserRole);
}

function toAuthenticatedUser(payload: string | JwtPayload): AuthenticatedUser | null {
  if (
    typeof payload === 'string' ||
    typeof payload.sub !== 'string' ||
    !isUserRole(payload['role'])
  ) {
    return null;
  }

  return { id: payload.sub, role: payload['role'] };
}

export function authenticate(request: Request, _response: Response, next: NextFunction): void {
  const authorizationHeader = request.header('Authorization');

  if (authorizationHeader === undefined) {
    next(new UnauthorizedError('Authentication token is required.'));
    return;
  }

  const [scheme, token] = authorizationHeader.split(' ');

  if (scheme !== 'Bearer' || token === undefined) {
    next(new UnauthorizedError('Invalid or expired authentication token.'));
    return;
  }

  try {
    const authenticatedUser = toAuthenticatedUser(jwt.verify(token, jwtSecret));

    if (authenticatedUser === null) {
      next(new UnauthorizedError('Invalid or expired authentication token.'));
      return;
    }

    request.authenticatedUser = authenticatedUser;
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired authentication token.'));
  }
}

export function requireAdmin(request: Request, _response: Response, next: NextFunction): void {
  if (request.authenticatedUser === undefined) {
    next(new UnauthorizedError('Authentication token is required.'));
    return;
  }

  if (request.authenticatedUser.role !== 'ADMIN') {
    next(new ForbiddenError('Administrator access is required.'));
    return;
  }

  next();
}
