import { beforeEach } from 'vitest';
import { truncateTables } from './helpers/db.js';

beforeEach(async () => {
  await truncateTables();
});
