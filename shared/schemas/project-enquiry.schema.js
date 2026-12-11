import { z } from 'zod';
import { SERVICE_IDS } from '../constants/service-ids.js';

export const projectEnquirySchema = z.object({
  selectedServiceIds: z.array(z.enum([
    SERVICE_IDS.AI_AUTOMATION,
    SERVICE_IDS.WEB_DEVELOPMENT,
    SERVICE_IDS.UI_UX_DESIGN,
    SERVICE_IDS.CUSTOM_CHATBOTS,
  ])).min(1),
  fullName: z.string().trim().min(2).max(100),
  businessName: z.string().trim().min(1).max(150),
  workEmail: z.string().trim().email().max(254),
  phoneCountryCode: z.string().trim().min(2).max(6),
  phoneNumber: z.string().trim().min(5).max(30),
  country: z.string().trim().min(2).max(100),
  serviceDetails: z.record(z.string(), z.any()).optional(),
  projectDescription: z.string().trim().min(20).max(3000),
  timeline: z.string().trim().min(1).max(100),
  budgetRange: z.string().trim().max(100).optional(),
  additionalNotes: z.string().trim().max(3000).optional(),
  website: z.string().max(200).optional(),
});
