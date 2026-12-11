import mongoose from 'mongoose';

import { createApp } from './app.js';
import { loadEnvironment } from './config/env.js';

async function startServer(): Promise<void> {
  const environment = loadEnvironment(process.env);
  await mongoose.connect(environment.databaseUri);

  createApp().listen(environment.port, () => {
    console.info(`API listening on port ${environment.port}`);
  });
}

void startServer().catch((error: unknown) => {
  console.error('Unable to start API server', error);
  process.exitCode = 1;
});
