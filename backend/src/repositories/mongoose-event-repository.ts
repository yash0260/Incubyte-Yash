import type { FilterQuery, Model } from 'mongoose';

import type { CreateEvent, Event, EventSearchCriteria } from '../domain/event.js';
import { DuplicateEventCodeError } from '../errors/application-errors.js';
import type { EventDocument } from '../models/event.js';

import type { EventRepository } from './event-repository.js';

function toEvent(document: EventDocument & { _id: { toString(): string } }): Event {
  return {
    id: document._id.toString(),
    eventCode: document.eventCode,
    name: document.name,
    venue: document.venue,
    category: document.category,
    startsAt: document.startsAt,
    ticketPricePaise: document.ticketPricePaise,
    seatsAvailable: document.seatsAvailable,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

function isDuplicateKeyError(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 11000;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function toSearchQuery(criteria: EventSearchCriteria): FilterQuery<EventDocument> {
  const query: FilterQuery<EventDocument> = {};

  if (criteria.name !== undefined) {
    query.name = { $regex: new RegExp(escapeRegex(criteria.name), 'i') };
  }

  if (criteria.venue !== undefined) {
    query.venue = { $regex: new RegExp(escapeRegex(criteria.venue), 'i') };
  }

  if (criteria.category !== undefined) {
    query.category = criteria.category;
  }

  if (criteria.from !== undefined || criteria.to !== undefined) {
    const startsAt: { $gte?: Date; $lte?: Date } = {};

    if (criteria.from !== undefined) {
      startsAt.$gte = criteria.from;
    }

    if (criteria.to !== undefined) {
      startsAt.$lte = criteria.to;
    }

    query.startsAt = startsAt;
  }

  if (criteria.minPrice !== undefined || criteria.maxPrice !== undefined) {
    const ticketPricePaise: { $gte?: number; $lte?: number } = {};

    if (criteria.minPrice !== undefined) {
      ticketPricePaise.$gte = criteria.minPrice;
    }

    if (criteria.maxPrice !== undefined) {
      ticketPricePaise.$lte = criteria.maxPrice;
    }

    query.ticketPricePaise = ticketPricePaise;
  }

  return query;
}

export class MongooseEventRepository implements EventRepository {
  public constructor(private readonly eventModel: Model<EventDocument>) {}

  public async addSeats(id: string, seats: number): Promise<Event | null> {
    const event = await this.eventModel
      .findByIdAndUpdate(id, { $inc: { seatsAvailable: seats } }, { new: true })
      .exec();
    return event === null ? null : toEvent(event);
  }

  public async create(event: CreateEvent): Promise<Event> {
    try {
      const createdEvent = await this.eventModel.create(event);
      return toEvent(createdEvent);
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new DuplicateEventCodeError();
      }

      throw error;
    }
  }

  public async deleteById(id: string): Promise<boolean> {
    const deletedEvent = await this.eventModel.findByIdAndDelete(id).exec();
    return deletedEvent !== null;
  }

  public async findUpcoming(now: Date): Promise<Event[]> {
    const events = await this.eventModel
      .find({ startsAt: { $gt: now } })
      .sort({ startsAt: 1 })
      .exec();
    return events.map((event) => toEvent(event));
  }

  public async search(criteria: EventSearchCriteria): Promise<Event[]> {
    const events = await this.eventModel.find(toSearchQuery(criteria)).sort({ startsAt: 1 }).exec();
    return events.map((event) => toEvent(event));
  }

  public async update(id: string, event: CreateEvent): Promise<Event | null> {
    try {
      const updatedEvent = await this.eventModel
        .findByIdAndUpdate(id, event, { new: true, runValidators: true })
        .exec();
      return updatedEvent === null ? null : toEvent(updatedEvent);
    } catch (error: unknown) {
      if (isDuplicateKeyError(error)) {
        throw new DuplicateEventCodeError();
      }

      throw error;
    }
  }
}
