export type ErrorCode =
  'CONFLICT' | 'FORBIDDEN' | 'NOT_FOUND' | 'UNAUTHORIZED' | 'VALIDATION_ERROR';

export class ApplicationError extends Error {
  public constructor(
    message: string,
    public readonly statusCode: 400 | 401 | 403 | 404 | 409,
    public readonly code: ErrorCode,
  ) {
    super(message);
    this.name = this.constructor.name;
  }
}

export class ValidationError extends ApplicationError {
  public constructor(message: string) {
    super(message, 400, 'VALIDATION_ERROR');
  }
}

export class UnauthorizedError extends ApplicationError {
  public constructor(message: string) {
    super(message, 401, 'UNAUTHORIZED');
  }
}

export class ForbiddenError extends ApplicationError {
  public constructor(message: string) {
    super(message, 403, 'FORBIDDEN');
  }
}

export class NotFoundError extends ApplicationError {
  public constructor(message: string) {
    super(message, 404, 'NOT_FOUND');
  }
}

export class ConflictError extends ApplicationError {
  public constructor(message: string) {
    super(message, 409, 'CONFLICT');
  }
}
