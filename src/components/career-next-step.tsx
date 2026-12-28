/**
 * "Your Career – Next Step" (decision 3): one small prompt, chosen from the reader's
 * real records. Signed-in readers see their own state; anonymous visitors see the
 * general prompt and no claim that a profile exists.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getCareerNextStepFn } from "@/lib/news/listing-ranked-function";
import { getSavedJobsFn } from "@/lib/news/job-saves-function";
import { CAREER_PROMPTS, matchPrompt, type CareerState } from "@/lib/news/career-state";
import { OPEN_PERSONALIZE_EVENT } from "@/components/personal-home-bar";

type Facts = { state: CareerState; cvCount: number; matchCount: number };

export function CareerNextStep() {
  const { user, isPending } = useCurrentUserState();
  const [facts, setFacts] = useState<Facts | null>(null);
  const [saved, setSaved] = useState<{ count: number; recent: { id: string; title: string; slug: string }[] }>({ count: 0, recent: [] });

  useEffect(() => {
    if (isPending || !user) {
      setFacts(null);
      return;
    }
    let cancelled = false;
    // Private: the signed-in owner's own state only.
    getCareerNextStepFn()
      .then((f: any) => {
        if (!cancelled && f && typeof f.state === "string") setFacts({ state: f.state, cvCount: Number(f.cvCount) || 0, matchCount: Number(f.matchCount) || 0 });
      })
      .catch(() => {
        if (!cancelled) setFacts(null);
      });
    getSavedJobsFn()
      .then((r: any) => {
        if (!cancelled && r) setSaved({ count: Number(r.count) || 0, recent: Array.isArray(r.recent) ? r.recent.slice(0, 2) : [] });
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [user?.id, isPending]);

  const state: CareerState = facts ? facts.state : "anonymous";
  const prompt = CAREER_PROMPTS[state];
  const text = state === "matches" && facts ? matchPrompt(facts.matchCount) : prompt.text;

  return (
    <section aria-labelledby="career-next-heading" className="mx-auto mt-3 max-w-[1400px] px-3 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="min-w-0">
          <h2 id="career-next-heading" className="font-serif text-base font-bold text-neutral-900">Your Career – Next Step</h2>
          <p className="mt-1 text-sm text-neutral-700">{text}</p>
          {user && saved.count > 0 ? (
            <p className="mt-1 text-xs text-neutral-600">
              You have {saved.count} saved job{saved.count === 1 ? "" : "s"}
              {saved.recent.length ? ": " : "."}
              {saved.recent.map((j, i) => (
                <span key={j.id}>
                  {i > 0 ? ", " : ""}
                  <Link to="/jobs/$slug" params={{ slug: j.slug }} className="font-semibold text-rose-700 underline">{j.title}</Link>
                </span>
              ))}
              {saved.recent.length ? "." : null}
            </p>
          ) : null}
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <Link to="/career-resources" className="rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-bold text-neutral-900 no-underline hover:border-rose-500">
            Career guide
          </Link>
        {state === "no_career_prefs" ? (
          <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_PERSONALIZE_EVENT))} className="shrink-0 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800">
            {prompt.cta}
          </button>
        ) : (
          <Link to={prompt.href as any} className="shrink-0 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white no-underline hover:bg-rose-800">
            {prompt.cta}
          </Link>
        )}
        </div>
      </div>
    </section>
  );
}
