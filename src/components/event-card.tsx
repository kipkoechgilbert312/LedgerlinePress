/**
 * Public event presentation shared by /events: the standard card, the large feature tile,
 * the compact list row and the cover image. Every value shown is a real fact from the
 * event record (date, place, price, registrations). Nothing is invented.
 */
import { Link } from "@tanstack/react-router";

export type PublicEventCard = {
  id: string;
  slug: string;
  title: string;
  coverImage?: string;
  category?: string;
  startsAt?: string;
  locationName?: string;
  city?: string;
  isOnline?: boolean;
  isFree?: boolean;
  priceCents?: number;
  currency?: string;
  organizerName?: string;
  isFeatured?: boolean;
  isSponsored?: boolean;
  registrationCount?: number;
};

const TZ = "Africa/Nairobi";

/** Day, month, weekday and time parts in Nairobi time, or null when the date is missing. */
export function eventDateParts(iso?: string) {
  const t = iso ? new Date(iso) : null;
  if (!t || Number.isNaN(t.getTime())) return null;
  return {
    day: new Intl.DateTimeFormat("en-KE", { day: "numeric", timeZone: TZ }).format(t),
    month: new Intl.DateTimeFormat("en-KE", { month: "short", timeZone: TZ }).format(t).toUpperCase(),
    weekday: new Intl.DateTimeFormat("en-KE", { weekday: "short", timeZone: TZ }).format(t),
    time: new Intl.DateTimeFormat("en-KE", { hour: "numeric", minute: "2-digit", timeZone: TZ }).format(t),
  };
}

/** "Sat, 3 Jan, 10:00 AM" in Nairobi time. */
export function formatEventWhen(iso?: string): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("en-KE", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  }).format(d);
}

export function eventPlace(e: PublicEventCard): string {
  if (e.isOnline) return "Online";
  return [e.locationName, e.city].filter(Boolean).join(", ");
}

export function eventPriceLabel(e: PublicEventCard): string {
  if (e.isFree || !e.priceCents) return "Free";
  return `From ${e.currency || "KES"} ${(e.priceCents / 100).toLocaleString("en-KE")}`;
}

function Icon({ d, className = "h-3.5 w-3.5" }: { d: string; className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} />
    </svg>
  );
}
const ICON_CAL = "M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z";
const ICON_PIN = "M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z";

/** Cover image, or a branded gradient with the event's initial when there is no picture. */
export function EventCover({ src, title, className }: { src?: string; title: string; className: string }) {
  if (src) return <img src={src} alt="" loading="lazy" className={className + " object-cover"} />;
  return (
    <div aria-hidden className={className + " flex items-center justify-center bg-gradient-to-br from-indigo-600 via-violet-600 to-rose-500"}>
      <span className="text-4xl font-extrabold text-white/90">{(title || "E").charAt(0).toUpperCase()}</span>
    </div>
  );
}

/** Standard grid card: image, date, title, place, price and one clear action. */
export function EventDiscoveryCard({ event, className = "" }: { event: PublicEventCard; className?: string }) {
  const d = eventDateParts(event.startsAt);
  const place = eventPlace(event);
  return (
    <article className={"group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:ring-indigo-200 " + className}>
      <Link to="/event/$slug" params={{ slug: event.slug }} className="flex h-full flex-col no-underline">
        <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
          <EventCover src={event.coverImage} title={event.title} className="h-full w-full transition duration-500 group-hover:scale-105" />
          {d ? (
            <div className="absolute left-2.5 top-2.5 w-11 rounded-xl bg-white/95 py-1 text-center shadow-md">
              <span className="block text-[9px] font-extrabold tracking-widest text-rose-600">{d.month}</span>
              <span className="block text-lg font-extrabold leading-none text-slate-900">{d.day}</span>
            </div>
          ) : null}
          {event.isFeatured ? (
            <span className="absolute right-2.5 top-2.5 rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-slate-950 shadow">Featured</span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-3.5 sm:p-4">
          {event.category ? <p className="text-[11px] font-bold uppercase tracking-wider text-indigo-600">{event.category}</p> : null}
          <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-indigo-700 sm:text-base">{event.title}</h3>
          <div className="mt-2.5 space-y-1 text-xs text-slate-500">
            <p className="flex items-center gap-1.5">
              <Icon d={ICON_CAL} className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              <span className="truncate">{formatEventWhen(event.startsAt) || "Date to be confirmed"}</span>
            </p>
            {place ? (
              <p className="flex items-center gap-1.5">
                <Icon d={ICON_PIN} className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <span className="truncate">{place}</span>
              </p>
            ) : null}
          </div>
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-100 pt-3 mt-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-slate-900">{eventPriceLabel(event)}</p>
              {event.registrationCount ? <p className="text-[11px] text-slate-500">{event.registrationCount.toLocaleString()} registered</p> : null}
            </div>
            <span className="shrink-0 rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white transition group-hover:bg-indigo-700">View event</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

/** Large dark tile for the featured event and for "feature" showcase sections. */
export function EventFeatureTile({ event, className = "", badge = "Featured" }: { event: PublicEventCard; className?: string; badge?: string }) {
  const d = eventDateParts(event.startsAt);
  const place = eventPlace(event);
  const free = event.isFree || !event.priceCents;
  return (
    <Link
      to="/event/$slug"
      params={{ slug: event.slug }}
      className={"group relative block min-h-[280px] overflow-hidden rounded-3xl bg-slate-900 text-white no-underline shadow-xl sm:min-h-[340px] " + className}
    >
      <EventCover src={event.coverImage} title={event.title} className="absolute inset-0 h-full w-full transition duration-700 group-hover:scale-[1.03]" />
      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/60 to-slate-900/10" />
      {d ? (
        <div className="absolute left-4 top-4 w-12 rounded-2xl bg-white/95 py-1.5 text-center shadow-lg sm:left-6 sm:top-6">
          <span className="block text-[10px] font-extrabold tracking-widest text-rose-600">{d.month}</span>
          <span className="block text-xl font-extrabold leading-none text-slate-900">{d.day}</span>
        </div>
      ) : null}
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
        <div className="flex flex-wrap gap-2">
          <span className="rounded-full bg-amber-400 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-950">{badge}</span>
          {event.category ? <span className="rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-semibold backdrop-blur">{event.category}</span> : null}
        </div>
        <h3 className="mt-3 line-clamp-2 text-xl font-extrabold leading-tight sm:text-3xl">{event.title}</h3>
        <p className="mt-2 line-clamp-1 text-xs text-slate-200 sm:text-sm">
          {formatEventWhen(event.startsAt)}
          {place ? ` · ${place}` : ""}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-white px-4 py-2 text-xs font-bold text-slate-900 transition group-hover:bg-amber-300 sm:text-sm">
            {free ? "Register free" : "Get tickets"}
          </span>
          <span className="text-sm font-bold text-amber-300">{eventPriceLabel(event)}</span>
        </div>
      </div>
    </Link>
  );
}

/** Compact row: thumbnail, date, title, place and price. Used in lists and beside feature tiles. */
export function EventListRow({ event }: { event: PublicEventCard }) {
  const d = eventDateParts(event.startsAt);
  const place = eventPlace(event);
  return (
    <Link
      to="/event/$slug"
      params={{ slug: event.slug }}
      className="group flex items-center gap-3 rounded-2xl bg-white p-2.5 no-underline ring-1 ring-slate-200/80 transition hover:shadow-md hover:ring-indigo-200 sm:p-3"
    >
      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-20 sm:w-20">
        <EventCover src={event.coverImage} title={event.title} className="h-full w-full" />
      </div>
      <div className="min-w-0 flex-1">
        {d ? <p className="text-[11px] font-bold uppercase tracking-wide text-rose-600">{d.weekday}, {d.day} {d.month}</p> : null}
        <p className="line-clamp-2 text-sm font-bold leading-snug text-slate-900 group-hover:text-indigo-700">{event.title}</p>
        {place ? <p className="mt-0.5 truncate text-xs text-slate-500">{place}</p> : null}
      </div>
      <span className="shrink-0 text-right text-xs font-bold text-indigo-700">{eventPriceLabel(event)}</span>
    </Link>
  );
}
