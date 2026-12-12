export const eventCategories = ['CONCERT', 'CONFERENCE', 'SPORTS', 'THEATRE'] as const;

export type EventCategory = (typeof eventCategories)[number];

export interface Event {
  category: EventCategory;
  createdAt: Date;
  eventCode: string;
  id: string;
  name: string;
  seatsAvailable: number;
  startsAt: Date;
  ticketPricePaise: number;
  updatedAt: Date;
  venue: string;
}

export interface CreateEvent {
  category: EventCategory;
  eventCode: string;
  name: string;
  seatsAvailable: number;
  startsAt: Date;
  ticketPricePaise: number;
  venue: string;
}

export interface EventSearchCriteria {
  category?: EventCategory | undefined;
  from?: Date | undefined;
  maxPrice?: number | undefined;
  minPrice?: number | undefined;
  name?: string | undefined;
  to?: Date | undefined;
  venue?: string | undefined;
}
