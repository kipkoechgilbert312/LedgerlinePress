import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { hopeSettingsFn, myHopeDashboardFn, submitHopeVerificationFn } from "@/lib/news/api-functions";
import { HopeFooter, HopeNav } from "@/components/hope-chrome";

export const Route = createFileRoute("/hope/settings")({
  component: HopeSettingsPage,
});

function HopeSettingsPage() {
  const [settings, setSettings] = useState<any>(null);
  const [dash, setDash] = useState<any>(null);
  const [error, setError] = useState("");
  const [fullName, setFullName] = useState("");
  const [idUrl, setIdUrl] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    void hopeSettingsFn().then(setSettings).catch(() => null);
    void myHopeDashboardFn()
      .then(setDash)
      .catch((e) => setError(e instanceof Error ? e.message : "Sign in to manage Hope settings"));
  }, []);

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-2xl px-4 py-8">
        <Link to="/hope" className="text-sm text-claret">
          ← Hope Stories
        </Link>
        <h1 className="mt-2 font-display text-2xl font-semibold">Hope Stories settings</h1>
        <div className="mt-3">
          <HopeNav />
        </div>

        <section className="mt-8 rounded-xl border border-line bg-card p-4">
          <h2 className="font-semibold">Section status</h2>
          {settings ? (
            <ul className="mt-2 space-y-1 text-sm text-mute">
              <li>Posting requires verification: {settings.postingRequiresVerified ? "Yes" : "No"}</li>
              <li>Premium required to post: {settings.premiumRequired ? "Yes" : "No"}</li>
              <li>Dashboard premium: {settings.dashboardPremium ? "Yes" : "No"}</li>
              <li>Help requests: {settings.helpRequestsEnabled ? "Enabled" : "Off"}</li>
              <li>Story earnings: {settings.earningsEnabled ? "Enabled" : "Off"}</li>
              <li>Moderation: {settings.moderationMode}</li>
            </ul>
          ) : (
            <p className="mt-2 text-sm text-mute">Loading…</p>
          )}
        </section>

        {error && !dash ? (
          <p className="mt-6 text-sm text-red-700">
            {error}. <a href="/account" className="text-claret underline">Sign in</a>
          </p>
        ) : null}

        {dash ? (
          <section className="mt-6 rounded-xl border border-line bg-card p-4">
            <h2 className="font-semibold">Your Hope account</h2>
            <p className="mt-1 text-sm">
              Verification: <strong>{dash.verified ? "Verified ✓" : dash.verificationStatus || "none"}</strong>
              {dash.earningsAllowed ? " · Earnings allowed by LedgerlinePress" : " · Earnings not enabled for you yet"}
            </p>
            {dash.banned ? (
              <p className="mt-2 text-sm text-red-700">This account is banned from Hope Stories.</p>
            ) : null}
            {!dash.verified ? (
              <form
                className="mt-4 space-y-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void submitHopeVerificationFn({
                    data: { fullName, idDocumentUrl: idUrl, proofNote: note },
                  })
                    .then((r) => setMsg(r.message))
                    .catch((err) => setError(err instanceof Error ? err.message : "Failed"));
                }}
              >
                <p className="text-sm text-mute">Submit verification to unlock posting (if required).</p>
                <input
                  className="w-full rounded border border-line px-3 py-2 text-sm"
                  placeholder="Full legal name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
                <input
                  className="w-full rounded border border-line px-3 py-2 text-sm"
                  placeholder="ID / document image URL"
                  value={idUrl}
                  onChange={(e) => setIdUrl(e.target.value)}
                />
                <textarea
                  className="w-full rounded border border-line px-3 py-2 text-sm"
                  rows={3}
                  placeholder="Notes for moderators"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
                <button type="submit" className="rounded bg-claret px-4 py-2 text-sm font-semibold text-white">
                  Submit verification
                </button>
              </form>
            ) : null}
          </section>
        ) : null}

        <section className="mt-6 rounded-xl border border-line bg-card p-4">
          <h2 className="font-semibold">Policies & help</h2>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {[
              ["About", "/hope/about"],
              ["Terms", "/hope/terms"],
              ["Privacy", "/hope/privacy"],
              ["Guidelines", "/hope/guidelines"],
              ["Safety", "/hope/safety"],
              ["FAQ", "/hope/faq"],
              ["Monetization", "/hope/monetization"],
              ["Cookies", "/hope/cookies"],
              ["Contact", "/hope/contact"],
            ].map(([label, href]) => (
              <li key={href}>
                <a href={href} className="text-claret hover:underline">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        {msg ? <p className="mt-4 text-sm text-emerald-800">{msg}</p> : null}
      </div>
      <HopeFooter />
    </main>
  );
}
