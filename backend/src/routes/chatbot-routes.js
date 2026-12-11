// Defines the restricted public chatbot endpoint.
import { Router } from 'express';
import { chatbotMessageSchema } from '../../../shared/schemas/chatbot-message.schema.js';
import { validateRequest } from '../middleware/validate-request.js';
import { createChatbotReply } from '../controllers/chatbot-controller.js';
import { env } from '../config/env.js';

export const chatbotRoutes = Router();
chatbotRoutes.get('/status', (request, response) => {
  void request;
  response.json({ configured: Boolean(env.llmApiKey) });
});
chatbotRoutes.post('/', validateRequest(chatbotMessageSchema), createChatbotReply);
