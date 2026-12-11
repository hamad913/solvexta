// Defines public article listing and submission endpoints.
import { Router } from 'express';
import { articleSubmissionSchema } from '../../../shared/schemas/article-submission.schema.js';
import { validateRequest } from '../middleware/validate-request.js';
import {
  getPublishedArticleBySlug,
  getPublishedArticles,
  submitArticle,
} from '../controllers/article-controller.js';

export const articleRoutes = Router();
articleRoutes.get('/', getPublishedArticles);
articleRoutes.get('/:slug', getPublishedArticleBySlug);
articleRoutes.post('/', validateRequest(articleSubmissionSchema), submitArticle);
