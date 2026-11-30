"use client";

import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export function AdminSignOutButton() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function signOut() {
    setBusy(true);
    setError("");
    try {
      const { error: signOutError } = await supabaseBrowser().auth.signOut();
      if (signOutError) {
        setError("Could not sign out. Please try again.");
        return;
      }
      window.location.assign("/admin/sign-in");
    } catch {
      setError("Could not reach the sign-in service. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="text-right">
      <button
        type="button"
        onClick={signOut}
        disabled={busy}
        className="rounded-lg border border-line bg-white px-4 py-2 text-sm font-medium text-navy transition hover:border-cobalt disabled:opacity-60"
      >
        {busy ? "Signing out…" : "Sign out"}
      </button>
      {error && <p role="alert" className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
