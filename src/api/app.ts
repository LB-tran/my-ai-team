import express from 'express';
import type { Express } from 'express';

export function createApp(): Express {
  const app = express();
  app.disable('x-powered-by');

  app.get('/api/healthz', (_req, res) => {
    res.json({ status: 'ok' });
  });

  return app;
}
