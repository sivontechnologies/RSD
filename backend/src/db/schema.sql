-- ============================================================================
-- RAWAT STUDIO DESIGN — DIGITAL AGREEMENT DATABASE SCHEMA (SQLite)
-- Automatically applied & migrated on backend startup
-- ============================================================================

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
