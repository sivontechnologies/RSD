import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';
import { RAWAT_STUDIO_BRAND } from '@rawat-studio/shared';
import { env } from '../config/env';
import {
  createAgreement,
  deletePendingAgreement,
  findAgreementRowById,
  getAgreementMetrics,
  listAgreements,
} from '../db/agreementRepository';
import { issueAdminSessionToken } from '../middleware/authMiddleware';
import { AppError } from '../middleware/errorHandler';
import {
  adminLoginSchema,
  createAgreementSchema,
} from '../validation/schemas';

export function loginAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const parsed = adminLoginSchema.parse(req.body);

    if (parsed.mode === 'pin') {
      if (parsed.pin?.trim() !== env.adminPin) {
        throw new AppError(401, 'Invalid Studio PIN.', 'INVALID_CREDENTIALS');
      }
    } else {
      const emailMatches =
        parsed.email?.trim().toLowerCase() === env.adminEmail.toLowerCase();
      const passwordMatches = parsed.password === env.adminPassword;

      if (!emailMatches || !passwordMatches) {
        throw new AppError(
          401,
          'Invalid admin email or password.',
          'INVALID_CREDENTIALS'
        );
      }
    }

    const session = issueAdminSessionToken();
    res.json({
      token: session.token,
      studioName: RAWAT_STUDIO_BRAND.name,
      expiresAt: session.expiresAt,
    });
  } catch (err) {
    next(err);
  }
}

export function getDashboardAgreements(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const status =
      typeof req.query.status === 'string' ? req.query.status : undefined;
    const type =
      typeof req.query.type === 'string' ? req.query.type : undefined;
    const search =
      typeof req.query.search === 'string' ? req.query.search : undefined;

    const agreements = listAgreements({ status, type, search });
    const metrics = getAgreementMetrics();

    res.json({
      metrics,
      agreements,
    });
  } catch (err) {
    next(err);
  }
}

export function createNewAgreement(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const parsed = createAgreementSchema.parse(req.body);

    const record = createAgreement({
      agreementType: parsed.agreement_type,
      clientName: parsed.client_name,
      contractValue: parsed.contract_value,
      agreementDate: parsed.agreement_date,
    });

    res.status(201).json({
      agreement: record,
    });
  } catch (err) {
    next(err);
  }
}

export function removePendingAgreement(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const id = String(req.params.id || '');
    const row = findAgreementRowById(id);

    if (!row) {
      throw new AppError(404, 'Agreement record not found.', 'NOT_FOUND');
    }
    if (row.status === 'signed') {
      throw new AppError(
        409,
        'Signed agreements are permanently locked and cannot be deleted.',
        'AGREEMENT_LOCKED'
      );
    }

    deletePendingAgreement(id);
    res.json({ deleted: true });
  } catch (err) {
    next(err);
  }
}

export function streamAdminAgreementPdf(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  try {
    const id = String(req.params.id || '');
    const row = findAgreementRowById(id);

    if (!row) {
      throw new AppError(404, 'Agreement not found.', 'NOT_FOUND');
    }

    if (row.status !== 'signed' || !row.pdf_filename) {
      throw new AppError(
        400,
        'PDF is available only after the agreement has been signed.',
        'PDF_NOT_READY'
      );
    }

    const pdfPath = path.join(env.pdfStorageDir, row.pdf_filename);
    if (!fs.existsSync(pdfPath)) {
      throw new AppError(
        404,
        'Generated PDF file could not be located on disk.',
        'PDF_MISSING'
      );
    }

    const disposition = req.query.download === '1' ? 'attachment' : 'inline';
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
