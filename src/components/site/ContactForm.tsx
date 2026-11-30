"use client";
import { useState } from "react";
export function ContactForm() {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle"); const [err, setErr] = useState("");
  const [recipient, setRecipient] = useState(""); const [confirmationSent, setConfirmationSent] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setState("sending"); const f = new FormData(e.currentTarget);
    const email = String(f.get("email") ?? ""); setRecipient(email); setErr("");
    try {
      const r = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fullName: f.get("fullName"), email, phone: f.get("phone") || undefined, message: f.get("message"), website: f.get("website") }) });
      const j = await r.json().catch(() => ({}));
      if (r.ok) { setConfirmationSent(j.confirmationSent === true); setState("done"); }
      else { setErr(j.error ?? "Please check your details and try again."); setState("error"); }
    } catch {
      setErr("We couldn't submit your message. Please check your connection and try again."); setState("error");
    }
  }
  if (state === "done") return <div className="card p-8"><h2 className="text-xl font-semibold">Message sent</h2><p className="mt-2 text-slate">Thanks. We&apos;ll get back to you shortly.</p>
    <p className="mt-2 text-sm text-slate">{confirmationSent ? `A confirmation email was sent to ${recipient}.` : `We couldn't send a confirmation email to ${recipient}. Please check the address or contact us directly if you need help.`}</p></div>;
  return (<form onSubmit={submit} className="card space-y-4 p-6 md:p-8">
    <label className="block text-sm font-medium">Full name<input name="fullName" required minLength={2} className="input mt-1.5" /></label>
    <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Email<input type="email" name="email" required className="input mt-1.5" /></label><label className="block text-sm font-medium">Phone (optional)<input name="phone" className="input mt-1.5" /></label></div>
    <label className="block text-sm font-medium">How can we help?<textarea name="message" required minLength={5} rows={5} className="input mt-1.5" /></label>
    <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
    {state === "error" && <p role="alert" className="text-sm text-red-600">{err}</p>}
    <button disabled={state === "sending"} className="rounded-lg bg-cobalt px-5 py-3 text-sm font-medium text-white transition hover:bg-cobalt-dark disabled:opacity-60">{state === "sending" ? "Sending…" : "Send message"}</button></form>);
}
