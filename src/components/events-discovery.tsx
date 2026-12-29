/**
 * EventsHub discovery section for the homepage. It shows what the rules in
 * event-discovery.ts decided: a hero, then rails. Every label is a real measured fact, so
 * the section reads as trustworthy as well as lively.
 */
import { Link } from "@tanstack/react-router";
import { OPEN_PERSONALIZE_EVENT } from "@/components/personal-home-bar";
import { availabilityLabel, formatPrice, type Badge, type Card, type Discovery, type EventCandidate, type Rail } from "@/lib/news/event-discovery";

const AVAIL_TONE: Record<string, string> = {
  free: "bg-emerald-600 text-white",
  available: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
  limited: "bg-amber-400 text-slate-950",
  sold_out: "bg-slate-800 text-white",
};

const TZ = "Africa/Nairobi";

const BADGE_TONE: Record<string, string> = {
  editorsPicks: "bg-amber-400 text-slate-950",
  trending: "bg-emerald-500 text-white",
  almostSoldOut: "bg-rose-600 text-white",
  mostBooked: "bg-indigo-600 text-white",
  mostViewed: "bg-sky-600 text-white",
  nearYou: "bg-violet-600 text-white",
};

function dateParts(iso: string) {
  const d = new Date(iso);
  return {
    day: new Intl.DateTimeFormat("en-KE", { day: "numeric", timeZone: TZ }).format(d),
    month: new Intl.DateTimeFormat("en-KE", { month: "short", timeZone: TZ }).format(d).toUpperCase(),
    when: new Intl.DateTimeFormat("en-KE", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: TZ }).format(d),
  };
}

function Pills({ badges, max = 2 }: { badges: Badge[]; max?: number }) {
  if (!badges.length) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {badges.slice(0, max).map((b) => (
        <span key={b.kind + b.label} className={"rounded-full px-2.5 py-1 text-[11px] font-bold leading-none shadow-sm " + (BADGE_TONE[b.kind] || "bg-slate-800 text-white")}>
          {b.label}
        </span>
      ))}
    </div>
  );
}

function Cover({ src, title, className }: { src: string; title: string; className: string }) {
  if (src) return <img src={src} alt={title} loading="lazy" className={className + " object-cover"} />;
  return (
    <div className={className + " flex items-center justify-center bg-gradient-to-br from-indigo-600 via-violet-600 to-rose-500"}>
      <span className="font-serif text-4xl font-bold text-white/90" aria-hidden>{title.charAt(0).toUpperCase()}</span>
    </div>
  );
}

function Hero({ card }: { card: Card }) {
  const e: EventCandidate = card.event;
  const d = dateParts(e.startsAt);
  return (
    <Link to="/event/$slug" params={{ slug: e.slug }} className="group relative block min-h-[320px] overflow-hidden rounded-3xl bg-slate-900 text-white no-underline shadow-xl sm:min-h-[380px]">
      <Cover src={e.coverImage} title={e.title} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-[1.03]" />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/55 to-slate-900/10" aria-hidden />
      <div className="absolute left-5 top-5 flex flex-col items-center rounded-2xl bg-white px-3 py-2 text-center text-slate-900 shadow-lg">
        <span className="text-[10px] font-bold tracking-widest text-rose-600">{d.month}</span>
        <span className="font-serif text-2xl font-bold leading-none">{d.day}</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
        <div className="mb-3"><Pills badges={card.badges} max={3} /></div>
        <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">{e.category || "Featured event"}</p>
        <h3 className="mt-1 max-w-2xl font-serif text-3xl font-bold leading-tight sm:text-4xl">{e.title}</h3>
        <p className="mt-2 text-sm text-slate-200">
          {d.when}{e.locationName || e.city ? ` · ${e.locationName || e.city}` : e.isOnline ? " · Online" : ""}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900 transition group-hover:bg-amber-300">
            {formatPrice(e) === "Free" ? "Register free" : `Get tickets · ${formatPrice(e)}`}
          </span>
          {e.organizerName ? <span className="text-xs text-slate-300">by {e.organizerName}</span> : null}
        </div>
      </div>
    </Link>
  );
}

function EventCard({ card }: { card: Card }) {
  const e = card.event;
  const d = dateParts(e.startsAt);
  return (
    <Link to="/event/$slug" params={{ slug: e.slug }} hash="book" className="group flex w-72 shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 no-underline transition hover:-translate-y-0.5 hover:shadow-lg sm:w-80">
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <Cover src={e.coverImage} title={e.title} className="h-full w-full transition duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 rounded-xl bg-white/95 px-2.5 py-1 text-center shadow">
          <span className="block text-[10px] font-bold tracking-wider text-rose-600">{d.month}</span>
          <span className="block font-serif text-lg font-bold leading-none text-slate-900">{d.day}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <Pills badges={card.badges} />
        <h4 className="line-clamp-2 font-serif text-lg font-bold leading-snug text-slate-900 group-hover:text-indigo-700">{e.title}</h4>
        <p className="line-clamp-1 text-xs text-slate-500">{d.when}{e.locationName || e.city ? ` · ${e.locationName || e.city}` : e.isOnline ? " · Online" : ""}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-2">
          <span className="text-sm font-bold text-slate-900">{formatPrice(e)}</span>
          <span className={"rounded-full px-2 py-0.5 text-[11px] font-bold " + AVAIL_TONE[availabilityLabel(e).tone]}>{availabilityLabel(e).label}</span>
        </div>
        <div className="grid grid-cols-2 gap-2 pt-1">
          <span className="rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-800 group-hover:border-indigo-400">View details</span>
          <span className="rounded-lg bg-indigo-600 px-3 py-2 text-center text-xs font-bold text-white group-hover:bg-indigo-700">{availabilityLabel(e).tone === "sold_out" ? "Sold out" : "Book tickets"}</span>
        </div>
      </div>
    </Link>
  );
}

function RailView({ rail }: { rail: Rail }) {
  return (
    <div className="mt-10">
      <div className="mb-3 flex items-end justify-between gap-3 px-1">
        <div>
          <h3 className="font-serif text-2xl font-bold text-slate-900">{rail.title}</h3>
          <p className="mt-0.5 max-w-2xl text-sm text-slate-500">{rail.blurb}</p>
        </div>
        <span className="hidden text-xs font-semibold text-slate-400 sm:block">Swipe →</span>
      </div>
      <div className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0">
        {rail.cards.map((c) => <EventCard key={c.event.id} card={c} />)}
      </div>
    </div>
  );
}

export function EventsDiscovery({ discovery, counties }: { discovery: Discovery; counties: string[] }) {
  if (!discovery.hero && !discovery.rails.length) return null;
  return (
    <section aria-labelledby="events-discovery-heading" className="relative">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-rose-600">EventsHub</p>
          <h2 id="events-discovery-heading" className="mt-1 font-serif text-3xl font-bold text-slate-900 sm:text-4xl">Find your next event</h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">Trending, selling fast and popular near you. Every label is based on real bookings and views.</p>
        </div>
        <Link to="/events" className="rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 no-underline hover:border-indigo-500 hover:text-indigo-700">Browse all events</Link>
      </div>

      {discovery.hero ? <div className="mt-6"><Hero card={discovery.hero} /></div> : null}
      {discovery.rails.map((r) => <RailView key={r.key} rail={r} />)}

      {!counties.length ? (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-5 text-white">
          <div>
            <p className="font-serif text-xl font-bold">Events popular where you live</p>
            <p className="text-sm text-violet-100">Choose your county and we will show what is trending near you.</p>
          </div>
          <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_PERSONALIZE_EVENT))} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-violet-800">Choose your county</button>
        </div>
      ) : null}
    </section>
  );
}
