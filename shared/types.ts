export type AgreementStatus = 'pending' | 'signed';

export type AgreementType = 'client' | 'contractor';

export interface AgreementClause {
  number: string;
  heading: string;
  paragraphs: string[];
}

export interface AgreementTemplateDefinition {
  type: AgreementType;
  version: string;
  documentCodePrefix: string;
  studioName: string;
  studioTagline: string;
  title: string;
  subtitle: string;
  partyRoleLabel: string;
  signatureRoleLabel: string;
  preamble: string;
  clauses: AgreementClause[];
  acknowledgment: string;
  studioRepresentative: {
    name: string;
    role: string;
  };
}

export interface RenderedAgreementDocument {
  type: AgreementType;
  version: string;
  referenceNumber: string;
  studioName: string;
  studioTagline: string;
  title: string;
  subtitle: string;
  partyRoleLabel: string;
  signatureRoleLabel: string;
  clientName: string;
  contractValue: string;
  formattedDate: string;
  rawDate: string;
  preamble: string;
  clauses: AgreementClause[];
  acknowledgment: string;
  studioRepresentative: {
    name: string;
    role: string;
  };
}

export interface AgreementRecord {
  id: string;
  token: string;
  referenceNumber: string;
  agreementType: AgreementType;
  clientName: string;
  contractValue: string;
  agreementDate: string;
  status: AgreementStatus;
  templateVersion: string;
  createdAt: string;
  signedAt: string | null;
  signerIp: string | null;
  signerUserAgent: string | null;
  documentHash: string | null;
  hasPdf: boolean;
  signUrl?: string;
}

export interface AgreementPublicView {
  token: string;
  referenceNumber: string;
  agreementType: AgreementType;
  clientName: string;
  contractValue: string;
  agreementDate: string;
  status: AgreementStatus;
  createdAt: string;
  signedAt: string | null;
  documentHash: string | null;
  renderedDocument: RenderedAgreementDocument;
}

export interface AgreementMetrics {
  total: number;
  pending: number;
  signed: number;
  clientCount: number;
  contractorCount: number;
}

export interface CreateAgreementRequest {
  agreement_type: AgreementType;
  client_name: string;
  contract_value: string;
  agreement_date: string;
}

export interface SignAgreementRequest {
  signature_data_url: string;
}

export interface AdminLoginRequest {
  mode: 'pin' | 'credentials';
  pin?: string;
  email?: string;
  password?: string;
}

export interface AdminLoginResponse {
  token: string;
  studioName: string;
  expiresAt: string;
}

export const RAWAT_STUDIO_BRAND = {
  name: 'Rawat Studio Design',
  monogram: 'RSD',
  tagline: 'INTERIOR ARCHITECTURE • SPATIAL PLANNING • TURNKEY EXECUTION',
  footerLine: 'Rawat Studio Design — Official Engagement & Contract Instrument',
} as const;
