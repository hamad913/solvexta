import { randomUUID } from "crypto";
import { route, body, ok, ApiError, clientIp } from "@/lib/http";
import { limit } from "@/lib/security/rate-limit";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { requireAdmin } from "@/lib/security/auth";
import { checkUpload, safeFileName, MAX_DELIVERABLE_BYTES } from "@/lib/security/upload-rules";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { uploadRequestSchema } from "@/lib/validation/schemas";
/**
 * Step 1 of an upload: validate type/size server-side, then hand back a one-time signed upload URL.
 * The browser uploads straight to private storage. Nothing is ever public.
 */
export const POST = route(async (req) => {
  limit(req, "upload", 30, 10 * 60_000);
  const i = await body(req, uploadRequestSchema);
  const db = supabaseAdmin();
  let bucket = "uploads", path: string;
  if (i.kind === "deliverable") {
    await requireAdmin();
    if (!i.orderId) throw new ApiError(422, "orderId required");
    const err = checkUpload(i.fileName, i.mimeType, i.size, MAX_DELIVERABLE_BYTES); if (err) throw new ApiError(422, err);
    bucket = "deliverables"; path = `${i.orderId}/${randomUUID()}-${safeFileName(i.fileName)}`;
  } else {
    await verifyTurnstile(i.turnstileToken, clientIp(req));
    if (!i.sessionId) throw new ApiError(422, "sessionId required");
    const err = checkUpload(i.fileName, i.mimeType, i.size); if (err) throw new ApiError(422, err);
    path = `pending/${i.sessionId}/${randomUUID()}-${safeFileName(i.fileName)}`;
  }
  const { data, error } = await db.storage.from(bucket).createSignedUploadUrl(path);
  if (error || !data) throw new ApiError(500, "Could not prepare upload");
  return ok({ bucket, path, token: data.token, signedUrl: data.signedUrl });
});
