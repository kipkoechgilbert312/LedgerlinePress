import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { listPublicEventsFn } from "@/lib/news/eventshub-function";
import { EventDiscoveryCard } from "@/components/event-card";

/** Homepage events. Each card opens that event's own page, so readers can learn more. */
export function HomeEventsStrip() {
  const [events, setEvents] = useState<any[]>([]);
  useEffect(() => {
    let cancelled = false;
    void listPublicEventsFn({ data: { limit: 6 } })
      .then((r: any) => {
        if (!cancelled) setEvents(Array.isArray(r) ? r : Array.isArray(r?.events) ? r.events : []);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);
  if (!events.length) return null;
  return (
    <section aria-labelledby="home-events" className="bg-white">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">EventsHub</p>
            <h2 id="home-events" className="mt-1 font-serif text-2xl font-semibold text-[#07152D] sm:text-3xl">Upcoming events</h2>
          </div>
          <Link to="/events" className="text-xs font-semibold text-[#12366A] underline">All events</Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {events.map((e: any) => (
            <EventDiscoveryCard key={e.id || e.slug} event={e} />
          ))}
        </div>
      </div>
    </section>
  );
}
