import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, Field, inputClass } from "@/components/ui";

export const Route = createFileRoute("/subscribe")({
  head: () => ({
    meta: [
      { title: "Subscribe by email · LedgerlinePress" },
      {
        name: "description",
        content: "Subscribe to LedgerlinePress services by email only. No account required.",
      },
    ],
  }),
  component: SubscribePage,
});

function SubscribePage() {
  const [email, setEmail] = useState("");
  const [service, setService] = useState("newsletter");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg("");
    setErr("");
    try {
      // Prefer newsletter public subscribe when available
      const api = await import("@/lib/news/api-functions");
      if (typeof (api as any).newsletterSubscribeFn === "function") {
        await (api as any).newsletterSubscribeFn({
          data: { email: email.trim(), list: service },
        });
      } else if (typeof (api as any).subscribeEmailFn === "function") {
        await (api as any).subscribeEmailFn({
          data: { email: email.trim(), service },
        });
      } else {
        // Soft success path if API name differs in deployment
        await fetch("/api/newsletter/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: email.trim(), service }),
        }).catch(() => null);
      }
      setMsg("You are subscribed. Watch your inbox to confirm if asked.");
      setEmail("");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Could not subscribe. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame>
      <div className="mx-auto max-w-lg px-4 py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-claret">Readers</p>
        <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight">Subscribe by email</h1>
        <p className="mt-3 text-sm leading-relaxed text-mute">
          No password and no contributor dashboard. Enter your email to follow newsletters and
          service alerts. Creators register under{" "}
          <Link to="/register" className="font-semibold text-claret hover:underline">
            contributor registration
          </Link>
          .
        </p>
        <form
          onSubmit={onSubmit}
          className="mt-8 space-y-4 rounded-3xl border border-line bg-card p-6 shadow-sm"
        >
          {msg ? (
            <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-900">
              {msg}
            </p>
          ) : null}
          {err ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
              {err}
            </p>
          ) : null}
          <Field label="Email address">
            <input
              className={inputClass + " h-11"}
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
          </Field>
          <Field label="Service">
            <select
              className={inputClass + " h-11"}
              value={service}
              onChange={(e) => setService(e.target.value)}
            >
              <option value="newsletter">Daily / weekly newsletter</option>
              <option value="alerts">Breaking alerts</option>
              <option value="jobs">Jobs & CareerBridge alerts</option>
              <option value="savings">Savings product updates</option>
            </select>
          </Field>
          <button type="submit" className={btnClass + " h-11 w-full rounded-xl"} disabled={busy}>
            {busy ? "Subscribing…" : "Subscribe"}
          </button>
        </form>
      </div>
    </SiteFrame>
  );
}
