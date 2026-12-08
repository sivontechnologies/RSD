import { z } from 'zod';

export const adminLoginSchema = z
  .object({
    mode: z.enum(['pin', 'credentials']),
    pin: z.string().optional(),
    email: z.string().optional(),
    password: z.string().optional(),
  })
  .superRefine((val, ctx) => {
    if (val.mode === 'pin' && (!val.pin || val.pin.trim().length === 0)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Studio PIN is required.',
      });
    }
    if (val.mode === 'credentials') {
      if (!val.email || val.email.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Admin email address is required.',
        });
      }
      if (!val.password || val.password.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Admin password is required.',
        });
      }
    }
  });

export const createAgreementSchema = z.object({
  client_name: z
    .string({ required_error: 'Client name is required.' })
    .trim()
    .min(2, 'Client name must be at least 2 characters.')
    .max(140, 'Client name cannot exceed 140 characters.'),
  agreement_date: z
    .string({ required_error: 'Agreement date is required.' })
    .trim()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Agreement date must be in YYYY-MM-DD format.'),
});

export const signAgreementSchema = z.object({
  signature_data_url: z
    .string({ required_error: 'A valid digital signature is required.' })
    .trim()
    .startsWith(
      'data:image/png;base64,',
      'Signature must be a valid PNG image data URL.'
    )
    .min(120, 'Please draw your signature before submitting.')
    .max(2_500_000, 'Signature payload exceeds maximum allowed size.'),
});
