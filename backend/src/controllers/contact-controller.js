// Handles contact HTTP requests.
import { saveContactMessage } from '../services/contact-service.js';

export async function createContactMessage(request, response, next) {
  try {
    const result = await saveContactMessage(request.validatedBody);
    response.status(201).json({
      message: 'Your message was received.',
      id: result.id,
      emailSent: result.emailSent,
      emailReason: result.emailReason,
    });
  } catch (error) {
    next(error);
  }
}
