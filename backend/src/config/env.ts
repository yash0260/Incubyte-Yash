import { config } from 'dotenv';
import { z } from 'zod';

config({ quiet: true });

const environmentSchema = z.object({
  JWT_SECRET: z.string().min(16),
  MONGODB_URI: z.string().min(1),
  NODE_ENV: z.enum(['development', 'test', 'production']),
  PORT: z.coerce.number().int().min(1).max(65535),
  TEST_MONGODB_URI: z.string().min(1),
});

export interface ApplicationEnvironment {
  databaseUri: string;
  jwtSecret: string;
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
}

export function loadEnvironment(input: NodeJS.ProcessEnv): ApplicationEnvironment {
  const parsedEnvironment = environmentSchema.safeParse(input);

  if (!parsedEnvironment.success) {
    throw new Error(`Invalid application configuration: ${parsedEnvironment.error.message}`);
  }

  const environment = parsedEnvironment.data;

  return {
    databaseUri:
      environment.NODE_ENV === 'test' ? environment.TEST_MONGODB_URI : environment.MONGODB_URI,
    jwtSecret: environment.JWT_SECRET,
    nodeEnv: environment.NODE_ENV,
    port: environment.PORT,
  };
}

export function loadRuntimeEnvironment(
  input: NodeJS.ProcessEnv,
  envFilePath = '.env',
): ApplicationEnvironment {
  config({ path: envFilePath, processEnv: input, quiet: true });
  return loadEnvironment(input);
}
