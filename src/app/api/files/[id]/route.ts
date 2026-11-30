import { NextResponse } from "next/server";
import { route, ApiError } from "@/lib/http";
import { requireUser, customerForUser } from "@/lib/security/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
/** Authorised download: redirects to a 60-second signed URL. */
export const GET = route(async (_req, ctx: { params: Promise<{ id: string }> }) => {
  const { id } = await ctx.params; const user = await requireUser(); const db = supabaseAdmin();
  const { data: f } = await db.from("project_files").select("*, project_requests(customer_id), orders(customer_id)").eq("id", id).maybeSingle();
  if (!f) throw new ApiError(404, "Not found");
  const { data: prof } = await db.from("profiles").select("role").eq("id", user.id).single();
  if (!["staff", "admin"].includes(prof?.role)) {
    const c = await customerForUser(user.id);
    const owner = (f as any).orders?.customer_id ?? (f as any).project_requests?.customer_id;
    if (!c || owner !== c.id) throw new ApiError(404, "Not found");
  }
  const bucket = f.kind === "deliverable" ? "deliverables" : "uploads";
  const { data, error } = await db.storage.from(bucket).createSignedUrl(f.storage_path, 60, { download: f.file_name });
  if (error || !data) throw new ApiError(500, "Could not create download link");
  return NextResponse.redirect(data.signedUrl, 302);
});
