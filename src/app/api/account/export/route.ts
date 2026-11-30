import { NextResponse } from "next/server";
import { route } from "@/lib/http";
import { requireUser, customerForUser } from "@/lib/security/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
/** Customer data export (privacy). */
export const GET = route(async () => {
  const user = await requireUser(); const db = supabaseAdmin(); const c = await customerForUser(user.id);
  const q = async (t: string, col: string, v?: string) => v ? (await db.from(t).select("*").eq(col, v)).data ?? [] : [];
  const orders = await q("orders", "customer_id", c?.id);
  const out = { exportedAt: new Date().toISOString(), account: { id: user.id, email: user.email }, customer: c,
    requests: await q("project_requests", "customer_id", c?.id), orders, messages: await q("messages", "customer_id", c?.id),
    payments: (await Promise.all(orders.map((o: any) => q("payments", "order_id", o.id)))).flat().map(({ provider_ref, ...p }: any) => p) };
  return new NextResponse(JSON.stringify(out, null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="solvexta-data.json"' } });
});
