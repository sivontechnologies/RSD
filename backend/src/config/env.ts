import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function findWorkspaceRoot(): string {
  const cwd = process.cwd();
  if (
    fs.existsSync(path.join(cwd, 'admin')) &&
    fs.existsSync(path.join(cwd, 'backend'))
  ) {
    return cwd;
  }
  const fromDist = path.resolve(__dirname, '..');
  if (
    fs.existsSync(path.join(fromDist, 'admin')) &&
    fs.existsSync(path.join(fromDist, 'backend'))
  ) {
    return fromDist;
  }
  return path.resolve(__dirname, '../../..');
}

export const workspaceRoot = findWorkspaceRoot();
const backendRoot = path.join(workspaceRoot, 'backend');

// Load .env from workspace root first, then backend/.env if present
dotenv.config({ path: path.join(workspaceRoot, '.env') });
dotenv.config({ path: path.join(backendRoot, '.env') });

function resolveStoragePath(rawPath: string, fallbackRelative: string): string {
  const chosen = rawPath || fallbackRelative;
  return path.isAbsolute(chosen) ? chosen : path.resolve(backendRoot, chosen);
}

export const env = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || 'development',
  databasePath: resolveStoragePath(
    process.env.DATABASE_PATH || '',
    './data/rawat_studio.sqlite'
  ),
  pdfStorageDir: resolveStoragePath(
    process.env.PDF_STORAGE_DIR || '',
    './data/pdfs'
  ),
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@rawatstudio.com').trim(),
  adminPassword: process.env.ADMIN_PASSWORD || 'rawatstudio2026',
  adminPin: (process.env.ADMIN_PIN || '2026').trim(),
  authSecret:
    process.env.AUTH_SECRET || 'rawat-studio-editorial-jwt-secret-local-dev',
  adminOrigin: process.env.ADMIN_ORIGIN || 'http://localhost:5173',
  clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5174',
  publicSignBaseUrl: (
    process.env.PUBLIC_SIGN_BASE_URL || 'http://localhost:5173/sign'
  ).replace(/\/+$/, ''),
} as const;
