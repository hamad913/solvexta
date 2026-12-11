// Runs the restricted chatbot integration.
import { generateChatReply } from '../integrations/ai-model-provider.js';

export async function runChatbot(message) {
  const reply = await generateChatReply(message);
  if (!reply) {
    const error = new Error('The live chatbot is not configured.');
    error.status = 503;
    throw error;
  }
  return reply;
}
