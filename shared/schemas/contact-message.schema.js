import { z } from 'zod';

export const contactMessageSchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  phoneNumber: z.string().trim().max(40).optional(),
  subject: z.string().trim().min(2).max(200),
  message: z.string().trim().min(10).max(3000),
  website: z.string().max(200).optional(),
});
