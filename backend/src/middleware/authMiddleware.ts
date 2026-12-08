import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { AppError } from './errorHandler';

interface TokenPayload {
  role: 'admin';
  exp: number;
}

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24; // 24 hours

function signHmac(encodedPayload: string): string {
  return crypto
    .createHmac('sha256', env.authSecret)
    .update(encodedPayload)
    .digest('base64url');
}

export function issueAdminSessionToken(): { token: string; expiresAt: string } {
  const exp = Date.now() + SESSION_DURATION_MS;
  const payload: TokenPayload = { role: 'admin', exp };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    'base64url'
  );
  const signature = signHmac(encodedPayload);
  return {
    token: `${encodedPayload}.${signature}`,
    expiresAt: new Date(exp).toISOString(),
  };
}

export function verifyAdminSessionToken(rawToken: string): boolean {
  const parts = rawToken.split('.');
  if (parts.length !== 2) {
    return false;
  }

  const [encodedPayload, providedSignature] = parts;
  const expectedSignature = signHmac(encodedPayload);

  const a = Buffer.from(providedSignature);
  const b = Buffer.from(expectedSignature);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf-8')
    ) as TokenPayload;

    return decoded.role === 'admin' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export function requireAdminAuth(
  req: Request,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  let token = '';

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.slice(7).trim();
  } else if (typeof req.query.auth === 'string') {
    // Allows secure inline PDF preview/download links in admin browser tabs
    token = req.query.auth.trim();
  }

  if (!token || !verifyAdminSessionToken(token)) {
    next(
      new AppError(
        401,
        'Unauthorized. Please sign in to the Rawat Studio Admin Portal.',
        'UNAUTHORIZED'
      )
    );
    return;
  }

  next();
}
