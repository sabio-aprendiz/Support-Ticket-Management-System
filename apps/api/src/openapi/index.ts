import type { Express } from 'express';
import swaggerUi from 'swagger-ui-express';
import { openApiDocument } from './document.js';

export function mountOpenApiDocs(app: Express): void {
  app.get('/api/docs/openapi.json', (_req, res) => {
    res.status(200).json(openApiDocument);
  });

  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiDocument, {
      customSiteTitle: 'STMS API Documentation',
      swaggerOptions: {
        persistAuthorization: true,
      },
    }),
  );
}

export { openApiDocument };
