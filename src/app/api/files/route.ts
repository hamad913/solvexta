import { route, body, ok, ApiError } from "@/lib/http";
import { limit } from "@/lib/security/rate-limit";
import { requireUser, customerForUser } from "@/lib/security/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { objectExists } from "@/lib/orders/storage";
import { registerFileSchema } from "@/lib/validation/schemas";
/** Step 2 of an upload: record the file against a request/order the caller is allowed to touch. */
export const POST = route(async (req) => {
  limit(req, "files", 40, 10 * 60_000);
  const user = await requireUser(); const i = await body(req, registerFileSchema); const db = supabaseAdmin();
  const { data: prof } = await db.from("profiles").select("role").eq("id", user.id).single();
  const staff = ["staff", "admin"].includes(prof?.role);
  if (i.path.includes("..")) throw new ApiError(422, "Invalid path");
  if (i.kind === "deliverable" && !staff) throw new ApiError(403, "Forbidden");
  if (!staff) {
    const c = await customerForUser(user.id); if (!c) throw new ApiError(403, "Forbidden");
    const t = i.orderId ? await db.from("orders").select("customer_id").eq("id", i.orderId).maybeSingle()
                        : await db.from("project_requests").select("customer_id").eq("id", i.requestId!).maybeSingle();
    if (t.data?.customer_id !== c.id) throw new ApiError(403, "Forbidden");
    if (!i.path.startsWith("pending/")) throw new ApiError(422, "Invalid path");
  } else if (i.kind === "deliverable" && !i.path.startsWith(`${i.orderId}/`)) throw new ApiError(422, "Invalid path");
  if (!(await objectExists(i.kind === "deliverable" ? "deliverables" : "uploads", i.path))) throw new ApiError(422, "File was not uploaded");
  const { data, error } = await db.from("project_files").insert({ request_id: i.requestId ?? null, order_id: i.orderId ?? null, kind: i.kind,
    storage_path: i.path, file_name: i.fileName, mime_type: i.mimeType, size_bytes: i.size, uploaded_by: user.id }).select("id").single();
  if (error) throw new ApiError(500, "Could not save file");
  return ok({ id: data.id }, 201);
});
