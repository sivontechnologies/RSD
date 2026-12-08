import { Router } from 'express';
import {
  downloadPublicAgreementPdf,
  getPublicAgreementByToken,
  submitPublicAgreementSignature,
} from '../controllers/publicSigningController';

export const publicRoutes = Router();

publicRoutes.get('/agreements/:token', getPublicAgreementByToken);
publicRoutes.post('/agreements/:token/sign', submitPublicAgreementSignature);
publicRoutes.get('/agreements/:token/pdf', downloadPublicAgreementPdf);
