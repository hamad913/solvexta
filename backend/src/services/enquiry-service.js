// Coordinates enquiry persistence and optional notification email.
import { insertEnquiry } from '../repositories/enquiry-repository.js';
import { sendNotificationEmail } from '../integrations/email-provider.js';

export async function saveProjectEnquiry(payload) {
  const record = await insertEnquiry(payload);
  const notification = await sendNotificationEmail(
    `New SOLVEXTA project enquiry: ${payload.fullName}`,
    `Name: ${payload.fullName}\nBusiness: ${payload.businessName}\nEmail: ${payload.workEmail}\nServices: ${payload.selectedServiceIds.join(', ')}\nProject: ${payload.projectDescription}`,
  );
  return { id: record.id, emailSent: notification.sent };
}
