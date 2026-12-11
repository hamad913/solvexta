// Sends enquiry notifications only when Resend is configured.
import { Resend } from 'resend';
import { env } from '../config/env.js';

export async function sendNotificationEmail(subject, text) {
  if (!env.resendApiKey || !env.resendFromEmail || !env.resendToEmail) {
    return { sent: false };
  }
  const resend = new Resend(env.resendApiKey);
  await resend.emails.send({ from: env.resendFromEmail, to: env.resendToEmail, subject, text });
  return { sent: true };
}
