import cors from 'cors';
import express from 'express';
import { config } from './config/index.js';
import { errorHandler } from './middleware/errorHandler.js';
import { notFoundHandler } from './middleware/notFound.js';
import { ticketsRouter, usersRouter } from './routes/index.js';
import { authRouter } from './routes/auth.js';
import { mountOpenApiDocs } from './openapi/index.js';

export function createApp() {
  const app = express();

  app.use(cors({ origin: config.CORS_ORIGIN }));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  if (config.ENABLE_SWAGGER) {
    mountOpenApiDocs(app);
  }

  app.use('/api/v1/auth', authRouter);
  app.use('/api/v1/tickets', ticketsRouter);
  app.use('/api/v1/users', usersRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
