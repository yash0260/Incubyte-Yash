import { Router } from 'express';

import type { BookingController } from '../controllers/booking-controller.js';
import { authenticate } from '../middleware/authentication.js';

export function createBookingRouter(bookingController: BookingController): Router {
  const router = Router();

  router.get('/me', authenticate, bookingController.listMine);
  router.post('/:id/cancel', authenticate, bookingController.cancel);

  return router;
}
