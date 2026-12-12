import { Router } from 'express';

import type { EventController } from '../controllers/event-controller.js';
import { authenticate, requireAdmin } from '../middleware/authentication.js';

export function createEventRouter(eventController: EventController): Router {
  const router = Router();

  router.get('/search', authenticate, eventController.search);
  router.get('/', authenticate, eventController.listUpcoming);
  router.post('/', authenticate, requireAdmin, eventController.create);
  router.put('/:id', authenticate, requireAdmin, eventController.update);
  router.delete('/:id', authenticate, requireAdmin, eventController.delete);

  return router;
}
