import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import {
  renderAgreementDocument,
  type AgreementPublicView,
} from '@rawat-studio/shared';
import { env } from '../config/env';
import {
  findAgreementRowByToken,
  lockAndSignAgreement,
} from '../db/agreementRepository';
import { AppError } from '../middleware/errorHandler';
import { generateSignedAgreementPdf } from '../services/pdfService';
import { signAgreementSchema } from '../validation/schemas';

function resolveClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || req.ip || 'unknown';
}

export function getPublicAgreementByToken(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const token = String(req.params.token || '').trim();
    const row = findAgreementRowByToken(token);

    if (!row) {
      throw new AppError(
        404,
        'This agreement link is invalid or no longer exists.',
        'AGREEMENT_NOT_FOUND'
      );
    }

    const agreementType =
      row.agreement_type === 'contractor' ? 'contractor' : 'client';
    const contractValue = row.contract_value || 'As Mutually Agreed';

    const renderedDocument = renderAgreementDocument(
      {
        client_name: row.client_name,
        agreement_date: row.agreement_date,
        contract_value: contractValue,
      },
      row.reference_number,
      agreementType
    );

    const payload: AgreementPublicView = {
      token: row.token,
      referenceNumber: row.reference_number,
      agreementType,
      clientName: row.client_name,
      contractValue: renderedDocument.contractValue,
      agreementDate: row.agreement_date,
      status: row.status,
      createdAt: row.created_at,
      signedAt: row.signed_at,
      documentHash: row.document_hash,
      renderedDocument,
    };

    res.json({ agreement: payload });
  } catch (err) {
    next(err);
  }
}

export async function submitPublicAgreementSignature(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const token = String(req.params.token || '').trim();
    const row = findAgreementRowByToken(token);

    if (!row) {
      throw new AppError(
        404,
        'This agreement link is invalid or no longer exists.',
        'AGREEMENT_NOT_FOUND'
      );
    }

    if (row.status === 'signed') {
      throw new AppError(
        409,
        'This agreement has already been executed and is permanently locked.',
        'AGREEMENT_ALREADY_SIGNED'
      );
    }

    const parsed = signAgreementSchema.parse(req.body);
    const signedAt = new Date().toISOString();
    const signerIp = resolveClientIp(req);
    const signerUserAgent = String(
      req.headers['user-agent'] || 'Unknown Browser'
    ).slice(0, 500);

    const agreementType =
      row.agreement_type === 'contractor' ? 'contractor' : 'client';
    const contractValue = row.contract_value || 'As Mutually Agreed';

    const pdfResult = await generateSignedAgreementPdf({
      referenceNumber: row.reference_number,
      agreementType,
      clientName: row.client_name,
      contractValue,
      agreementDate: row.agreement_date,
      signatureDataUrl: parsed.signature_data_url,
      signedAt,
      signerIp,
      signerUserAgent,
    });

    const locked = lockAndSignAgreement({
      token,
      signatureDataUrl: parsed.signature_data_url,
      pdfFilename: pdfResult.pdfFilename,
      documentHash: pdfResult.documentHash,
      signedAt,
      signerIp,
      signerUserAgent,
    });

    if (!locked) {
      throw new AppError(
        409,
        'This agreement has already been executed and is permanently locked.',
        'AGREEMENT_ALREADY_SIGNED'
      );
    }

    const updated = findAgreementRowByToken(token)!;
    const renderedDocument = renderAgreementDocument(
      {
        client_name: updated.client_name,
        agreement_date: updated.agreement_date,
        contract_value: updated.contract_value || 'As Mutually Agreed',
      },
      updated.reference_number,
      agreementType
    );

    res.json({
      message: 'Agreement signed and permanently locked.',
      agreement: {
        token: updated.token,
        referenceNumber: updated.reference_number,
        agreementType,
        clientName: updated.client_name,
        contractValue: renderedDocument.contractValue,
        agreementDate: updated.agreement_date,
        status: updated.status,
        createdAt: updated.created_at,
        signedAt: updated.signed_at,
        documentHash: updated.document_hash,
        renderedDocument,
      } satisfies AgreementPublicView,
    });
  } catch (err) {
    next(err);
  }
}

export function downloadPublicAgreementPdf(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const token = String(req.params.token || '').trim();
    const row = findAgreementRowByToken(token);

    if (!row) {
      throw new AppError(404, 'Agreement not found.', 'AGREEMENT_NOT_FOUND');
    }

    if (row.status !== 'signed' || !row.pdf_filename) {
      throw new AppError(
        400,
        'This agreement has not been signed yet.',
        'PDF_NOT_READY'
      );
    }

    const pdfPath = path.join(env.pdfStorageDir, row.pdf_filename);
    if (!fs.existsSync(pdfPath)) {
      throw new AppError(404, 'Signed PDF copy not found.', 'PDF_MISSING');
    }

    const disposition = req.query.inline === '1' ? 'inline' : 'attachment';
    const cleanClient = row.client_name
      .replace(/[^a-zA-Z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const downloadName = `Rawat-Studio-Design-${cleanClient}-${row.reference_number}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `${disposition}; filename="${downloadName}"`
    );
    fs.createReadStream(pdfPath).pipe(res);
  } catch (err) {
    next(err);
  }
}
