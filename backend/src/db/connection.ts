import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { env, workspaceRoot } from '../config/env';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const FALLBACK_SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS agreements (
  id TEXT PRIMARY KEY,
  token TEXT NOT NULL UNIQUE,
  reference_number TEXT NOT NULL UNIQUE,
  client_name TEXT NOT NULL,
  agreement_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'signed')),
  template_version TEXT NOT NULL,
  signature_data_url TEXT,
  pdf_filename TEXT,
  document_hash TEXT,
  created_at TEXT NOT NULL,
  signed_at TEXT,
  signer_ip TEXT,
  signer_user_agent TEXT
);

CREATE INDEX IF NOT EXISTS idx_agreements_token ON agreements(token);
CREATE INDEX IF NOT EXISTS idx_agreements_status ON agreements(status);
CREATE INDEX IF NOT EXISTS idx_agreements_created_at ON agreements(created_at DESC);
`;

let dbInstance: DatabaseSync | null = null;

export function getDatabase(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  fs.mkdirSync(path.dirname(env.databasePath), { recursive: true });
  fs.mkdirSync(env.pdfStorageDir, { recursive: true });

  const db = new DatabaseSync(env.databasePath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 5000;');

  const localSchemaPath = path.join(__dirname, 'schema.sql');
  const rootSchemaPath = path.join(
    workspaceRoot,
    'backend',
    'src',
    'db',
    'schema.sql'
  );

  const schemaSql = fs.existsSync(localSchemaPath)
    ? fs.readFileSync(localSchemaPath, 'utf-8')
    : fs.existsSync(rootSchemaPath)
      ? fs.readFileSync(rootSchemaPath, 'utf-8')
      : FALLBACK_SCHEMA_SQL;

  db.exec(schemaSql);

  dbInstance = db;
  return dbInstance;
}
