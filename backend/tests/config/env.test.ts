import { loadEnvironment } from '../../src/config/env.js';

const validEnvironment: NodeJS.ProcessEnv = {
  JWT_SECRET: 'a-very-long-test-secret',
  MONGODB_URI:
    'mongodb://root:development-password@localhost:27017/event_ticket_booking?authSource=admin&replicaSet=rs0',
  NODE_ENV: 'test',
  PORT: '3000',
  TEST_MONGODB_URI:
    'mongodb://root:development-password@localhost:27017/event_ticket_booking_test?authSource=admin&replicaSet=rs0',
};

describe('loadEnvironment', () => {
  it('fails fast when a required setting is missing', () => {
    const environment = { ...validEnvironment };
    delete environment['JWT_SECRET'];

    expect(() => loadEnvironment(environment)).toThrow('Invalid application configuration');
  });

  it('uses the separate test database when running tests', () => {
    expect(loadEnvironment(validEnvironment).databaseUri).toBe(
      validEnvironment['TEST_MONGODB_URI'],
    );
  });

  it('uses the application database outside test mode', () => {
    const environment: NodeJS.ProcessEnv = { ...validEnvironment, NODE_ENV: 'production' };

    expect(loadEnvironment(environment).databaseUri).toBe(environment['MONGODB_URI']);
  });
});
