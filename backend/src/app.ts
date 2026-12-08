import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import { env } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { adminRoutes } from './routes/adminRoutes';
import { publicRoutes } from './routes/publicRoutes';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(__dirname, '../../..');
const adminDistDir = path.join(workspaceRoot, 'admin', 'dist');
const clientDistDir = path.join(workspaceRoot, 'client', 'dist');

export function createApp() {
  const app = express();

  app.set('trust proxy', true);

  app.use(
    cors({
      origin: true,
      credentials: true,
    })
  );

  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'Rawat Studio Design — Digital Agreement API',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/admin', adminRoutes);
  app.use('/api/public', publicRoutes);

  // ==========================================================================
  // UNIFIED SINGLE-DOMAIN PRODUCTION HOSTING
  // After `npm run build`, running `npm start` serves Backend + Admin + Client
  // together on ONE single domain:
  //   - https://yourdomain.com/admin        -> Admin Portal
  //   - https://yourdomain.com/sign/:token  -> Client Signing Page
  //   - https://yourdomain.com/api/*        -> Backend API & PDF Service
  // ==========================================================================
  if (fs.existsSync(clientDistDir)) {
    app.use('/sign', express.static(clientDistDir));
    app.get('/sign/*', (_req, res) => {
      res.sendFile(path.join(clientDistDir, 'index.html'));
    });
  }

  if (fs.existsSync(adminDistDir)) {
    app.use(express.static(adminDistDir));
    app.get('/', (_req, res) => {
      res.redirect('/admin');
    });
    app.get('/admin*', (_req, res) => {
      res.sendFile(path.join(adminDistDir, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}
