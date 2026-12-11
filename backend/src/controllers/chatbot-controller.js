// Handles restricted chatbot HTTP requests.
import { runChatbot } from '../services/chatbot-service.js';

export async function createChatbotReply(request, response, next) {
  try {
    const reply = await runChatbot(request.validatedBody.message);
    response.json({ reply });
  } catch (error) {
    next(error);
  }
}
