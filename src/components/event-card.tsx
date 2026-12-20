/**
 * Premium public event discovery card (Upcoming Events style).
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

function formatWhen(iso?: string) {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return String(iso).slice(0, 16);
  }
}

function priceLabel(e: PublicEventCard) {
  if (e.isFree || !e.priceCents) return "Free";
  const cur = e.currency || "KES";
  return `${cur} ${(e.priceCents / 100).toLocaleString()}`;
}

export function EventDiscoveryCard({ event }: { event: PublicEventCard }) {
  const place = event.isOnline ? "Online" : [event.locationName, event.city].filter(Boolean).join(", ") || event.city || "";
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to="/event/$slug" params={{ slug: event.slug }} className="flex h-full flex-col no-underline">
        <div className="relative aspect-[16/10] bg-slate-100">
          {event.coverImage ? (
            <img src={event.coverImage} alt="" className="h-full w-full object-cover" loading="lazy" />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-700 text-sm text-white/80">
              Event
            </div>
          )}
          {event.category ? (
            <span className="absolute left-2 top-2 rounded-md bg-sky-500/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
              {event.category}
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-3.5">
          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900 group-hover:text-indigo-800">
            {event.title}
          </h3>
          <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
            <span aria-hidden>📅</span>
            {formatWhen(event.startsAt) || "Date TBC"}
          </p>
          {place ? (
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <span aria-hidden>📍</span>
              <span className="line-clamp-1">{place}</span>
            </p>
          ) : null}
          <div className="mt-auto flex items-center justify-between gap-2 border-t border-slate-50 pt-3 mt-3">
            <span className="text-[11px] text-slate-400">
              {event.registrationCount
                ? `${event.registrationCount.toLocaleString()} registered`
                : "Open"}
            </span>
            <span className="text-sm font-bold text-indigo-700">{priceLabel(event)}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
