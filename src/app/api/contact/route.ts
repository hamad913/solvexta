import { route, body, ok, clientIp } from "@/lib/http";
import { limit } from "@/lib/security/rate-limit";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { contactFormSchema } from "@/lib/validation/schemas";
import { esc, layout, notifyAdmin, sendEmail } from "@/lib/email/send";
export const POST = route(async (req) => {
  limit(req, "contact", 5, 10 * 60_000);
  const i = await body(req, contactFormSchema);
  if (i.website) return ok();
  await verifyTurnstile(i.turnstileToken, clientIp(req));
  const confirmationSent = await sendEmail(i.email, "We received your message", layout("Thanks for contacting Solvexta",
    `<p>Hi ${esc(i.fullName)}, we've received your message and our team will get back to you shortly.</p>`));
  await notifyAdmin(`Contact form: ${i.fullName}`, `<p><b>${esc(i.fullName)}</b> &lt;${esc(i.email)}&gt; ${esc(i.phone)}</p><p>${esc(i.message).replace(/\n/g, "<br>")}</p>`);
  return ok({ ok: true, confirmationSent });
});
