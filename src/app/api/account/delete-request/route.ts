import { route, ok, clientIp } from "@/lib/http";
import { limit } from "@/lib/security/rate-limit";
import { requireUser } from "@/lib/security/auth";
import { audit } from "@/lib/security/audit";
import { esc, notifyAdmin } from "@/lib/email/send";
/** Records a deletion request for staff to action (financial records may need to be retained by law). */
export const POST = route(async (req) => {
  limit(req, "delete-req", 3, 60 * 60_000);
  const user = await requireUser();
  await audit(user.id, "account.deletion_requested", "user", user.id, null, clientIp(req));
  await notifyAdmin("Account deletion request", `<p>${esc(user.email)} asked to delete their data.</p>`);
  return ok({ ok: true });
});
