import crypto from 'node:crypto';
import {
  formatContractValue,
  getAgreementTemplateByType,
  type AgreementMetrics,
  type AgreementRecord,
  type AgreementStatus,
  type AgreementType,
} from '@rawat-studio/shared';
import { env } from '../config/env';
import { getDatabase } from './connection';

export interface AgreementRow {
  id: string;
  token: string;
  reference_number: string;
  agreement_type: AgreementType;
  client_name: string;
  contract_value: string;
  agreement_date: string;
  status: AgreementStatus;
  template_version: string;
  signature_data_url: string | null;
  pdf_filename: string | null;
  document_hash: string | null;
  created_at: string;
  signed_at: string | null;
  signer_ip: string | null;
  signer_user_agent: string | null;
}

function mapRowToRecord(row: AgreementRow): AgreementRecord {
  return {
    id: row.id,
    token: row.token,
    referenceNumber: row.reference_number,
    agreementType: row.agreement_type === 'contractor' ? 'contractor' : 'client',
    clientName: row.client_name,
    contractValue: row.contract_value || 'As Mutually Agreed',
    agreementDate: row.agreement_date,
    status: row.status,
    templateVersion: row.template_version,
    createdAt: row.created_at,
    signedAt: row.signed_at,
    signerIp: row.signer_ip,
    signerUserAgent: row.signer_user_agent,
    documentHash: row.document_hash,
    hasPdf: Boolean(row.pdf_filename),
    signUrl: `${env.publicSignBaseUrl}/${row.token}`,
  };
}

function generateReferenceNumber(type: AgreementType): string {
  const template = getAgreementTemplateByType(type);
  const year = new Date().getFullYear();
  const shortCode = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `${template.documentCodePrefix}-${year}-${shortCode}`;
}

export function createAgreement(input: {
  agreementType: AgreementType;
  clientName: string;
  contractValue: string;
  agreementDate: string;
}): AgreementRecord {
  const db = getDatabase();
  const template = getAgreementTemplateByType(input.agreementType);
  const id = crypto.randomUUID();
  const token = crypto.randomBytes(18).toString('base64url');
  const referenceNumber = generateReferenceNumber(input.agreementType);
  const formattedValue = formatContractValue(input.contractValue);
  const createdAt = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO agreements (
      id, token, reference_number, agreement_type, client_name,
      contract_value, agreement_date, status, template_version, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?)
  `);

  stmt.run(
    id,
    token,
    referenceNumber,
    input.agreementType,
    input.clientName.trim(),
    formattedValue,
    input.agreementDate.trim(),
    template.version,
    createdAt
  );

  const created = findAgreementRowById(id);
  if (!created) {
    throw new Error('Failed to retrieve newly created agreement');
  }
  return mapRowToRecord(created);
}

export function listAgreements(filters?: {
  status?: string;
  type?: string;
  search?: string;
}): AgreementRecord[] {
  const db = getDatabase();
  const clauses: string[] = [];
  const params: Array<string> = [];

  if (
    filters?.status &&
    (filters.status === 'pending' || filters.status === 'signed')
  ) {
    clauses.push('status = ?');
    params.push(filters.status);
  }

  if (
    filters?.type &&
    (filters.type === 'client' || filters.type === 'contractor')
  ) {
    clauses.push('agreement_type = ?');
    params.push(filters.type);
  }

  if (filters?.search && filters.search.trim().length > 0) {
    const term = `%${filters.search.trim()}%`;
    clauses.push(
      '(client_name LIKE ? OR reference_number LIKE ? OR contract_value LIKE ?)'
    );
    params.push(term, term, term);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const stmt = db.prepare(`
    SELECT * FROM agreements
    ${whereSql}
    ORDER BY created_at DESC
  `);

  const rows = stmt.all(...params) as unknown as AgreementRow[];
  return rows.map(mapRowToRecord);
}

export function getAgreementMetrics(): AgreementMetrics {
  const db = getDatabase();
  const row = db
    .prepare(`
      SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN status = 'signed' THEN 1 ELSE 0 END) AS signed,
        SUM(CASE WHEN agreement_type = 'client' THEN 1 ELSE 0 END) AS client_count,
        SUM(CASE WHEN agreement_type = 'contractor' THEN 1 ELSE 0 END) AS contractor_count
      FROM agreements
    `)
    .get() as {
    total: number;
    pending: number | null;
    signed: number | null;
    client_count: number | null;
    contractor_count: number | null;
  };

  return {
    total: Number(row?.total || 0),
    pending: Number(row?.pending || 0),
    signed: Number(row?.signed || 0),
    clientCount: Number(row?.client_count || 0),
    contractorCount: Number(row?.contractor_count || 0),
  };
}

export function findAgreementRowById(id: string): AgreementRow | null {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM agreements WHERE id = ?')
    .get(id) as AgreementRow | undefined;
  return row ?? null;
}

export function findAgreementRowByToken(token: string): AgreementRow | null {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM agreements WHERE token = ?')
    .get(token) as AgreementRow | undefined;
  return row ?? null;
}

export function findAgreementByToken(token: string): AgreementRecord | null {
  const row = findAgreementRowByToken(token);
  return row ? mapRowToRecord(row) : null;
}

export function lockAndSignAgreement(params: {
  token: string;
  signatureDataUrl: string;
  pdfFilename: string;
  documentHash: string;
  signedAt: string;
  signerIp: string;
  signerUserAgent: string;
}): boolean {
  const db = getDatabase();
  const stmt = db.prepare(`
    UPDATE agreements
    SET
      status = 'signed',
      signature_data_url = ?,
      pdf_filename = ?,
      document_hash = ?,
      signed_at = ?,
      signer_ip = ?,
      signer_user_agent = ?
    WHERE token = ? AND status = 'pending'
  `);

  const result = stmt.run(
    params.signatureDataUrl,
    params.pdfFilename,
    params.documentHash,
    params.signedAt,
    params.signerIp,
    params.signerUserAgent,
    params.token
  );

  return Number(result.changes) === 1;
}

export function deletePendingAgreement(id: string): boolean {
  const db = getDatabase();
  const result = db
    .prepare(`DELETE FROM agreements WHERE id = ? AND status = 'pending'`)
    .run(id);
  return Number(result.changes) === 1;
}
