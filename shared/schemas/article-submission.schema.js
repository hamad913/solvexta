import { z } from 'zod';

export const articleSubmissionSchema = z.object({
  authorName: z.string().trim().min(2).max(80),
  authorEmail: z.string().trim().email().max(254),
  title: z.string().trim().min(10).max(140),
  summary: z.string().trim().min(50).max(320),
  body: z.string().trim().min(300).max(12000),
  publicationConsent: z.boolean().refine(Boolean, 'Consent is required before an article can be reviewed.'),
});

export const articleReviewSchema = z.object({
  decision: z.enum(['approve', 'reject']),
});
