import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, listOnboardingIntentsFn, saveOnboardingIntentFn, getMyVerificationStatusFn, requestEmailVerificationFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { useState } from "react";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/onboarding")({
  loader: async () => {
    const [home, intents] = await Promise.all([getHome(), listOnboardingIntentsFn()]);
    return { chrome: home.chrome, intents: intents.intents };
  },
  head: () => ({ meta: [{ title: "Welcome · What are you looking for? · Ledgerline" }] }),
  component: OnboardingPage,
});

function OnboardingPage() {
  const { chrome, intents } = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  if (!isPending && !user) return <Navigate to="/join" />;

  async function pick(key: string) {
    setBusy(true);
    try {
      const accountType =
        key === "hire" ? "employer" : key === "write" || key === "career" ? "creator" : "reader";
      const r = await saveOnboardingIntentFn({ data: { intentKey: key, accountType } });
      setNote(`Great — continuing to ${r.label}.`);
      // For employer path, nudge verification
      if (key === "hire") {
        try {
          const v = await requestEmailVerificationFn({ data: {} });
          setNote(r.label + ". " + v.message);
        } catch { /* */ }
      }
      setTimeout(() => {
        window.location.href = r.href || "/";
      }, 900);
    } catch (e: any) {
      setNote(String(e?.message || e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-2xl px-3 py-10">
        <h1 className="font-serif text-3xl text-claret">What are you looking for?</h1>
        <p className="mt-2 text-sm text-mute">
          Choose one to continue. Some services need email or system verification before full access.
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {(intents || []).map((i: any) => (
            <button
              key={i.key}
              type="button"
              disabled={busy}
              onClick={() => void pick(i.key)}
              className="rounded-xl border border-line bg-card p-4 text-left hover:border-claret"
            >
              <span className="text-lg">{i.icon}</span>
              <p className="mt-1 font-semibold text-ink">{i.label}</p>
              <p className="mt-0.5 text-xs text-mute">{i.description}</p>
            </button>
          ))}
        </div>
        {note ? <p className="mt-4 text-sm text-green-800">{note}</p> : null}
        <p className="mt-6 text-xs text-mute">
          <Link to="/verify-email" search={{} as any} className="text-claret underline">Verify email</Link>
          {" · "}
          <Link to="/contact" className="text-claret underline">Contact support</Link>
        </p>
      </div>
    </SiteFrame>
  );
}
