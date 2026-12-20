import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { RequireAuth } from "@/lib/auth/gates";
import { SiteFrame } from "@/components/site-frame";
import { signOutAllSessionsFn } from "@/lib/auth/session-admin-function";

export const Route = createFileRoute("/desk/sessions")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: SessionsDeskPage,
});

function SessionsDeskPage() {
  const { chrome, today } = Route.useLoaderData();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function signOutAll() {
    if (!window.confirm("Sign out every other member now? They will need to sign in again. You stay signed in.")) return;
    setBusy(true); setErr(""); setMsg("");
    try {
      const r: any = await signOutAllSessionsFn();
      setMsg(`Signed out ${r.signedOut} session${r.signedOut === 1 ? "" : "s"}.`);
    } catch (e: any) {
      setErr(e?.message || "Could not sign out sessions.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <RequireAuth redirectTo="/login/admin" loadingLabel="Opening sessions…">
      <SiteFrame chrome={chrome} today={today}>
        <div className="mx-auto max-w-3xl space-y-6 px-4 py-8">
          <h1 className="font-serif text-3xl font-semibold text-slate-900">Sessions</h1>
          <p className="text-sm text-slate-600">
            Use this after a security concern or a stuck dashboard. It signs out every other member's open sessions.
            Members can sign in again straight away.
          </p>
          <button type="button" disabled={busy} onClick={signOutAll} className="rounded-full bg-red-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">
            {busy ? "Signing out…" : "Sign out all other members"}
          </button>
          {msg ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
          {err ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}
        </div>
      </SiteFrame>
    </RequireAuth>
  );
}
