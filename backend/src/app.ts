import express, { type Express } from 'express';

import { loadEnvironment } from './config/env.js';
import { AuthController } from './controllers/auth-controller.js';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password-hasher.js';
import { JwtTokenIssuer } from './infrastructure/jwt-token-issuer.js';
import { errorHandler } from './middleware/error-handler.js';
import { UserModel } from './models/user.js';
import { MongooseUserRepository } from './repositories/mongoose-user-repository.js';
import { createAuthRouter } from './routes/auth-routes.js';
import { healthRouter } from './routes/health-routes.js';
import { AuthService } from './services/auth-service.js';

export function createApp(): Express {
  const app = express();
  const environment = loadEnvironment(process.env);
  const userRepository = new MongooseUserRepository(UserModel);
  const passwordHasher = new BcryptPasswordHasher();
  const tokenIssuer = new JwtTokenIssuer(environment.jwtSecret);
  const authService = new AuthService(userRepository, passwordHasher, tokenIssuer);
  const authController = new AuthController(authService);

  app.use(express.json());
  app.use('/health', healthRouter);
  app.use('/api/auth', createAuthRouter(authController));
  app.use(errorHandler);

  return app;
}
