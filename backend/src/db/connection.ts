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
  agreement_type TEXT NOT NULL DEFAULT 'client' CHECK (agreement_type IN ('client', 'contractor')),
  client_name TEXT NOT NULL,
  contract_value TEXT NOT NULL DEFAULT 'As Mutually Agreed',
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
CREATE INDEX IF NOT EXISTS idx_agreements_type ON agreements(agreement_type);
CREATE INDEX IF NOT EXISTS idx_agreements_created_at ON agreements(created_at DESC);
`;

let dbInstance: DatabaseSync | null = null;

function runSafeColumnMigrations(db: DatabaseSync): void {
  const columns = db
    .prepare('PRAGMA table_info(agreements)')
    .all() as Array<{ name: string }>;
  const existingNames = new Set(columns.map((c) => c.name));

  if (!existingNames.has('agreement_type')) {
    db.exec(
      `ALTER TABLE agreements ADD COLUMN agreement_type TEXT NOT NULL DEFAULT 'client';`
    );
  }

  if (!existingNames.has('contract_value')) {
    db.exec(
      `ALTER TABLE agreements ADD COLUMN contract_value TEXT NOT NULL DEFAULT 'As Mutually Agreed';`
    );
  }

  db.exec(
    `CREATE INDEX IF NOT EXISTS idx_agreements_type ON agreements(agreement_type);`
  );
}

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

  // Create table first if brand new, or ensure columns exist BEFORE creating new indexes
  if (
    (
      db
        .prepare(
          `SELECT name FROM sqlite_master WHERE type='table' AND name='agreements'`
        )
        .all() as Array<{ name: string }>
    ).length > 0
  ) {
    runSafeColumnMigrations(db);
  }

  const schemaSql = fs.existsSync(localSchemaPath)
    ? fs.readFileSync(localSchemaPath, 'utf-8')
    : fs.existsSync(rootSchemaPath)
      ? fs.readFileSync(rootSchemaPath, 'utf-8')
      : FALLBACK_SCHEMA_SQL;

  db.exec(schemaSql);
  runSafeColumnMigrations(db);

  dbInstance = db;
  return dbInstance;
}
