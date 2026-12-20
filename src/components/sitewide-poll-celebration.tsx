import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { getActiveCelebrationFn } from "@/lib/news/election-polls-function";

/**
 * Site-wide winner announcement with flowers.
 * Shows winner identity only — never vote counts — so users still pay on the
 * poll dashboard until public_results_at.
 */
export function SitewidePollCelebration() {
  const [c, setC] = useState<any>(null);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await getActiveCelebrationFn();
        if (!cancelled) setC(res.celebration);
      } catch {
        if (!cancelled) setC(null);
      }
    }
    void load();
    const t = window.setInterval(load, 60000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, []);

  useEffect(() => {
    if (!c?.pollId) return;
    try {
      const key = `ll-celeb-dismiss-${c.pollId}`;
      if (sessionStorage.getItem(key) === "1") setDismissed(true);
    } catch {
      /* */
    }
  }, [c?.pollId]);

  if (!c || !c.winner || dismissed) return null;

  function dismiss() {
    setDismissed(true);
    try {
      sessionStorage.setItem(`ll-celeb-dismiss-${c.pollId}`, "1");
    } catch {
      /* */
    }
  }

  const flowers = ["🌸", "🌺", "🌼", "🌻", "🌷", "💐", "🌹", "💮", "🏵️"];

  return (
    <div
      className="relative z-40 overflow-hidden border-b-4 border-amber-400 bg-gradient-to-r from-rose-100 via-amber-50 to-emerald-100"
      role="status"
      aria-live="polite"
    >
      {/* Floating flowers layer */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
        {Array.from({ length: 24 }).map((_, i) => (
          <span
            key={i}
            className="absolute animate-pulse text-2xl opacity-70 sm:text-3xl"
            style={{
              left: `${(i * 17 + 3) % 100}%`,
              top: `${(i * 29 + 7) % 85}%`,
              animationDelay: `${(i % 5) * 0.35}s`,
              transform: `rotate(${(i * 40) % 360}deg)`,
            }}
          >
            {flowers[i % flowers.length]}
          </span>
        ))}
      </div>

      <div className="relative mx-auto flex max-w-5xl flex-col items-center gap-3 px-3 py-5 text-center sm:flex-row sm:text-left">
        {c.winner.imageUrl ? (
          <img
            src={c.winner.imageUrl}
            alt=""
            className="h-20 w-20 shrink-0 rounded-full border-4 border-white object-cover shadow-lg ring-2 ring-amber-300"
          />
        ) : (
          <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-4 border-white bg-white text-3xl shadow-lg">
            🏆
          </div>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-900">
            🎉 Poll winner announced · celebrations on the site
          </p>
          <p className="mt-0.5 font-serif text-xl font-semibold text-ink sm:text-2xl">
            {c.winner.label}
            {c.winner.party ? (
              <span className="text-base font-normal text-mute"> · {c.winner.party}</span>
            ) : null}
          </p>
          <p className="mt-1 line-clamp-2 text-sm text-slate-700">{c.question || c.title}</p>
          <p className="mt-1 text-xs text-emerald-900">
            {c.publicResultsReady
              ? "Full tallies are now public on the poll page."
              : "Detailed results stay on the dashboard (pay to unlock) until public release."}
            {c.publicResultsAt && !c.publicResultsReady
              ? ` Public tallies: ${new Date(c.publicResultsAt).toLocaleString()}.`
              : ""}
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
            <Link
              to="/polls/$id"
              params={{ id: c.pollId }}
              className="rounded-full bg-claret px-4 py-1.5 text-sm font-medium text-white shadow"
            >
              View poll & unlock results
            </Link>
            <button
              type="button"
              onClick={dismiss}
              className="text-xs text-slate-600 underline"
            >
              Dismiss for this session
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
