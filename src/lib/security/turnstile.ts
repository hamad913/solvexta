import "server-only";
import { env } from "@/lib/env";
import { ApiError } from "@/lib/http";
/** No-op until TURNSTILE_SECRET_KEY is set. */
export async function verifyTurnstile(token: string | undefined, ip: string) {
  const secret = env().TURNSTILE_SECRET_KEY;
  if (!secret) return;
  if (!token) throw new ApiError(400, "Spam check failed");
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST", body: new URLSearchParams({ secret, response: token, remoteip: ip }),
  });
  if (!(await r.json()).success) throw new ApiError(400, "Spam check failed");
}
