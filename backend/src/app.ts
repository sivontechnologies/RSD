import fs from 'node:fs';
import path from 'node:path';
import cors from 'cors';
import express, { type Response } from 'express';
import { workspaceRoot } from './config/env';
import { errorHandler } from './middleware/errorHandler';
import { adminRoutes } from './routes/adminRoutes';
import { publicRoutes } from './routes/publicRoutes';

function sendNoCacheHtml(res: Response, htmlFilePath: string): void {
  res.setHeader(
    'Cache-Control',
    'no-store, no-cache, must-revalidate, proxy-revalidate'
  );
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.sendFile(htmlFilePath);
}

export function createApp() {
  const app = express();
  const adminDistDir = path.join(workspaceRoot, 'admin', 'dist');
  const clientDistDir = path.join(workspaceRoot, 'client', 'dist');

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
      version: '2026.4',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/admin', adminRoutes);
  app.use('/api/public', publicRoutes);

  // Unified Single-Domain Production Static Serving
  if (fs.existsSync(clientDistDir)) {
    app.use('/sign', express.static(clientDistDir, { index: false }));
    app.get('/sign*', (_req, res) => {
      sendNoCacheHtml(res, path.join(clientDistDir, 'index.html'));
    });
  }

  if (fs.existsSync(adminDistDir)) {
    app.use(express.static(adminDistDir, { index: false }));
    app.get('/', (_req, res) => {
      res.redirect('/admin');
    });
    app.get('/admin*', (_req, res) => {
      sendNoCacheHtml(res, path.join(adminDistDir, 'index.html'));
    });
  }

  app.use(errorHandler);

  return app;
}
