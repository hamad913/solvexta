// Coordinates enquiry persistence and notification email.
import { insertEnquiry } from '../repositories/enquiry-repository.js';
import { createEnquiryNotification } from './notification-content.js';
import { deliverNotificationEmail } from './notification-service.js';

export async function saveProjectEnquiry(payload) {
  const record = await insertEnquiry(payload);
  const notification = await deliverNotificationEmail('project enquiry', createEnquiryNotification(payload));
  return { id: record.id, emailSent: notification.sent, emailReason: notification.reason };
}
