"use client";
import { useState } from "react";
import { Check, Loader2, Paperclip, X } from "lucide-react";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { SERVICES } from "@/lib/site";
import { cn } from "@/lib/utils";
type Svc = { slug: string; name: string; packages: { id: string; name: string; price: string }[] };
type Up = { file: File; status: "idle" | "uploading" | "done" | "error"; path?: string; bucket?: string; error?: string };
const STEPS = ["Service", "Package", "Details", "Files", "Contact", "Review"];

export function QuoteForm({ services, initialService, initialPackage, initialCustom }: { services: Svc[]; initialService?: string; initialPackage?: string; initialCustom?: boolean }) {
  const valid = services.find((s) => s.slug === initialService)?.slug;
  const [step, setStep] = useState(valid ? (initialPackage || initialCustom ? 2 : 1) : 0);
  const [service, setService] = useState(valid ?? ""); const [pkg, setPkg] = useState(initialPackage ?? ""); const [custom, setCustom] = useState(!!initialCustom);
  const [fields, setFields] = useState<Record<string, string>>({}); const [description, setDescription] = useState(""); const [expected, setExpected] = useState("");
  const [files, setFiles] = useState<Up[]>([]); const [contact, setContact] = useState({ fullName: "", email: "", phone: "" }); const [honey, setHoney] = useState("");
  const [sessionId] = useState(() => crypto.randomUUID()); const [busy, setBusy] = useState(false); const [error, setError] = useState(""); const [done, setDone] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);
  const svc = services.find((s) => s.slug === service); const meta = SERVICES.find((s) => s.slug === service);

  const problem = (): string => {
    if (step === 0 && !service) return "Please choose a service";
    if (step === 1 && !custom && !pkg) return "Choose a package or select a custom project";
    if (step === 2 && description.trim().length < 10) return "Please describe your requirements (a couple of sentences)";
    if (step === 4 && (contact.fullName.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(contact.email))) return "Enter your name and a valid email";
    return "";
  };
  const next = async () => {
    const p = problem(); if (p) return setError(p); setError("");
    if (step === 3) { const ok = await uploadAll(); if (!ok) return; }
    setStep((s) => s + 1);
  };
  async function uploadAll() {
    setBusy(true); const sb = supabaseBrowser(); let allOk = true; const out = [...files];
    for (let i = 0; i < out.length; i++) {
      if (out[i].status === "done") continue; out[i] = { ...out[i], status: "uploading" }; setFiles([...out]);
      try {
        const f = out[i].file;
        const r = await fetch("/api/upload", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "customer_upload", fileName: f.name, mimeType: f.type, size: f.size, sessionId }) });
        const j = await r.json(); if (!r.ok) throw new Error(j.error ?? "Upload failed");
        const { error: e } = await sb.storage.from(j.bucket).uploadToSignedUrl(j.path, j.token, f); if (e) throw e;
        out[i] = { ...out[i], status: "done", path: j.path };
      } catch (e) { out[i] = { ...out[i], status: "error", error: (e as Error).message }; allOk = false; }
      setFiles([...out]);
    }
    setBusy(false); if (!allOk) setError("Some files could not be uploaded. Remove them or try again."); return allOk;
  }
  async function submit() {
    setBusy(true); setError("");
    const r = await fetch("/api/quote", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      serviceSlug: service, packageId: custom ? undefined : pkg, isCustom: custom, requirements: fields, description, expectedDelivery: expected || undefined,
      contact: { ...contact, phone: contact.phone || undefined }, uploadSessionId: sessionId, website: honey,
      files: files.filter((f) => f.path).map((f) => ({ path: f.path, fileName: f.file.name, mimeType: f.file.type, size: f.file.size })) }) });
    const j = await r.json().catch(() => ({})); setBusy(false);
    if (r.ok) {
      setConfirmationSent(j.confirmationSent === true);
      setDone(j.reference ?? "received");
    } else setError(j.error ?? "Something went wrong. Please check your details.");
  }

  if (done) return <div className="card p-10 text-center" role="status"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-softblue text-cobalt"><Check /></span>
    <h2 className="mt-5 text-2xl font-semibold">Thanks, we&apos;ve got your request</h2><p className="mt-2 text-slate">Your reference is <b className="text-navy">{done}</b>. {confirmationSent ? <>A confirmation has been sent to {contact.email}.</> : <>We couldn&apos;t send a confirmation email just now. Please save your reference; our team will follow up.</>}</p></div>;

  return (
    <div>
      <ol className="mb-8 flex gap-1.5" aria-label="Progress">{STEPS.map((s, i) => <li key={s} className="flex-1"><div className={cn("h-1 rounded-full transition-colors", i <= step ? "bg-cobalt" : "bg-line")} /><span className={cn("mt-2 hidden text-[11px] font-medium sm:block", i === step ? "text-navy" : "text-muted")}>{s}</span></li>)}</ol>
      <div className="card space-y-5 p-6 md:p-8">
        {step === 0 && <fieldset><legend className="font-heading text-xl font-semibold text-navy">Which service do you need?</legend><div className="mt-5 grid gap-3 sm:grid-cols-2">
          {services.map((s) => { const m = SERVICES.find((x) => x.slug === s.slug)!; return <button type="button" key={s.slug} onClick={() => { setService(s.slug); setPkg(""); }} aria-pressed={service === s.slug}
            className={cn("flex items-center gap-3 rounded-lg border p-4 text-left transition", service === s.slug ? "border-cobalt bg-softblue" : "border-line hover:border-cobalt/50")}><m.icon className="h-5 w-5 text-cobalt" /><span className="font-semibold">{s.name}</span></button>; })}</div></fieldset>}
        {step === 1 && svc && <fieldset><legend className="font-heading text-xl font-semibold text-navy">Choose a package</legend><div className="mt-5 space-y-3">
          {svc.packages.map((p) => <button type="button" key={p.id} aria-pressed={!custom && pkg === p.id} onClick={() => { setPkg(p.id); setCustom(false); }}
            className={cn("flex w-full items-center justify-between rounded-lg border p-4 text-left transition", !custom && pkg === p.id ? "border-cobalt bg-softblue" : "border-line hover:border-cobalt/50")}><span className="font-semibold">{p.name}</span><span className="text-sm text-slate">{p.price}</span></button>)}
          <button type="button" aria-pressed={custom} onClick={() => { setCustom(true); setPkg(""); }} className={cn("w-full rounded-lg border p-4 text-left transition", custom ? "border-cobalt bg-softblue" : "border-line hover:border-cobalt/50")}>
            <span className="font-semibold">Custom project</span><span className="mt-1 block text-sm text-slate">Not sure which package suits your needs? Tell us about your project and get a personalized quotation.</span></button></div></fieldset>}
        {step === 2 && <div className="space-y-4"><h2 className="font-heading text-xl font-semibold text-navy">Describe your requirements</h2>
          {meta?.fields.map((f) => <label key={f.key} className="block text-sm font-medium">{f.label}<input className="input mt-1.5" placeholder={f.placeholder} value={fields[f.key] ?? ""} onChange={(e) => setFields({ ...fields, [f.key]: e.target.value })} /></label>)}
          <label className="block text-sm font-medium">Project details<textarea rows={5} className="input mt-1.5" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What do you need, who is it for, and anything we should know?" /></label>
          <label className="block text-sm font-medium">Expected delivery date (optional)<input type="date" className="input mt-1.5" value={expected} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setExpected(e.target.value)} /></label></div>}
        {step === 3 && <div><h2 className="font-heading text-xl font-semibold text-navy">Upload files (optional)</h2><p className="mt-1 text-sm text-slate">PDF, Word, images, MP4/MOV, ZIP or TXT. Up to 10 files, 25 MB each. Files are private.</p>
          <label className="mt-5 flex cursor-pointer flex-col items-center rounded-lg border border-dashed border-cobalt/50 bg-softblue/40 px-4 py-8 text-sm text-slate hover:bg-softblue"><Paperclip className="mb-2 h-5 w-5 text-cobalt" />Click to choose files
            <input type="file" multiple className="sr-only" onChange={(e) => { const add = Array.from(e.target.files ?? []).map((file) => ({ file, status: "idle" as const })); setFiles((p) => [...p, ...add].slice(0, 10)); e.target.value = ""; }} /></label>
          <ul className="mt-4 space-y-2 text-sm">{files.map((f, i) => <li key={i} className="flex items-center justify-between rounded-lg border border-line px-3 py-2"><span className="truncate">{f.file.name}</span>
            <span className="ml-3 flex shrink-0 items-center gap-2 text-xs">{f.status === "uploading" && <Loader2 className="h-4 w-4 animate-spin text-cobalt" />}{f.status === "done" && <Check className="h-4 w-4 text-cobalt" />}{f.status === "error" && <span className="text-red-600">{f.error}</span>}
              <button type="button" aria-label={`Remove ${f.file.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}><X className="h-4 w-4 text-muted hover:text-navy" /></button></span></li>)}</ul></div>}
        {step === 4 && <div className="space-y-4"><h2 className="font-heading text-xl font-semibold text-navy">How can we reach you?</h2>
          <label className="block text-sm font-medium">Full name<input className="input mt-1.5" value={contact.fullName} onChange={(e) => setContact({ ...contact, fullName: e.target.value })} autoComplete="name" /></label>
          <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Email<input type="email" className="input mt-1.5" value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} autoComplete="email" /></label>
            <label className="block text-sm font-medium">Phone / WhatsApp (optional)<input className="input mt-1.5" value={contact.phone} onChange={(e) => setContact({ ...contact, phone: e.target.value })} autoComplete="tel" /></label></div>
          <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={honey} onChange={(e) => setHoney(e.target.value)} name="website" /></div>}
        {step === 5 && <div><h2 className="font-heading text-xl font-semibold text-navy">Review and submit</h2><dl className="mt-5 divide-y divide-line text-sm">
          {[["Service", svc?.name], ["Package", custom ? "Custom project" : svc?.packages.find((p) => p.id === pkg)?.name], ["Details", description], ["Files", `${files.filter((f) => f.path).length} uploaded`], ["Contact", `${contact.fullName} · ${contact.email}`]].map(([k, v]) => <div key={k} className="grid grid-cols-[6rem_1fr] gap-3 py-3"><dt className="text-slate">{k}</dt><dd className="whitespace-pre-wrap">{v}</dd></div>)}</dl></div>}
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-between pt-2"><button type="button" disabled={step === 0 || busy} onClick={() => { setError(""); setStep((s) => s - 1); }} className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate hover:text-navy disabled:invisible">Back</button>
          {step < 5 ? <button type="button" disabled={busy} onClick={next} className="rounded-lg bg-cobalt px-6 py-3 text-sm font-medium text-white hover:bg-cobalt-dark disabled:opacity-60">{busy ? "Uploading…" : "Continue"}</button>
            : <button type="button" disabled={busy} onClick={submit} className="rounded-lg bg-cobalt px-6 py-3 text-sm font-medium text-white hover:bg-cobalt-dark disabled:opacity-60">{busy ? "Submitting…" : "Submit request"}</button>}</div>
      </div>
    </div>);
}
