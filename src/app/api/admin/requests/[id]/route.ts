import { route, body, ok, ApiError, clientIp } from "@/lib/http";
import { requireAdmin } from "@/lib/security/auth";
import { audit } from "@/lib/security/audit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { adminRequestUpdateSchema } from "@/lib/validation/schemas";
export const PATCH = route(async (req, ctx: { params: Promise<{ id: string }> }) => {
  const { user } = await requireAdmin(); const { id } = await ctx.params; const i = await body(req, adminRequestUpdateSchema);
  const patch: Record<string, unknown> = {};
  if (i.status) patch.status = i.status; if (i.internalNotes !== undefined) patch.internal_notes = i.internalNotes; if (i.assignedTo !== undefined) patch.assigned_to = i.assignedTo;
  const { data, error } = await supabaseAdmin().from("project_requests").update(patch).eq("id", id).select("id").maybeSingle();
  if (error || !data) throw new ApiError(404, "Request not found");
  await audit(user.id, "request.update", "project_request", id, i, clientIp(req));
  return ok();
});
