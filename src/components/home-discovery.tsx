import { Link } from "@tanstack/react-router";

/**
 * Homepage discovery: one global search and a grid of every LedgerlinePress
 * destination. Paths point at routes that exist in the app.
 */

const DESTINATIONS = [
  { to: "/jobs", label: "Jobs", blurb: "Find roles and employers across Kenya and beyond." },
  { to: "/cv", label: "CareerBridge", blurb: "Build a CV, get noticed, grow your career." },
  { to: "/courses", label: "Skills", blurb: "Courses and digital skills to get ahead." },
  { to: "/events", label: "EventsHub", blurb: "Discover and book events near you." },
  { to: "/services", label: "Services", blurb: "Trusted local and professional providers." },
  { to: "/community", label: "Community", blurb: "Discuss, share and connect with readers." },
  { to: "/reporters", label: "Community reporters", blurb: "Report what is happening where you live." },
  { to: "/entertainment", label: "Entertainment", blurb: "Music, film, culture and celebrity news." },
  { to: "/savings", label: "Savings", blurb: "Grow your money with clear, simple options." },
  { to: "/hope", label: "Hope", blurb: "Stories of resilience and people who help." },
] as const;

/** Grid of every destination. Two columns on phones, four on desktop. */
export function HomeDiscoverGrid() {
  return (
    <section aria-labelledby="home-discover" className="bg-[#F5F8FC]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="mb-5 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#176BFF]">One platform</p>
            <h2 id="home-discover" className="mt-1 font-serif text-2xl font-semibold tracking-tight text-[#07152D] sm:text-3xl">
              Discover LedgerlinePress
            </h2>
          </div>
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {DESTINATIONS.map((d) => (
            <li key={d.to}>
              <Link
                to={d.to}
                className="group flex h-full min-h-[120px] flex-col rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-[0_1px_2px_rgba(7,21,45,0.05)] transition duration-200 hover:-translate-y-0.5 hover:border-[#176BFF]/40 hover:shadow-[0_10px_30px_-12px_rgba(18,54,106,0.25)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#176BFF] sm:p-5"
              >
                <span className="text-sm font-semibold text-[#12366A] group-hover:text-[#176BFF] sm:text-base">{d.label}</span>
                <span className="mt-1.5 text-xs leading-relaxed text-[#64748B]">{d.blurb}</span>
                <span className="mt-auto pt-3 text-xs font-semibold text-[#176BFF] opacity-0 transition group-hover:opacity-100">
                  Explore →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
