import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { getGateway } from "@/lib/payments";
import { settlePayment } from "@/lib/orders/settle";
export const runtime = "nodejs";
/**
 * Gateway webhook. The payload is treated as a hint: we log it (idempotent on provider+event_id), then ask the gateway
 * directly for the real payment state and amount before touching the order.
 */
export async function POST(req: NextRequest, ctx: { params: Promise<{ provider: string }> }) {
  const { provider } = await ctx.params;
  let gw; try { gw = getGateway(provider); } catch { return new NextResponse(null, { status: 404 }); }
  const raw = await req.text();
  const evt = gw.parseWebhook(raw, req.headers);
  if (!evt) return new NextResponse(null, { status: 400 });
  const db = supabaseAdmin();
  const { error: dup } = await db.from("payment_webhook_events").insert({ provider, event_id: evt.eventId, payload: evt.payload, signature_valid: false });
  if (dup) { // already seen: skip only if it was fully processed, otherwise retry (earlier attempt failed)
    const { data: prev } = await db.from("payment_webhook_events").select("processed_at").eq("provider", provider).eq("event_id", evt.eventId).maybeSingle();
    if (prev?.processed_at) return NextResponse.json({ ok: true, duplicate: true });
  }
  try {
    await settlePayment(provider, evt.providerRef);
    await db.from("payment_webhook_events").update({ signature_valid: true, processed_at: new Date().toISOString() }).eq("provider", provider).eq("event_id", evt.eventId);
  } catch (e) {
    console.error("[webhook]", e);
    await db.from("payment_webhook_events").update({ error: String((e as Error).message).slice(0, 500) }).eq("provider", provider).eq("event_id", evt.eventId);
    return new NextResponse(null, { status: 500 }); // let the gateway retry
  }
  return NextResponse.json({ ok: true });
}
