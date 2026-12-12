import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { z } from 'zod';

import { eventCategories, type Event } from '../domain/event.js';
import { NotFoundError, ValidationError } from '../errors/application-errors.js';
import type { EventService } from '../services/event-service.js';

const eventInputSchema = z.object({
  eventCode: z.string().trim().min(1).max(50),
  name: z.string().trim().min(1).max(200),
  venue: z.string().trim().min(1).max(200),
  category: z.enum(eventCategories),
  startsAt: z
    .string()
    .datetime({ offset: true })
    .transform((value) => new Date(value)),
  ticketPricePaise: z.number().int().nonnegative(),
  seatsAvailable: z.number().int().nonnegative(),
});

const addSeatsSchema = z.object({ seats: z.number().int().positive() });

const searchSchema = z.object({
  name: z.string().trim().min(1).optional(),
  venue: z.string().trim().min(1).optional(),
  category: z.enum(eventCategories).optional(),
  from: z
    .string()
    .datetime({ offset: true })
    .transform((value) => new Date(value))
    .optional(),
  to: z
    .string()
    .datetime({ offset: true })
    .transform((value) => new Date(value))
    .optional(),
  minPrice: z.coerce.number().int().nonnegative().optional(),
  maxPrice: z.coerce.number().int().nonnegative().optional(),
});

function toResponse(event: Event) {
  return {
    id: event.id,
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category,
    startsAt: event.startsAt.toISOString(),
    ticketPricePaise: event.ticketPricePaise,
    seatsAvailable: event.seatsAvailable,
  };
}

function getEventId(request: Request): string {
  const { id } = request.params;

  if (typeof id !== 'string' || !Types.ObjectId.isValid(id)) {
    throw new NotFoundError('Event not found.');
  }

  return id;
}

export class EventController {
  public constructor(private readonly eventService: EventService) {}

  public create = async (request: Request, response: Response): Promise<void> => {
    const parsedBody = eventInputSchema.safeParse(request.body);

    if (!parsedBody.success) {
      throw new ValidationError('Invalid event data.');
    }

    const event = await this.eventService.create(parsedBody.data);
    response.status(201).json(toResponse(event));
  };

  public addSeats = async (request: Request, response: Response): Promise<void> => {
    const parsedBody = addSeatsSchema.safeParse(request.body);

    if (!parsedBody.success) {
      throw new ValidationError('Invalid seat quantity.');
    }

    const event = await this.eventService.addSeats(getEventId(request), parsedBody.data.seats);
    response.status(200).json(toResponse(event));
  };

  public delete = async (request: Request, response: Response): Promise<void> => {
    await this.eventService.delete(getEventId(request));
    response.status(204).send();
  };

  public listUpcoming = async (_request: Request, response: Response): Promise<void> => {
    const events = await this.eventService.listUpcoming();
    response.status(200).json(events.map((event) => toResponse(event)));
  };

  public search = async (request: Request, response: Response): Promise<void> => {
    const parsedQuery = searchSchema.safeParse(request.query);

    if (!parsedQuery.success) {
      throw new ValidationError('Invalid event search filters.');
    }

    const events = await this.eventService.search(parsedQuery.data);
    response.status(200).json(events.map((event) => toResponse(event)));
  };

  public update = async (request: Request, response: Response): Promise<void> => {
    const id = getEventId(request);

    const parsedBody = eventInputSchema.safeParse(request.body);

    if (!parsedBody.success) {
      throw new ValidationError('Invalid event data.');
    }

    const event = await this.eventService.update(id, parsedBody.data);
    response.status(200).json(toResponse(event));
  };
}
