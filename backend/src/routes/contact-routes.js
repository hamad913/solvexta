// Defines public contact endpoints.
import { Router } from 'express';
import { contactMessageSchema } from '../../../shared/schemas/contact-message.schema.js';
import { validateRequest } from '../middleware/validate-request.js';
import { createContactMessage } from '../controllers/contact-controller.js';

export const contactRoutes = Router();
contactRoutes.post('/', validateRequest(contactMessageSchema), createContactMessage);
