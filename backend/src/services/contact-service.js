// Coordinates contact message persistence and notification.
import { insertContactMessage } from '../repositories/contact-repository.js';
import { createContactNotification } from './notification-content.js';
import { deliverNotificationEmail } from './notification-service.js';

export async function saveContactMessage(payload) {
  const record = await insertContactMessage(payload);
  const notification = await deliverNotificationEmail('contact', createContactNotification(payload));
  return { id: record.id, emailSent: notification.sent, emailReason: notification.reason };
}
