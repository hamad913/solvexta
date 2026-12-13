import { sendNotificationEmail } from '../integrations/email-provider.js';

export async function deliverNotificationEmail(type, notification) {
  try {
    return await sendNotificationEmail(
      notification.subject,
      notification.text,
      notification.replyTo,
    );
  } catch (error) {
    console.error('[email notification failed]', {
      type,
      code: error.code || 'EMAIL_DELIVERY_FAILED',
      message: error.message,
    });
    return { sent: false, reason: 'provider_error' };
  }
}
