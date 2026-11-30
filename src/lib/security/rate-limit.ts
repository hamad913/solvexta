import type { NextRequest } from "next/server";
import { ApiError, clientIp } from "@/lib/http";
// In-memory sliding window: fine for a single instance. On serverless/multi-instance deployments swap the
// store for Upstash Redis (same function signature) or add Cloudflare rate-limiting rules in front.
const hits = new Map<string, number[]>();
export function limit(req: NextRequest, name: string, max: number, windowMs: number) {
  const key = `${name}:${clientIp(req)}`, now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) throw new ApiError(429, "Too many requests. Please try again shortly.");
  recent.push(now); hits.set(key, recent);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < windowMs)) hits.delete(k);
}
