import request from 'supertest';
import { createApp } from '../../src/app.js';

export const app = createApp();

export function withUser(userId: string) {
  return request.agent(app).set('X-User-Id', userId);
}
