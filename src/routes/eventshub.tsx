/**
 * EventsHub programme portal — under Me. Not the public /events feed.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { AuthModalTrigger } from "@/components/auth-modal";
import { btnClass } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/eventshub")({
  head: () => ({
    meta: [
      { title: "EventsHub · Create & manage events · LedgerlinePress" },
      {
        name: "description",
        content:
          "EventsHub is the LedgerlinePress organizer platform: publish events, manage registrations and grow attendance.",
      },
    ],
  }),
  component: EventsHubLanding,
});

function EventsHubLanding() {
  const { user } = useCurrentUserState();
  return (
    <SiteFrame>
      <section className="bg-gradient-to-b from-[#12122b] to-[#1e1b4b] text-white">
        <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200">EventsHub</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold sm:text-4xl">
            Host events. Fill seats. Grow your community.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-indigo-100/90">
            EventsHub is where organizers create listings, submit them for editorial review, track registrations and
            promote paid or free experiences. The public discovers approved events on the Events page — not here.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/events" className={btnClass + " bg-orange-500 text-white no-underline hover:bg-orange-600"}>
              Explore Events
            </Link>
            {user ? (
              <Link to="/events/dashboard" className={btnClass + " bg-white text-indigo-900 no-underline"}>
                Open organizer studio
              </Link>
            ) : (
              <>
                <Link to="/register/events" className={btnClass + " bg-white text-indigo-900 no-underline"}>
                  Register as organizer
                </Link>
                <Link to="/login/events" className={btnClass + " border border-white/40 text-white no-underline"}>
                  Organizer login
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6">
        {[
          {
            t: "How publishing works",
            d: "Create a draft with title, poster, date, venue, category and pricing. Submit for review. Staff approve before the event appears on the public Events page.",
          },
          {
            t: "Ticketing & registrations",
            d: "Mark events free or paid (KES by default). Visitors can register from the public event page. Organizers see counts in the studio.",
          },
          {
            t: "Promotion",
            d: "Featured and sponsored placements can be enabled by administrators. Category chips on Events are managed in Desk → Hub categories.",
          },
          {
            t: "Account isolation",
            d: "EventsHub access does not automatically unlock HeartBridge, CareerBridge or SokoHub studios. Each service uses its own account pathway.",
          },
        ].map((b) => (
          <div key={b.t} className="rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm">
            <h2 className="font-semibold text-slate-900">{b.t}</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{b.d}</p>
          </div>
        ))}
        <p className="text-center text-sm text-slate-500">
          Full guide also available under Me · EventsHub and CMS page eventshub_guide.
        </p>
      </div>
    </SiteFrame>
  );
}
