import { Router } from 'express';

import type { EventController } from '../controllers/event-controller.js';
import type { BookingController } from '../controllers/booking-controller.js';
import { authenticate, requireAdmin } from '../middleware/authentication.js';

export function createEventRouter(
  eventController: EventController,
  bookingController: BookingController,
): Router {
  const router = Router();

  router.get('/search', authenticate, eventController.search);
  router.get('/', authenticate, eventController.listUpcoming);
  router.post('/', authenticate, requireAdmin, eventController.create);
  router.post('/:id/add-seats', authenticate, requireAdmin, eventController.addSeats);
  router.post('/:id/book', authenticate, bookingController.book);
  router.put('/:id', authenticate, requireAdmin, eventController.update);
  router.delete('/:id', authenticate, requireAdmin, eventController.delete);

  return router;
}
