import type { Metadata } from "next";
import { AdminSignInForm } from "@/components/admin/AdminSignInForm";

export const metadata: Metadata = { title: "Admin sign in" };

export default async function AdminSignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  return (
    <div className="wrap max-w-lg py-16">
      <p className="eyebrow">Private access</p>
      <h1 className="mt-3 text-3xl font-bold">Admin sign in</h1>
      <p className="mt-3 text-slate">Sign in with the authorized administrator account. Customer quote requests do not require an account.</p>
      <div className="mt-8">
        <AdminSignInForm accessDenied={params.error === "unauthorized"} />
      </div>
    </div>
  );
}
