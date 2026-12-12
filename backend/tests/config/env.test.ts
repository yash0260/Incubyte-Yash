import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { loadEnvironment, loadRuntimeEnvironment } from '../../src/config/env.js';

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

  it('loads development configuration from an env file before validating it', () => {
    const directory = mkdtempSync(join(tmpdir(), 'event-ticket-booking-env-'));
    const envFile = join(directory, '.env');
    writeFileSync(
      envFile,
      [
        'JWT_SECRET=a-very-long-development-secret',
        'MONGODB_URI=mongodb://localhost:27017/application',
        'NODE_ENV=development',
        'PORT=3000',
        'TEST_MONGODB_URI=mongodb://localhost:27017/test',
      ].join('\n'),
    );

    try {
      expect(loadRuntimeEnvironment({}, envFile)).toMatchObject({
        nodeEnv: 'development',
        port: 3000,
        databaseUri: 'mongodb://localhost:27017/application',
      });
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });
});
