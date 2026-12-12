import mongoose from 'mongoose';
import { z } from 'zod';

import { loadEnvironment } from '../config/env.js';

import { seedDatabase } from './seed.js';

const seedEnvironmentSchema = z.object({
  SEED_ADMIN_EMAIL: z.string().email(),
  SEED_ADMIN_NAME: z.string().min(1),
  SEED_ADMIN_PASSWORD: z.string().min(12),
  SEED_USER_EMAIL: z.string().email(),
  SEED_USER_NAME: z.string().min(1),
  SEED_USER_PASSWORD: z.string().min(12),
});

async function main(): Promise<void> {
  const environment = loadEnvironment(process.env);
  const seedEnvironment = seedEnvironmentSchema.parse(process.env);

  await mongoose.connect(environment.databaseUri);
  try {
    await seedDatabase({
      admin: {
        name: seedEnvironment.SEED_ADMIN_NAME,
        email: seedEnvironment.SEED_ADMIN_EMAIL,
        password: seedEnvironment.SEED_ADMIN_PASSWORD,
      },
      user: {
        name: seedEnvironment.SEED_USER_NAME,
        email: seedEnvironment.SEED_USER_EMAIL,
        password: seedEnvironment.SEED_USER_PASSWORD,
      },
      now: new Date(),
    });
  } finally {
    await mongoose.disconnect();
  }
}

void main();
