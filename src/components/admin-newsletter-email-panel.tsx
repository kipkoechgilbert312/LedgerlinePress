import { useEffect, useState } from "react";
import {
  adminNewsletterEmailStateFn,
  adminSetNewsletterProviderFn,
  adminSendIssueEmailFn,
  adminProcessEmailQueueFn,
} from "@/lib/news/newsletter-email-admin";

/** Admin controls for newsletter email: provider, send an issue to an audience, queue status. */
export function NewsletterEmailPanel() {
  const [state, setState] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const load = () =>
    adminNewsletterEmailStateFn()
      .then(setState)
      .catch((e: any) => setMsg(e.message));

  useEffect(() => {
    void load();
  }, []);

  const run = async (fn: () => Promise<any>, done: (r: any) => string) => {
    setBusy(true);
    setMsg("");
    try {
      const r = await fn();
      setMsg(done(r));
      await load();
    } catch (e: any) {
      setMsg(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!state) return <section className="border border-line bg-card p-4 text-sm">Loading newsletter email…</section>;

  return (
    <section className="space-y-3 border border-line bg-card p-4 text-sm">
      <h3 className="font-serif text-xl">Newsletter email</h3>
      <p className="text-mute">
        Emails go to active subscribers, minus everyone who unsubscribed. Premium issues go to paid subscribers. Failed sends retry automatically.
        Required server settings: SITE_URL, and the key for your chosen provider (RESEND_API_KEY or POSTMARK_SERVER_TOKEN). For cron, set NEWSLETTER_CRON_SECRET and call
        POST /api/newsletter/process every few minutes.
      </p>

      <label className="flex items-center gap-2">
        Provider
        <select
          className="border border-line bg-paper px-2 py-1"
          value={state.provider}
          disabled={busy}
          onChange={(e) => run(() => adminSetNewsletterProviderFn({ data: { provider: e.target.value } }), () => "Provider saved.")}
        >
          {state.providers.map((p: string) => (
            <option key={p} value={p}>{p === "smtp" ? "SMTP (site settings)" : p}</option>
          ))}
        </select>
      </label>

      <div>
        <h4 className="font-semibold">Issues</h4>
        {!state.issues.length ? <p className="text-mute">No issues yet.</p> : null}
        {state.issues.map((i: any) => (
          <div key={i.id} className="flex flex-wrap items-center gap-3 border-t border-line pt-2">
            <span className="min-w-0 flex-1">
              <strong>{i.title}</strong> {i.is_premium ? <span className="text-mute">· premium</span> : null}
              {i.email_sent_at ? <span className="text-mute"> · emailed</span> : null}
            </span>
            <button type="button" disabled={busy} className="underline" onClick={() => run(() => adminSendIssueEmailFn({ data: { issueId: i.id, audience: "all" } }), (r) => `Queued ${r.queued} emails to all subscribers. Sent ${r.sent}, failed ${r.failed} so far.`)}>
              Email all subscribers
            </button>
            <button type="button" disabled={busy} className="underline" onClick={() => run(() => adminSendIssueEmailFn({ data: { issueId: i.id, audience: "premium" } }), (r) => `Queued ${r.queued} emails to premium subscribers. Sent ${r.sent}, failed ${r.failed} so far.`)}>
              Email premium subscribers
            </button>
          </div>
        ))}
      </div>

      <div className="border-t border-line pt-3">
        <h4 className="font-semibold">Queue</h4>
        <p className="text-mute">{state.pending} emails waiting or retrying.</p>
        <button type="button" disabled={busy} className="underline" onClick={() => run(() => adminProcessEmailQueueFn(), (r) => `Sent ${r.sent}, failed ${r.failed}.`)}>
          Send the queue now
        </button>
        {state.jobs.map((j: any) => (
          <p key={j.id} className="mt-2 text-mute">
            {j.issue_title || "Issue"} · {j.audience} · {j.status} · sent {j.sent} of {j.total}{j.failed ? `, failed ${j.failed}` : ""}
          </p>
        ))}
      </div>

      {msg ? <p className="text-claret">{msg}</p> : null}
    </section>
  );
}
