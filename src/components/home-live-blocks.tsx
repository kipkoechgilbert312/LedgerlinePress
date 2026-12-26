/**
 * Live homepage bands: real jobs and events, each in its own premium layout.
 * Each band loads on its own and renders nothing when there is nothing to show.
 */
import { useEffect, useState } from "react";
import { listPublicJobsBrandedFn } from "@/lib/news/cv-seeker-employer-earn-function";
import { listPublicEventsFn } from "@/lib/news/api-functions";
import { SectionFrame, JobBoard, EventTiles } from "@/components/home-layouts";
import { Band } from "@/components/home-cards";

export function HomeJobsBand() {
  const [jobs, setJobs] = useState<any[]>([]);
  useEffect(() => {
    let cancelled = false;
    void listPublicJobsBrandedFn({ data: { limit: 6 } })
      .then((rows: any) => {
        if (!cancelled && Array.isArray(rows)) setJobs(rows);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);
  if (!jobs.length) return null;
  return (
    <Band soft>
      <SectionFrame variant="jobs" eyebrow="CareerBridge" title="Jobs worth applying for" description="Fresh openings from verified employers." href="/jobs" linkLabel="Browse jobs">
        <JobBoard jobs={jobs} />
      </SectionFrame>
    </Band>
  );
}

export function HomeEventsBand() {
  const [events, setEvents] = useState<any[]>([]);
  useEffect(() => {
    let cancelled = false;
    void listPublicEventsFn({ data: { limit: 6 } })
      .then((rows: any) => {
        if (!cancelled && Array.isArray(rows)) setEvents(rows);
      })
      .catch(() => null);
    return () => {
      cancelled = true;
    };
  }, []);
  if (!events.length) return null;
  return (
    <Band>
      <SectionFrame variant="events" eyebrow="EventsHub" title="What's on this week" description="Workshops, meetups, tenders and community events." href="/events" linkLabel="All events">
        <EventTiles events={events} />
      </SectionFrame>
    </Band>
  );
}
