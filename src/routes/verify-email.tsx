import { useState, useEffect } from "react";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, confirmEmailVerificationFn, requestEmailVerificationFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";

export const Route = createFileRoute("/verify-email")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  validateSearch: (s: Record<string, any>) => ({ token: typeof s.token === "string" ? s.token : "" }),
  head: () => ({ meta: [{ title: "Verify email · Ledgerline" }] }),
  component: VerifyEmailPage,
});

function VerifyEmailPage() {
  const { chrome } = Route.useLoaderData();
  const { token } = Route.useSearch();
  const { user } = useCurrentUserState();
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!token) return;
    setBusy(true);
    void confirmEmailVerificationFn({ data: { token } })
      .then((r) => setMsg(r.message))
      .catch((e) => setErr(String(e?.message || e)))
      .finally(() => setBusy(false));
  }, [token]);

  async function request() {
    setBusy(true);
    setErr("");
    try {
      const r = await requestEmailVerificationFn({ data: { email } });
      setMsg(r.message);
    } catch (e: any) {
      setErr(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-md px-3 py-12">
        <h1 className="font-serif text-2xl text-claret">Verify your email</h1>
        <p className="mt-2 text-sm text-mute">
          Required for some services that need email or system verification before full access.
        </p>
        {token ? (
          <p className="mt-4 text-sm">{busy ? "Confirming…" : msg || err}</p>
        ) : (
          <div className="mt-6 space-y-3">
            {!user ? (
              <p className="text-sm">
                <Link to="/login" className="text-claret font-semibold">Sign in</Link> first.
              </p>
            ) : (
              <>
                <input className={inputClass} type="email" placeholder="Email (optional if account has one)" value={email} onChange={(e) => setEmail(e.target.value)} />
                <button type="button" className={btnClass} disabled={busy} onClick={() => void request()}>
                  Send verification link
                </button>
              </>
            )}
          </div>
        )}
        {msg ? <p className="mt-3 text-sm text-green-800">{msg}</p> : null}
        {err ? <p className="mt-3 text-sm text-claret">{err}</p> : null}
        <Link to="/onboarding" className="mt-6 inline-block text-sm text-claret underline">Back to onboarding</Link>
      </div>
    </SiteFrame>
  );
}
