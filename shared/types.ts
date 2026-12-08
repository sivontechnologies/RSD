export type AgreementStatus = 'pending' | 'signed';

export interface AgreementClause {
  number: string;
  heading: string;
  paragraphs: string[];
}

export interface AgreementTemplateDefinition {
  version: string;
  documentCodePrefix: string;
  studioName: string;
  studioTagline: string;
  title: string;
  subtitle: string;
  preamble: string;
  clauses: AgreementClause[];
  acknowledgment: string;
  studioRepresentative: {
    name: string;
    role: string;
  };
}

export interface RenderedAgreementDocument {
  version: string;
  referenceNumber: string;
  studioName: string;
  studioTagline: string;
  title: string;
  subtitle: string;
  clientName: string;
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
  clientName: string;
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
  clientName: string;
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
}

export interface CreateAgreementRequest {
  client_name: string;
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
  tagline: 'INTERIOR ARCHITECTURE • SPATIAL PLANNING • 3D VISUALIZATION',
  footerLine: 'Rawat Studio Design — Official Interior & Architectural Engagement',
} as const;
