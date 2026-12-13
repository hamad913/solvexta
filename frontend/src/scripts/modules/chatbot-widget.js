// Renders the chatbot only when explicitly enabled and uses the backend API.
import { frontendConfig } from '../config/frontend-config.js';
import { sendChatbotMessage } from '../services/api-client.js';
import { createLoadingIndicator } from './loading-ui.js';

export function initChatbotWidget() {
  const root = document.querySelector('[data-chatbot-root]');
  if (!root || !frontendConfig.isChatbotEnabled) return;
  root.innerHTML = `<section class="chatbot" data-chatbot><button type="button" data-chatbot-toggle aria-expanded="false">Ask SOLVEXTA</button><div data-chatbot-panel hidden><div data-chatbot-messages><p>Ask me about SOLVEXTA's services or starting a project.</p></div><form data-chatbot-form><label for="chatbot-message">Your question</label><input id="chatbot-message" name="message" maxlength="1000" required><button type="submit">Send</button></form></div></section>`;
  const toggle = root.querySelector('[data-chatbot-toggle]');
  const panel = root.querySelector('[data-chatbot-panel]');
  const form = root.querySelector('[data-chatbot-form]');
  const messages = root.querySelector('[data-chatbot-messages]');
  toggle.addEventListener('click', () => {
    const isOpen = panel.hidden === false;
    panel.hidden = isOpen;
    toggle.setAttribute('aria-expanded', String(!isOpen));
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const submitButton = form.querySelector('[type="submit"]');
    if (submitButton.disabled) return;
    const formData = new FormData(form);
    const pending = document.createElement('p');
    pending.append(createLoadingIndicator('Thinking…'));
    messages.append(pending);
    messages.setAttribute('aria-busy', 'true');
    submitButton.disabled = true;
    try {
      const result = await sendChatbotMessage({ message: formData.get('message') });
      const paragraph = document.createElement('p');
      paragraph.textContent = result.reply;
      messages.append(paragraph);
      form.reset();
    } catch (error) {
      const paragraph = document.createElement('p');
      paragraph.textContent = error instanceof Error ? error.message : 'Unable to answer right now.';
      messages.append(paragraph);
    } finally {
      pending.remove();
      messages.setAttribute('aria-busy', 'false');
      submitButton.disabled = false;
    }
  });
}
