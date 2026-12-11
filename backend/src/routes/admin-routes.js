// Defines protected admin endpoints.
import { Router } from 'express';
import { requireAdmin } from '../middleware/require-admin.js';
import { articleReviewSchema } from '../../../shared/schemas/article-submission.schema.js';
import { validateRequest } from '../middleware/validate-request.js';
import {
  getArticleSubmissions,
  getContactMessages,
  getEnquiries,
  reviewArticle,
} from '../controllers/admin-controller.js';

export const adminRoutes = Router();
adminRoutes.use(requireAdmin);
adminRoutes.get('/enquiries', getEnquiries);
adminRoutes.get('/contacts', getContactMessages);
adminRoutes.get('/articles', getArticleSubmissions);
adminRoutes.patch('/articles/:id', validateRequest(articleReviewSchema), reviewArticle);
