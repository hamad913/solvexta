import { route, body, ok, ApiError, clientIp } from "@/lib/http";
import { requireAdmin } from "@/lib/security/auth";
import { audit } from "@/lib/security/audit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminQuotationSchema } from "@/lib/validation/schemas";
import { toMinor, formatMoney } from "@/lib/pricing/money";
import { env } from "@/lib/env";
import { esc, layout, sendEmail } from "@/lib/email/send";
/** Create a custom quotation and email it. The customer pays via /pay/quotation/{id}, which calls /api/checkout with quotationId. */
export const POST = route(async (req) => {
  const { user } = await requireAdmin(); const i = await body(req, adminQuotationSchema); const db = supabaseAdmin();
  const { data: r } = await db.from("project_requests").select("id,reference,customers(email,full_name), services(name)").eq("id", i.requestId).maybeSingle();
  if (!r) throw new ApiError(404, "Request not found");
  await db.from("quotations").update({ status: "expired" }).eq("request_id", r.id).eq("status", "sent"); // one live quote per request
  const { data: q, error } = await db.from("quotations").insert({ request_id: r.id, amount_minor: toMinor(i.amount), currency: i.currency, details: i.details ?? null,
    expires_at: i.expiresAt ?? null, status: "sent", sent_at: new Date().toISOString(), created_by: user.id }).select("id").single();
  if (error || !q) throw new ApiError(500, "Could not create quotation");
  await db.from("project_requests").update({ status: "quotation_sent" }).eq("id", r.id);
  const cust = (r as any).customers;
  await sendEmail(cust.email, `Your Solvexta quotation (${r.reference})`, layout("Your quotation is ready",
    `<p>Hi ${esc(cust.full_name ?? "there")}, here is your quotation for <b>${esc((r as any).services?.name ?? "your project")}</b>:</p>
     <p style="font-size:22px;font-weight:700">${esc(formatMoney(toMinor(i.amount), i.currency))}</p>${i.details ? `<p>${esc(i.details).replace(/\n/g, "<br>")}</p>` : ""}
     ${i.expiresAt ? `<p>Valid until ${esc(new Date(i.expiresAt).toDateString())}.</p>` : ""}`, { label: "Review & pay", url: `${env().NEXT_PUBLIC_SITE_URL}/pay/quotation/${q.id}` }));
  await audit(user.id, "quotation.send", "quotation", q.id, { amount: i.amount, currency: i.currency }, clientIp(req));
  return ok({ id: q.id }, 201);
});
