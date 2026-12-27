/**
 * Detect presence, exit-intent, end-of-article, return visits.
 * Always surfaces related reads / jobs / CTAs so visitors rarely hit a dead end.
 */
import { useEffect, useRef, useState } from "react";
import { claimReaderEarnFn } from "@/lib/news/api-functions";
import { Link } from "@tanstack/react-router";
import {
  heartbeatPresenceFn,
  liveVisitorCountFn,
  getEngagementOfferFn,
  claimReturnVisitFn,
  creditActivityFn,
} from "@/lib/news/engagement-payments-rewards-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";

function sessionId() {
  if (typeof window === "undefined") return "";
  const k = "ll_sid";
  let s = localStorage.getItem(k);
  if (!s) {
    s = crypto.randomUUID();
    localStorage.setItem(k, s);
  }
  return s;
}

export function PresenceBeacon() {
  const { user } = useCurrentUserState();
  useEffect(() => {
    const sid = sessionId();
    const tick = () => {
      void heartbeatPresenceFn({
        data: { sessionId: sid, path: window.location.pathname, userId: user?.id },
      }).catch(() => null);
    };
    tick();
    const t = setInterval(tick, 45000);
    return () => clearInterval(t);
  }, [user?.id]);
  return null;
}

export function LiveReadersBadge() {
  const [n, setN] = useState(0);
  useEffect(() => {
    const load = () => void liveVisitorCountFn().then((r) => setN(r.count)).catch(() => null);
    load();
    const t = setInterval(load, 60000);
    return () => clearInterval(t);
  }, []);
  if (n < 2) return null;
  return (
    <span className="text-[11px] text-mute tabular-nums">{n} reading now</span>
  );
}

export function ReturnVisitGoodie() {
  const { user } = useCurrentUserState();
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (!user) return;
    const k = "ll_last_visit";
    const prev = localStorage.getItem(k);
    localStorage.setItem(k, String(Date.now()));
    if (!prev) return;
    const gap = Date.now() - Number(prev);
    if (gap > 4 * 3600 * 1000) {
      void claimReturnVisitFn({ data: { sessionId: sessionId() } })
        .then((r) => {
          if (r.rewarded) setMsg(`Welcome back! +${(r.amountCents || 0) / 100} credited.`);
        })
        .catch(() => null);
    }
  }, [user?.id]);
  if (!msg) return null;
  return (
    <div className="rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-900">
      {msg}
    </div>
  );
}

export function KeepReadingRail({
  category,
  articleId,
}: {
  category?: string;
  articleId?: string;
}) {
  const [related, setRelated] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  useEffect(() => {
    void getEngagementOfferFn({
      data: { trigger: "end_of_article", category, articleId },
    }).then((r) => {
      setRelated(r.related || []);
      setJobs(r.jobs || []);
    });
  }, [category, articleId]);

  if (!related.length && !jobs.length) return null;
  return (
    <aside className="mt-8 rounded-2xl border border-line bg-card p-4">
      <h3 className="text-sm font-semibold">Worth reading next</h3>
      <ul className="mt-3 space-y-2">
        {related.map((a) => (
          <li key={a.id}>
            <Link to={`/story/${a.slug}`} className="text-sm hover:underline font-medium">
              {a.title}
            </Link>
            {a.dek ? <p className="text-xs text-mute line-clamp-2">{a.dek}</p> : null}
          </li>
        ))}
      </ul>
      {jobs.length ? (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase text-mute">Hiring related</p>
          <ul className="mt-1 space-y-1">
            {jobs.map((j) => (
              <li key={j.id}>
                <Link to={`/jobs/${j.slug || j.id}`} className="text-sm underline">
                  {j.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className="mt-4 flex flex-wrap gap-2 text-xs">
        <Link to="/premium" className="underline">
          Go Premium
        </Link>
        <Link to="/courses" className="underline">
          Courses
        </Link>
        <Link to="/join" className="underline">
          Join & earn
        </Link>
      </div>
    </aside>
  );
}

export function ExitIntentModal({ category, articleId }: { category?: string; articleId?: string }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const shown = useRef(false);

  useEffect(() => {
    const onLeave = (e: MouseEvent) => {
      if (shown.current) return;
      if (e.clientY < 12) {
        shown.current = true;
        setOpen(true);
        void getEngagementOfferFn({
          data: { trigger: "exit_intent", category, articleId },
        }).then((r) => setItems(r.related || []));
      }
    };
    document.addEventListener("mouseout", onLeave);
    return () => document.removeEventListener("mouseout", onLeave);
  }, [category, articleId]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl bg-card border border-line p-5 shadow-xl">
        <h3 className="font-semibold">Before you go</h3>
        <p className="text-xs text-mute mt-1">Readers who viewed this also opened:</p>
        <ul className="mt-3 space-y-2">
          {items.slice(0, 4).map((a) => (
            <li key={a.id}>
              <Link
                to={`/story/${a.slug}`}
                className="text-sm font-medium hover:underline"
                onClick={() => setOpen(false)}
              >
                {a.title}
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-2">
          <button type="button" className={btnClass + " flex-1"} onClick={() => setOpen(false)}>
            Keep browsing
          </button>
          <button type="button" className="text-xs underline px-2" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

/** Call on article pages: presence + return goodie + end rail + exit intent + read reward */
export function ArticleEngagementShell({
  category,
  articleId,
}: {
  category?: string;
  articleId?: string;
}) {
  const { user } = useCurrentUserState();
  // Reader reward: credited once per article per page view, after the reader has
  // scrolled through most of the article and spent a reasonable time on it.
  // The server still applies the daily cap and rejects duplicates.
  const creditedRef = useRef(false);
  useEffect(() => {
    if (!user || !articleId) return;
    creditedRef.current = false;
    const started = Date.now();
    const credit = () => {
      if (creditedRef.current) return;
      creditedRef.current = true;
      const dwellSeconds = Math.round((Date.now() - started) / 1000);
      void claimReaderEarnFn({
        data: { articleId, kind: "read", dwellSeconds },
      }).catch(() => null);
    };
    const onScroll = () => {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      const progress = scrollable <= 0 ? 1 : window.scrollY / scrollable;
      if (progress >= 0.8 && Date.now() - started >= 20000) credit();
    };
    const fallback = window.setTimeout(credit, 90000);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.clearTimeout(fallback);
      window.removeEventListener("scroll", onScroll);
    };
  }, [user?.id, articleId]);

  return (
    <>
      <PresenceBeacon />
      <ReturnVisitGoodie />
      <KeepReadingRail category={category} articleId={articleId} />
      <ExitIntentModal category={category} articleId={articleId} />
    </>
  );
}
