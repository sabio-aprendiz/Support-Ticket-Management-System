import { execSync } from 'node:child_process';
import { config } from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const apiRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export default async function globalSetup() {
  config({ path: path.join(apiRoot, '.env.test') });

  process.env.NODE_ENV = 'test';
  process.env.DATABASE_URL =
    process.env.DATABASE_URL ??
    'postgresql://stms:stms_dev@localhost:5432/stms_test?schema=public';
  process.env.PORT = '3099';
  process.env.LOG_LEVEL = 'error';
  process.env.CORS_ORIGIN = 'http://localhost:5173';

  execSync('npx prisma migrate deploy', {
    cwd: apiRoot,
    stdio: 'inherit',
    env: process.env,
  });
}
