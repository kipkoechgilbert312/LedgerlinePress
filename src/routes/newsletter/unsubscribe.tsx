import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { unsubscribeByTokenFn } from "@/lib/news/newsletter-email-admin";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/newsletter/unsubscribe")({
  validateSearch: (s: Record<string, unknown>) => ({ token: String(s.token || "") }),
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "Unsubscribe · Ledgerline" }, { name: "robots", content: "noindex" }] }),
  component: UnsubscribePage,
});

function UnsubscribePage() {
  const { chrome } = Route.useLoaderData();
  const { token } = Route.useSearch();
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function confirm() {
    setBusy(true);
    try {
      const r = await unsubscribeByTokenFn({ data: { token } });
      setMsg(r.ok ? "You have been unsubscribed from the Ledgerline newsletter." : "This link is no longer valid.");
    } catch {
      setMsg("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-lg px-4 py-12">
        <h1 className="font-serif text-3xl">Unsubscribe</h1>
        <p className="mt-3 text-sm text-mute">Stop receiving the Ledgerline newsletter at this address.</p>
        {msg ? (
          <p role="status" className="mt-6 text-sm">{msg}</p>
        ) : (
          <button type="button" className={btnClass + " mt-6"} disabled={busy || !token} onClick={() => void confirm()}>
            {busy ? "Working…" : "Confirm unsubscribe"}
          </button>
        )}
      </div>
    </SiteFrame>
  );
}
