// Sends notifications only when Resend is configured.
import { Resend } from 'resend';
import { env } from '../config/env.js';

export async function sendNotificationEmail(subject, text, replyTo) {
  if (!env.resendApiKey || !env.resendFromEmail || !env.resendToEmail) {
    return { sent: false, reason: 'not_configured' };
  }
  const resend = new Resend(env.resendApiKey);
  const { data, error } = await resend.emails.send({
    from: env.resendFromEmail,
    to: env.resendToEmail,
    subject,
    text,
    ...(replyTo ? { replyTo } : {}),
  });
  if (error) {
    const notificationError = new Error('The email provider rejected the notification.');
    notificationError.code = 'EMAIL_DELIVERY_FAILED';
    notificationError.cause = error;
    throw notificationError;
  }
  return { sent: true, messageId: data?.id };
}
