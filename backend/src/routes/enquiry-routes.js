// Defines public project enquiry endpoints.
import { Router } from 'express';
import { projectEnquirySchema } from '../../../shared/schemas/project-enquiry.schema.js';
import { validateRequest } from '../middleware/validate-request.js';
import { createEnquiry } from '../controllers/enquiry-controller.js';

export const enquiryRoutes = Router();
enquiryRoutes.post('/', validateRequest(projectEnquirySchema), createEnquiry);
