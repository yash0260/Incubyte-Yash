import type { Request, Response } from 'express';
import { z } from 'zod';

import { ValidationError } from '../errors/application-errors.js';
import type { AuthService } from '../services/auth-service.js';

const registrationSchema = z.object({
  name: z.string().trim().min(1),
  email: z.string().trim().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export class AuthController {
  public constructor(private readonly authService: AuthService) {}

  public register = async (request: Request, response: Response): Promise<void> => {
    const parsedBody = registrationSchema.safeParse(request.body);

    if (!parsedBody.success) {
      throw new ValidationError('Invalid registration data.');
    }

    const authentication = await this.authService.register(parsedBody.data);
    response.status(201).json(authentication);
  };

  public login = async (request: Request, response: Response): Promise<void> => {
    const parsedBody = loginSchema.safeParse(request.body);

    if (!parsedBody.success) {
      throw new ValidationError('Invalid login data.');
    }

    const authentication = await this.authService.login(parsedBody.data);
    response.status(200).json(authentication);
  };
}
