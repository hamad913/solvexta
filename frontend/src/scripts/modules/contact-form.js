// Handles the contact form and honest server response states.
import { submitContactMessage } from '../services/api-client.js';
import { contactMessageSchema } from '../../../../shared/schemas/contact-message.schema.js';
import { createLoadingIndicator } from './loading-ui.js';

export function initContactForm() {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const payload = {
      fullName: formData.get('fullName'),
      email: formData.get('email'),
      phoneNumber: formData.get('phoneNumber') || '',
      subject: formData.get('subject'),
      message: formData.get('message'),
      website: formData.get('website') || '',
    };
    const validation = contactMessageSchema.safeParse(payload);
    const status = form.querySelector('[data-contact-status]');
    if (!validation.success) {
      status.textContent = 'Please complete the required fields with valid information.';
      return;
    }
    const submitButton = form.querySelector('[type="submit"]');
    const idleLabel = submitButton.textContent;
    submitButton.disabled = true;
    submitButton.replaceChildren(createLoadingIndicator('Sending…'));
    try {
      const result = await submitContactMessage(validation.data);
      form.reset();
      status.textContent = result.emailSent
        ? 'Your message was received.'
        : 'Your message was saved, but the email alert could not be sent. SOLVEXTA can still review it in the dashboard.';
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : 'Your message could not be sent. Please try again.';
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = idleLabel;
    }
  });
}
