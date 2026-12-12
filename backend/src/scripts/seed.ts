import bcrypt from 'bcrypt';

import { EventModel } from '../models/event.js';
import { UserModel } from '../models/user.js';

export interface SeedInput {
  admin: { email: string; name: string; password: string };
  now: Date;
  user: { email: string; name: string; password: string };
}

function eventsFor() {
  return [
    ['SEED-CONCERT-01', 'City Lights Live', 'Grand Arena', 'CONCERT', 2, 49900, 120],
    ['SEED-CONCERT-02', 'Acoustic Evenings', 'Riverside Hall', 'CONCERT', 9, 29900, 75],
    ['SEED-CONFERENCE-01', 'TypeScript Summit', 'Tech Centre', 'CONFERENCE', 4, 89900, 180],
    ['SEED-CONFERENCE-02', 'Product Craft Day', 'Innovation Hub', 'CONFERENCE', 13, 69900, 90],
    ['SEED-SPORTS-01', 'City Derby', 'National Stadium', 'SPORTS', 3, 35000, 200],
    ['SEED-SPORTS-02', 'Championship Final', 'National Stadium', 'SPORTS', 15, 75000, 0],
    ['SEED-THEATRE-01', 'The Winter Tale', 'Royal Theatre', 'THEATRE', 5, 42000, 60],
    ['SEED-THEATRE-02', 'Comedy at Eight', 'Studio Stage', 'THEATRE', 11, 25000, 50],
    ['SEED-CONCERT-03', 'Indie Festival', 'Open Air Park', 'CONCERT', 18, 55000, 300],
    ['SEED-CONFERENCE-03', 'Design Systems Forum', 'Tech Centre', 'CONFERENCE', 21, 99000, 110],
    ['SEED-SPORTS-03', 'Marathon Expo', 'Convention Grounds', 'SPORTS', 7, 15000, 140],
    ['SEED-PAST-01', 'Last Year Showcase', 'Archive Hall', 'THEATRE', -2, 18000, 30],
  ] as const satisfies ReadonlyArray<
    readonly [
      string,
      string,
      string,
      'CONCERT' | 'CONFERENCE' | 'SPORTS' | 'THEATRE',
      number,
      number,
      number,
    ]
  >;
}

export async function seedDatabase(input: SeedInput): Promise<void> {
  const [adminPasswordHash, userPasswordHash] = await Promise.all([
    bcrypt.hash(input.admin.password, 12),
    bcrypt.hash(input.user.password, 12),
  ]);
  await Promise.all([
    UserModel.findOneAndUpdate(
      { email: input.admin.email.toLowerCase() },
      {
        $set: {
          name: input.admin.name,
          email: input.admin.email.toLowerCase(),
          passwordHash: adminPasswordHash,
          role: 'ADMIN',
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).exec(),
    UserModel.findOneAndUpdate(
      { email: input.user.email.toLowerCase() },
      {
        $set: {
          name: input.user.name,
          email: input.user.email.toLowerCase(),
          passwordHash: userPasswordHash,
          role: 'USER',
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    ).exec(),
  ]);

  await Promise.all(
    eventsFor().map(
      async ([eventCode, name, venue, category, dayOffset, ticketPricePaise, seatsAvailable]) =>
        EventModel.findOneAndUpdate(
          { eventCode },
          {
            $set: {
              eventCode,
              name,
              venue,
              category,
              startsAt: new Date(input.now.getTime() + dayOffset * 86_400_000),
              ticketPricePaise,
              seatsAvailable,
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        ).exec(),
    ),
  );
}
