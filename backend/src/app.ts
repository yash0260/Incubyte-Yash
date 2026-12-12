import express, { type Express } from 'express';

import { loadEnvironment } from './config/env.js';
import { AuthController } from './controllers/auth-controller.js';
import { BookingController } from './controllers/booking-controller.js';
import { EventController } from './controllers/event-controller.js';
import { BcryptPasswordHasher } from './infrastructure/bcrypt-password-hasher.js';
import { JwtTokenIssuer } from './infrastructure/jwt-token-issuer.js';
import { errorHandler } from './middleware/error-handler.js';
import { UserModel } from './models/user.js';
import { EventModel } from './models/event.js';
import { BookingModel } from './models/booking.js';
import { MongooseBookingRepository } from './repositories/mongoose-booking-repository.js';
import { MongooseEventRepository } from './repositories/mongoose-event-repository.js';
import { MongooseUserRepository } from './repositories/mongoose-user-repository.js';
import { createAuthRouter } from './routes/auth-routes.js';
import { createEventRouter } from './routes/event-routes.js';
import { createBookingRouter } from './routes/booking-routes.js';
import { healthRouter } from './routes/health-routes.js';
import { AuthService } from './services/auth-service.js';
import { BookingService } from './services/booking-service.js';
import { EventService } from './services/event-service.js';

export function createApp(): Express {
  const app = express();
  const environment = loadEnvironment(process.env);
  const userRepository = new MongooseUserRepository(UserModel);
  const passwordHasher = new BcryptPasswordHasher();
  const tokenIssuer = new JwtTokenIssuer(environment.jwtSecret);
  const authService = new AuthService(userRepository, passwordHasher, tokenIssuer);
  const authController = new AuthController(authService);
  const eventRepository = new MongooseEventRepository(EventModel);
  const bookingRepository = new MongooseBookingRepository(EventModel, BookingModel);
  const eventService = new EventService(eventRepository, bookingRepository);
  const eventController = new EventController(eventService);
  const bookingService = new BookingService(bookingRepository);
  const bookingController = new BookingController(bookingService);

  app.use(express.json());
  app.use('/health', healthRouter);
  app.use('/api/auth', createAuthRouter(authController));
  app.use('/api/events', createEventRouter(eventController, bookingController));
  app.use('/api/bookings', createBookingRouter(bookingController));
  app.use(errorHandler);

  return app;
}
