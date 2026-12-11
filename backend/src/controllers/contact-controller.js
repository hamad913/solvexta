// Handles contact HTTP requests.
import { saveContactMessage } from '../services/contact-service.js';

export async function createContactMessage(request, response, next) {
  try {
    await saveContactMessage(request.validatedBody);
    response.status(201).json({ message: 'Your message was received.' });
  } catch (error) {
    next(error);
  }
}
