import express from 'express';
import cors from 'cors';
import path from 'node:path';
import { DataStore } from './store/dataStore.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createApplicationRouter } from './routes/applicationRoutes.js';
import { createAtsRouter } from './routes/atsRoutes.js';

export function createApp(options = {}) {
  const dataFile = options.dataFile || path.resolve(process.cwd(), 'data', 'hiretrack.json');
  const store = new DataStore(dataFile);
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || true,
      credentials: false,
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'hiretrack-backend' });
  });

  app.use('/api/auth', createAuthRouter(store));
  app.use('/api/applications', createApplicationRouter(store));
  app.use('/api/ats', createAtsRouter(store));

  app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}
