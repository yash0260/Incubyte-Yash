import mongoose from 'mongoose';

import { loadEnvironment } from '../src/config/env.js';

process.env['JWT_SECRET'] = 'a-very-long-test-secret';
process.env['MONGODB_URI'] =
  'mongodb://root:development-password@localhost:27017/event_ticket_booking?authSource=admin&replicaSet=rs0';
process.env['NODE_ENV'] = 'test';
process.env['PORT'] = '3000';
process.env['TEST_MONGODB_URI'] =
  'mongodb://root:development-password@localhost:27017/event_ticket_booking_test?authSource=admin&replicaSet=rs0';

const environment = loadEnvironment(process.env);

beforeAll(async () => {
  await mongoose.connect(environment.databaseUri);
});

afterEach(async () => {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map(async (collection) => collection.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
});
