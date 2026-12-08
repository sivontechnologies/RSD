import { Router } from 'express';
import {
  createNewAgreement,
  getDashboardAgreements,
  loginAdmin,
  removePendingAgreement,
  streamAdminAgreementPdf,
} from '../controllers/adminController';
import { requireAdminAuth } from '../middleware/authMiddleware';

export const adminRoutes = Router();

adminRoutes.post('/login', loginAdmin);
adminRoutes.get('/agreements', requireAdminAuth, getDashboardAgreements);
adminRoutes.post('/agreements', requireAdminAuth, createNewAgreement);
adminRoutes.delete('/agreements/:id', requireAdminAuth, removePendingAgreement);
adminRoutes.get('/agreements/:id/pdf', requireAdminAuth, streamAdminAgreementPdf);
