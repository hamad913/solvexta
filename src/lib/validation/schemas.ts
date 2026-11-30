import { z } from "zod";
import { MAX_UPLOAD_BYTES } from "@/lib/security/upload-rules";

export const currencySchema = z.enum(["USD", "AED"]);
const email = z.string().trim().toLowerCase().email().max(254);
const contact = z.object({
  fullName: z.string().trim().min(2).max(120), email, phone: z.string().trim().max(32).optional(),
});
export const uploadedFile = z.object({
  path: z.string().max(400), fileName: z.string().max(200), mimeType: z.string().max(100), size: z.number().int().positive().max(MAX_UPLOAD_BYTES),
});
export const quoteSchema = z.object({
  serviceSlug: z.string().max(80),
  packageId: z.string().uuid().optional(),
  isCustom: z.boolean().default(false),
  requirements: z.record(z.string(), z.unknown()).default({}).refine((v) => JSON.stringify(v).length < 20000, "Requirements too long"),
  description: z.string().trim().max(5000).optional(),
  expectedDelivery: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  contact, countryCode: z.string().length(2).optional(),
  uploadSessionId: z.string().uuid().optional(),
  files: z.array(uploadedFile).max(10).default([]),
  turnstileToken: z.string().optional(),
  website: z.string().optional(), // honeypot: real users leave it empty
}).refine((v) => v.isCustom || v.packageId, { message: "Choose a package or a custom project" });

export const uploadRequestSchema = z.object({
  kind: z.enum(["customer_upload", "deliverable"]).default("customer_upload"),
  fileName: z.string().max(200), mimeType: z.string().max(100), size: z.number().int().positive(),
  sessionId: z.string().uuid().optional(), orderId: z.string().uuid().optional(), turnstileToken: z.string().optional(),
});
export const registerFileSchema = z.object({
  kind: z.enum(["customer_upload", "deliverable"]), requestId: z.string().uuid().optional(), orderId: z.string().uuid().optional(),
  path: z.string().max(400), fileName: z.string().max(200), mimeType: z.string().max(100), size: z.number().int().positive(),
}).refine((v) => v.requestId || v.orderId, "requestId or orderId required");

export const checkoutSchema = z.object({
  packageId: z.string().uuid().optional(), quotationId: z.string().uuid().optional(),
  currency: currencySchema.optional(),         // ignored for quotations (fixed by the quotation)
  couponCode: z.string().trim().max(40).optional(),
  method: z.enum(["card", "bank_transfer"]).default("card"),
  requestId: z.string().uuid().optional(),
  contact: contact.optional(), countryCode: z.string().length(2).optional(),
}).refine((v) => !!v.packageId !== !!v.quotationId, "Provide either packageId or quotationId");

export const messageSchema = z.object({ body: z.string().trim().min(1).max(4000), orderId: z.string().uuid().optional(), customerId: z.string().uuid().optional() });
export const contactFormSchema = contact.extend({ message: z.string().trim().min(5).max(4000), turnstileToken: z.string().optional(), website: z.string().optional() });
export const revisionSchema = z.object({ note: z.string().trim().min(5).max(3000) });

export const adminQuotationSchema = z.object({
  requestId: z.string().uuid(), amount: z.number().positive().max(1_000_000), currency: currencySchema,
  details: z.string().trim().max(5000).optional(), expiresAt: z.string().datetime().optional(),
});
export const adminOrderUpdateSchema = z.object({
  status: z.enum(["in_progress", "completed", "cancelled"]).optional(),
  note: z.string().trim().max(3000).optional(), notifyCustomer: z.boolean().default(false),
  assignedTo: z.string().uuid().nullable().optional(), internalNotes: z.string().max(5000).optional(),
});
export const adminRequestUpdateSchema = z.object({
  status: z.enum(["new", "under_review", "quotation_sent", "awaiting_payment", "approved", "in_progress", "completed", "cancelled"]).optional(),
  internalNotes: z.string().max(5000).optional(), assignedTo: z.string().uuid().nullable().optional(),
});
const major = z.number().min(0).max(1_000_000).nullable();
export const adminPackageSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(), shortDescription: z.string().max(500).optional(),
  deliveryTime: z.string().max(80).nullable().optional(), revisionLimit: z.number().int().min(0).max(50).nullable().optional(),
  isActive: z.boolean().optional(), isRecommended: z.boolean().optional(),
  prices: z.object({ USD: major.optional(), AED: major.optional() }).optional(), // major units; null removes the price
  features: z.array(z.string().trim().min(1).max(200)).max(30).optional(),
});
export const refundSchema = z.object({ amount: z.number().positive().optional(), reason: z.string().max(300).optional() });
