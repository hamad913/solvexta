import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ApiError } from "@/lib/http";
import { requireAdmin } from "@/lib/security/auth";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { AdminSignOutButton } from "@/components/admin/AdminSignOutButton";

export const metadata: Metadata = { title: "Admin requests" };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect("/admin/sign-in");
    if (error instanceof ApiError && error.status === 403) redirect("/admin/sign-in?error=unauthorized");
    throw error;
  }

  const { data: requests, error } = await supabaseAdmin()
    .from("project_requests")
    .select("id,reference,status,is_custom,requirements,description,expected_delivery,created_at,customers(full_name,email,phone),services(name),service_packages(name)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;

  return (
    <div className="wrap py-12">
      <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow">Private workspace</p>
          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">Project requests</h1>
          <p className="mt-2 text-slate">Showing the latest {requests.length} requests.</p>
        </div>
        <AdminSignOutButton />
      </header>

      <section className="mt-8 space-y-4" aria-label="Client requests">
        {requests.length === 0 ? (
          <div className="card p-8 text-center text-slate">No requests have been received yet.</div>
        ) : requests.map((request) => {
          const customer = request.customers[0];
          const service = request.services[0];
          const pkg = request.service_packages[0];
          const status = String(request.status).replaceAll("_", " ");

          return (
            <article key={request.id} className="card p-5 sm:p-6">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <p className="eyebrow">{request.reference} · {new Date(request.created_at).toLocaleString()}</p>
                  <h2 className="mt-2 text-xl font-semibold">{service?.name ?? "Service request"}</h2>
                  <p className="mt-1 text-sm text-slate">
                    {customer?.full_name ?? "Client"}
                    {" · "}
                    <a className="break-all text-cobalt hover:underline" href={`mailto:${customer?.email ?? ""}`}>{customer?.email ?? "No email"}</a>
                  </p>
                  {customer?.phone && <p className="mt-1 text-sm text-slate">{customer.phone}</p>}
                </div>
                <span className="w-fit rounded-full bg-softblue px-3 py-1 text-xs font-semibold capitalize text-cobalt">{status}</span>
              </div>

              <details className="mt-5 border-t border-line pt-4">
                <summary className="cursor-pointer text-sm font-semibold text-navy">Request details</summary>
                <div className="mt-4 space-y-3 text-sm">
                  <p><span className="font-medium">Package:</span> {pkg?.name ?? (request.is_custom ? "Custom project" : "Not specified")}</p>
                  {request.expected_delivery && <p><span className="font-medium">Expected delivery:</span> {request.expected_delivery}</p>}
                  {request.description && <p className="whitespace-pre-wrap"><span className="font-medium">Description:</span>{"\n"}{request.description}</p>}
                  {request.requirements && Object.keys(request.requirements).length > 0 && (
                    <div>
                      <p className="font-medium">Requirements</p>
                      <pre className="mt-2 overflow-x-auto rounded-lg bg-stone p-3 text-xs leading-relaxed">{JSON.stringify(request.requirements, null, 2)}</pre>
                    </div>
                  )}
                </div>
              </details>
            </article>
          );
        })}
      </section>
    </div>
  );
}
