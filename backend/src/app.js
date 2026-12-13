// Configures Express middleware and routes.
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { resolve } from 'node:path';
import { env } from './config/env.js';
import { publicApiLimiter } from './middleware/rate-limiter.js';
import { errorHandler } from './middleware/error-handler.js';
import { enquiryRoutes } from './routes/enquiry-routes.js';
import { contactRoutes } from './routes/contact-routes.js';
import { chatbotRoutes } from './routes/chatbot-routes.js';
import { adminRoutes } from './routes/admin-routes.js';
import { articleRoutes } from './routes/article-routes.js';

export const app = express();
app.disable('x-powered-by');
const connectSources = ["'self'"];
if (env.supabaseUrl) connectSources.push(new URL(env.supabaseUrl).origin);
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      'connect-src': connectSources,
    },
  },
}));
app.use(cors({ origin: env.frontendOrigins, methods: ['GET', 'POST', 'PATCH'], allowedHeaders: ['Content-Type', 'Authorization'] }));
app.use(express.json({ limit: '64kb' }));
app.use('/api', publicApiLimiter);
app.get('/api/health', (request, response) => response.json({ status: 'ok' }));
app.use('/api/enquiries', enquiryRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/admin', adminRoutes);
app.use(express.static(resolve(import.meta.dirname, '../../frontend/dist'), { extensions: ['html'] }));
app.use(errorHandler);
