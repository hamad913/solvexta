import "server-only";
import { env } from "@/lib/env";
export const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));
export function layout(title: string, inner: string, cta?: { label: string; url: string }) {
  return `<div style="background:#F7F6F2;padding:32px 16px;font-family:Inter,Arial,sans-serif;color:#172A45">
  <div style="max-width:560px;margin:auto;background:#fff;border:1px solid #E6E8EB;border-radius:12px;padding:32px">
    <div style="font-family:Poppins,Arial,sans-serif;font-weight:800;letter-spacing:.12em;color:#172A45">SOLVE<span style="color:#315BFF">X</span>TA</div>
    <h1 style="font-size:22px;margin:20px 0 12px">${esc(title)}</h1>
    <div style="font-size:15px;line-height:1.6;color:#242B35">${inner}</div>
    ${cta ? `<p style="margin:24px 0 0"><a href="${esc(cta.url)}" style="background:#4169A9;color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;display:inline-block">${esc(cta.label)}</a></p>` : ""}
  </div><p style="text-align:center;font-size:12px;color:#929BA8;margin-top:16px">Solutions that extend possibilities.</p></div>`;
}
/** Never throws: a failed email must not fail the request that triggered it. */
export async function sendEmail(to: string | string[], subject: string, html: string) {
  const e = env();
  if (!e.RESEND_API_KEY) { console.log(`[email:dry-run] to=${[to].flat().join(",")} subject="${subject}"`); return false; }
  try {
    const r = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${e.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: e.EMAIL_FROM, to: [to].flat(), subject, html }),
    });
    if (!r.ok) console.error("[email] resend", r.status, await r.text());
    return r.ok;
  } catch (err) { console.error("[email]", err); return false; }
}
export const notifyAdmin = (subject: string, html: string) => { const a = env().ADMIN_NOTIFY_EMAIL; return a ? sendEmail(a, subject, layout(subject, html)) : Promise.resolve(false); };
