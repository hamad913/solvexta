import { revalidatePath } from "next/cache";
import { route, body, ok, ApiError, clientIp } from "@/lib/http";
import { requireAdmin } from "@/lib/security/auth";
import { audit } from "@/lib/security/audit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminPackageSchema } from "@/lib/validation/schemas";
import { toMinor } from "@/lib/pricing/money";
/** Edit a package: copy, delivery, revisions, active/recommended flags, per-currency prices, features. Site updates immediately. */
export const PATCH = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const { user } = await requireAdmin(); const { id } = await ctx.params; const i = await body(req, adminPackageSchema); const db = supabaseAdmin();
  const { data: pkg } = await db.from("service_packages").select("id,service_id").eq("id", id).maybeSingle();
  if (!pkg) throw new ApiError(404, "Package not found");
  if (i.isRecommended) await db.from("service_packages").update({ is_recommended: false }).eq("service_id", pkg.service_id).neq("id", id);
  const patch: Record<string, unknown> = {};
  if (i.name !== undefined) patch.name = i.name; if (i.shortDescription !== undefined) patch.short_description = i.shortDescription;
  if (i.deliveryTime !== undefined) patch.delivery_time = i.deliveryTime; if (i.revisionLimit !== undefined) patch.revision_limit = i.revisionLimit;
  if (i.isActive !== undefined) patch.is_active = i.isActive; if (i.isRecommended !== undefined) patch.is_recommended = i.isRecommended;
  if (Object.keys(patch).length) { const { error } = await db.from("service_packages").update(patch).eq("id", id); if (error) throw new ApiError(500, "Update failed"); }
  for (const cur of ["USD", "AED"] as const) {
    const v = i.prices?.[cur]; if (v === undefined) continue;
    if (v === null) await db.from("package_prices").delete().eq("package_id", id).eq("currency", cur);
    else await db.from("package_prices").upsert({ package_id: id, currency: cur, amount_minor: toMinor(v) });
  }
  if (i.features) { await db.from("package_features").delete().eq("package_id", id);
    if (i.features.length) await db.from("package_features").insert(i.features.map((label, n) => ({ package_id: id, label, sort_order: n }))); }
  await audit(user.id, "package.update", "service_package", id, i, clientIp(req));
  revalidatePath("/", "layout");
  return ok();
});
