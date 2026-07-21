import { config as loadEnv } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

loadEnv({ path: resolve(process.cwd(), '.env') });
if (process.env.NODE_ENV === 'test') {
  loadEnv({ path: resolve(process.cwd(), '.env.test'), override: true });
}

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),
  JWT_SECRET: z.string().min(16).default('stms-dev-jwt-secret-change-in-production'),
});

export type Env = z.infer<typeof envSchema>;

export const config: Env = envSchema.parse(process.env);
