// Handles project enquiry HTTP requests.
import { saveProjectEnquiry } from '../services/enquiry-service.js';

export async function createEnquiry(request, response, next) {
  try {
    const result = await saveProjectEnquiry(request.validatedBody);
    response.status(201).json({
      message: 'Your enquiry was received.',
      id: result.id,
      emailSent: result.emailSent,
      emailReason: result.emailReason,
    });
  } catch (error) {
    next(error);
  }
}
