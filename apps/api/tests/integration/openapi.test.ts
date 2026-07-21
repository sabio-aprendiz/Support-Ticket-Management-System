import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { app } from '../helpers/app.js';
import { openApiDocument } from '../../src/openapi/document.js';

const CONTRACT_PATHS = [
  '/health',
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/auth/me',
  '/api/v1/tickets',
  '/api/v1/tickets/{id}',
  '/api/v1/tickets/{id}/comments',
  '/api/v1/users',
  '/api/v1/users/agents',
  '/api/v1/users/agents/{id}',
] as const;

describe('OpenAPI documentation', () => {
  it('serves openapi.json with all contract paths', async () => {
    const res = await request(app).get('/api/docs/openapi.json').expect(200);

    expect(res.body.openapi).toBe('3.0.3');
    expect(res.body.components.securitySchemes.bearerAuth).toBeDefined();

    for (const path of CONTRACT_PATHS) {
      expect(res.body.paths[path], `missing path ${path}`).toBeDefined();
    }
  });

  it('serves Swagger UI', async () => {
    const res = await request(app).get('/api/docs/').expect(200);
    expect(res.text).toContain('swagger');
  });

  it('exported document matches served spec', () => {
    expect(Object.keys(openApiDocument.paths).sort()).toEqual(
      [...CONTRACT_PATHS].sort(),
    );
  });
});
