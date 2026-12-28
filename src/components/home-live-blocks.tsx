/**
 * Live homepage bands: real jobs and events, each in its own premium layout.
 *
 * Decision 1 (personalised ranking): the full job and event records are loaded as
 * before, then ordered by the server's interest-based ranking. Matched listings come
 * first and are counted in a caption; general listings fill the rest, so the band is
 * never empty while listings exist. Each band keeps its link to all jobs or all events.
 */
import { useEffect, useState } from "react";
import { listPublicJobsBrandedFn } from "@/lib/news/cv-seeker-employer-earn-function";
import { listPublicEventsFn } from "@/lib/news/api-functions";
import { listRankedJobsFn, listRankedEventsFn } from "@/lib/news/listing-ranked-function";
import { getSavedJobsFn, toggleJobSaveFn } from "@/lib/news/job-saves-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { SaveJobButton } from "@/components/save-job-button";
import { SectionFrame, JobBoard, EventTiles } from "@/components/home-layouts";
import { Band } from "@/components/home-cards";

export type ListingPrefs = {
  careerInterests?: string[];
  counties?: string[];
  interestWords?: string[];
  /** Skills from the reader's CV (owner only; empty for everyone else). */
  skills?: string[];
  employment?: string[];
  experience?: string[];
};

/** Orders full records by the ranked ids; unranked records follow in their original order. */
export function orderByRanking<T extends { id: unknown }>(full: T[], rankedIds: string[]): { items: T[]; matchedIds: Set<string> } {
  const byId = new Map(full.map((x) => [String(x.id), x] as const));
  const ordered = rankedIds.map((id) => byId.get(id)).filter((x): x is T => !!x);
  const rest = full.filter((x) => !rankedIds.includes(String(x.id)));
  return { items: [...ordered, ...rest], matchedIds: new Set() };
}

/** Caption that tells the reader how many listings were matched. Never claims a match that did not happen. */
export function matchCaption(matched: number, shown: number, what: "jobs" | "events", basis: string): string {
  if (!shown) return "";
  if (matched === 0) return `Latest ${what}. Choose ${basis} to see matches.`;
  return `${matched} of ${shown} ${what} match ${basis}. Other listings are general.`;
}

export function HomeJobsBand({ careerInterests = [], counties = [], skills = [], employment = [], experience = [] }: ListingPrefs = {}) {
  const [jobs, setJobs] = useState<any[]>([]);
  const [matched, setMatched] = useState(0);
  const { user, isPending } = useCurrentUserState();
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());
  useEffect(() => {
    // Private: the signed-in reader's own saved job ids.
    if (isPending || !user) {
      setSavedIds(new Set());
      return;
    }
    let cancelled = false;
    getSavedJobsFn()
      .then((r: any) => {
        if (!cancelled && Array.isArray(r?.ids)) setSavedIds(new Set(r.ids.map(String)));
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, [user?.id, isPending]);
  const toggleSaved = (jobId: string, saved: boolean) => {
    toggleJobSaveFn({ data: { jobId, saved } })
      .then(() =>
        setSavedIds((prev) => {
          const next = new Set(prev);
          if (saved) next.add(jobId);
          else next.delete(jobId);
          return next;
        }),
      )
      .catch(() => null);
  };
  const key = `${careerInterests.join("|")}#${counties.join("|")}#${skills.join("|")}#${employment.join("|")}#${experience.join("|")}`;

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      listPublicJobsBrandedFn({ data: { limit: 40 } }).catch(() => []),
      listRankedJobsFn({ data: { careerInterests, counties, skills, employment, experience, interestWords: [], limit: 12 } }).catch(() => []),
    ]).then(([full, ranked]) => {
      if (cancelled) return;
      const all = Array.isArray(full) ? (full as any[]) : [];
      const rows = Array.isArray(ranked) ? (ranked as any[]) : [];
      const { items } = orderByRanking(all, rows.map((r) => String(r.item.id)));
      const matchedSet = new Set(rows.filter((r) => r.matched).map((r) => String(r.item.id)));
      setMatched(items.filter((j) => matchedSet.has(String(j.id))).length);
      setJobs(items.slice(0, 6));
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!jobs.length) return null;
  return (
    <Band soft>
      <SectionFrame variant="jobs" eyebrow="CareerBridge" title="Jobs worth applying for" description="Fresh openings from verified employers." href="/jobs" linkLabel="Browse all jobs">
        <p className="mb-3 text-xs font-semibold text-neutral-600" aria-live="polite">{matchCaption(matched, jobs.length, "jobs", "your career interests, skills, location or job preferences")}</p>
        <JobBoard
          jobs={jobs}
          actions={user ? (job) => <SaveJobButton jobId={String(job.id)} saved={savedIds.has(String(job.id))} onToggle={toggleSaved} /> : undefined}
        />
      </SectionFrame>
    </Band>
  );
}

export function HomeEventsBand({ counties = [], interestWords = [] }: ListingPrefs = {}) {
  const [events, setEvents] = useState<any[]>([]);
  const [matched, setMatched] = useState(0);
  const key = `${counties.join("|")}#${interestWords.join("|")}`;

  useEffect(() => {
    let cancelled = false;
    void Promise.all([
      listPublicEventsFn({ data: { limit: 40 } }).catch(() => []),
      listRankedEventsFn({ data: { careerInterests: [], counties, skills: [], interestWords, limit: 12 } }).catch(() => []),
    ]).then(([full, ranked]) => {
      if (cancelled) return;
      const all = Array.isArray(full) ? (full as any[]) : [];
      const rows = Array.isArray(ranked) ? (ranked as any[]) : [];
      const { items } = orderByRanking(all, rows.map((r) => String(r.item.id)));
      const matchedSet = new Set(rows.filter((r) => r.matched).map((r) => String(r.item.id)));
      setMatched(items.filter((e) => matchedSet.has(String(e.id))).length);
      setEvents(items.slice(0, 6));
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (!events.length) return null;
  return (
    <Band>
      <SectionFrame variant="events" eyebrow="EventsHub" title="What's on this week" description="Workshops, meetups, tenders and community events." href="/events" linkLabel="Browse all events">
        <p className="mb-3 text-xs font-semibold text-neutral-600" aria-live="polite">{matchCaption(matched, events.length, "events", "your county or interests")}</p>
        <EventTiles events={events} />
      </SectionFrame>
    </Band>
  );
}
