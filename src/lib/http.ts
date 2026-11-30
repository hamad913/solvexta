import { NextResponse, type NextRequest } from "next/server";
import { ZodError, type ZodType } from "zod";
export class ApiError extends Error { constructor(public status: number, message: string, public details?: unknown) { super(message); } }
export const ok = (data: unknown = { ok: true }, status = 200) => NextResponse.json(data, { status });
type Handler<C> = (req: NextRequest, ctx: C) => Promise<Response>;
/** Wraps a handler: consistent JSON errors, no stack traces leaked. */
export function route<C = unknown>(h: Handler<C>): Handler<C> {
  return async (req, ctx) => {
    try { return await h(req, ctx); }
    catch (e) {
      if (e instanceof ApiError) return NextResponse.json({ error: e.message, details: e.details }, { status: e.status });
      if (e instanceof ZodError) return NextResponse.json({ error: "Validation failed", details: e.flatten() }, { status: 422 });
      console.error("[api]", e);
      return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
    }
  };
}
export async function body<T>(req: NextRequest, schema: ZodType<T, any, any>): Promise<T> {
  let raw: unknown;
  try { raw = await req.json(); } catch { throw new ApiError(400, "Invalid JSON body"); }
  return schema.parse(raw);
}
export const clientIp = (req: NextRequest) =>
  req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
