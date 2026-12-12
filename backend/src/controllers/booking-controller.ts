import type { Request, Response } from 'express';
import { Types } from 'mongoose';
import { z } from 'zod';

import type { Booking } from '../domain/booking.js';
import { NotFoundError, UnauthorizedError, ValidationError } from '../errors/application-errors.js';
import type { BookingService } from '../services/booking-service.js';

const bookTicketsSchema = z.object({ tickets: z.number().int().min(1) });

function getEventId(request: Request): string {
  const { id } = request.params;

  if (typeof id !== 'string' || !Types.ObjectId.isValid(id)) {
    throw new NotFoundError('Event not found.');
  }

  return id;
}

function toResponse(booking: Booking) {
  return {
    id: booking.id,
    userId: booking.user.toString(),
    eventId: booking.event.toString(),
    tickets: booking.tickets,
    totalPricePaise: booking.totalPricePaise,
    bookedAt: booking.bookedAt.toISOString(),
    status: booking.status,
    cancelledAt: booking.cancelledAt === null ? null : booking.cancelledAt.toISOString(),
  };
}

export class BookingController {
  public constructor(private readonly bookingService: BookingService) {}

  public book = async (request: Request, response: Response): Promise<void> => {
    const parsedBody = bookTicketsSchema.safeParse(request.body);

    if (!parsedBody.success) {
      throw new ValidationError('Invalid ticket quantity.');
    }

    if (request.authenticatedUser === undefined) {
      throw new UnauthorizedError('Authentication token is required.');
    }

    const booking = await this.bookingService.book({
      eventId: getEventId(request),
      userId: request.authenticatedUser.id,
      tickets: parsedBody.data.tickets,
      now: new Date(),
    });
    response.status(201).json(toResponse(booking));
  };
}
