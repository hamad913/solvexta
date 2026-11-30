import { NextResponse } from "next/server";
import { route, body, ok, ApiError, clientIp } from "@/lib/http";
import { limit } from "@/lib/security/rate-limit";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { getUser } from "@/lib/security/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { upsertCustomer } from "@/lib/orders/customers";
import { objectExists } from "@/lib/orders/storage";
import { quoteSchema } from "@/lib/validation/schemas";
import { env } from "@/lib/env";
import { esc, layout, notifyAdmin, sendEmail } from "@/lib/email/send";
/** Guest-friendly quote / project request. */
export const POST = route(async (req) => {
  limit(req, "quote", 5, 10 * 60_000);
  const i = await body(req, quoteSchema);
  if (i.website) return ok({ ok: true }); // honeypot tripped: pretend success, store nothing
  await verifyTurnstile(i.turnstileToken, clientIp(req));
  const db = supabaseAdmin(); const user = await getUser();

  const { data: service } = await db.from("services").select("id,name").eq("slug", i.serviceSlug).eq("is_active", true).maybeSingle();
  if (!service) throw new ApiError(404, "Service not found");
  let packageName: string | null = null;
  if (i.packageId) {
    const { data: pkg } = await db.from("service_packages").select("name").eq("id", i.packageId).eq("service_id", service.id).eq("is_active", true).maybeSingle();
    if (!pkg) throw new ApiError(422, "Package does not belong to this service"); packageName = pkg.name;
  }
  const customer = await upsertCustomer(db, { userId: user?.id, email: i.contact.email, fullName: i.contact.fullName, phone: i.contact.phone, country: i.countryCode });
  const { data: reqRow, error } = await db.from("project_requests").insert({
    customer_id: customer.id, service_id: service.id, package_id: i.packageId ?? null, is_custom: i.isCustom,
    requirements: i.requirements, description: i.description ?? null, expected_delivery: i.expectedDelivery ?? null,
  }).select("id,reference").single();
  if (error || !reqRow) throw new ApiError(500, "Could not save your request");

  const prefix = i.uploadSessionId ? `pending/${i.uploadSessionId}/` : null;
  for (const f of i.files) {
    if (!prefix || !f.path.startsWith(prefix) || f.path.includes("..") || !(await objectExists("uploads", f.path))) continue;
    await db.from("project_files").insert({ request_id: reqRow.id, kind: "customer_upload", storage_path: f.path, file_name: f.fileName, mime_type: f.mimeType, size_bytes: f.size, uploaded_by: user?.id ?? null });
  }
  const site = env().NEXT_PUBLIC_SITE_URL;
  const confirmationSent = await sendEmail(customer.email, `We received your request (${reqRow.reference})`, layout("Thanks, we've got your request",
    `<p>Hi ${esc(i.contact.fullName)}, your request for <b>${esc(service.name)}${packageName ? ` (${esc(packageName)})` : ""}</b> is in. Reference: <b>${esc(reqRow.reference)}</b>.</p><p>We'll review it and get back to you shortly.</p>`));
  await notifyAdmin(`New inquiry ${reqRow.reference}`, `<p><b>${esc(i.contact.fullName)}</b> (${esc(customer.email)}) requested ${esc(service.name)}${packageName ? ` / ${esc(packageName)}` : " (custom)"}.</p><p><a href="${esc(site)}/admin/requests">Open in admin</a></p>`);
  return NextResponse.json({ ok: true, reference: reqRow.reference, requestId: reqRow.id, confirmationSent }, { status: 201 });
});
