/**
 * Admin-managed event sections (the "events_sections" copy). Each line is
 * "Title ; rule ; layout". The rules and the admin configuration are unchanged; only the
 * presentation is new: a feature tile with a list beside it, a swipeable row, a card grid
 * or a compact list, chosen by the layout name.
 */
import { useCopy } from "@/lib/site-copy";
import {
  EventDiscoveryCard,
  EventFeatureTile,
  EventListRow,
  type PublicEventCard,
} from "@/components/event-card";

type Layout = "feature" | "carousel" | "grid" | "list";

const FEATURE_KINDS = new Set(["hero", "spotlight", "poster", "magazine", "midnight", "banner"]);
const CAROUSEL_KINDS = new Set(["flyer", "film", "chips", "ribbon", "timeline", "snap", "bubbles", "zigzag"]);
const LIST_KINDS = new Set(["list", "ranked", "stack", "ticket", "outline"]);

function layoutFor(kind: string): Layout {
  if (FEATURE_KINDS.has(kind)) return "feature";
  if (CAROUSEL_KINDS.has(kind)) return "carousel";
  if (LIST_KINDS.has(kind)) return "list";
  return "grid";
}

function matches(e: any, rule: string) {
  const t = Date.parse(e.startsAt || "");
  const days = (t - Date.now()) / 864e5;
  const d = new Date(t);
  const paid = !e.isFree && e.priceCents > 0;
  if (rule === "today") return d.toDateString() === new Date().toDateString();
  if (rule === "week") return days >= 0 && days <= 7;
  if (rule === "month") return days >= 0 && days <= 31;
  if (rule === "soon") return days >= 0;
  if (rule === "popular") return (e.registrationCount || 0) > 0;
  if (rule === "featured") return !!e.isFeatured;
  if (rule === "sponsored") return !!e.isSponsored;
  if (rule === "free") return !paid;
  if (rule === "paid") return paid;
  if (rule === "cheap") return paid && e.priceCents <= 100000;
  if (rule === "premium") return e.priceCents > 100000;
  if (rule === "online") return !!e.isOnline;
  if (rule === "inperson") return !e.isOnline;
  if (rule === "weekend") return days >= 0 && days <= 7 && [0, 6].includes(d.getDay());
  if (rule === "evening") return d.getHours() >= 17;
  return String(e.category || "").toLowerCase().includes(rule.toLowerCase());
}

function SectionHeading({ id, title, count }: { id: string; title: string; count: number }) {
  return (
    <div className="mb-4">
      <span aria-hidden className="mb-2 block h-1 w-10 rounded-full bg-indigo-600" />
      <h2 id={id} className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">{title}</h2>
      <p className="mt-0.5 text-xs text-slate-500">{count} {count === 1 ? "event" : "events"}</p>
    </div>
  );
}

function FeatureLayout({ events }: { events: PublicEventCard[] }) {
  const [lead, ...rest] = events;
  const side = rest.slice(0, 3);
  const more = rest.slice(3);
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <EventFeatureTile event={lead} className={side.length ? "md:col-span-2 md:min-h-[360px]" : "md:col-span-3"} badge={lead.isFeatured ? "Featured" : "Top pick"} />
        {side.length ? (
          <div className="flex flex-col gap-3 md:col-span-1">
            {side.map((e) => <EventListRow key={e.id} event={e} />)}
          </div>
        ) : null}
      </div>
      {more.length ? (
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {more.map((e) => <EventDiscoveryCard key={e.id} event={e} />)}
        </div>
      ) : null}
    </>
  );
}

function CarouselLayout({ events }: { events: PublicEventCard[] }) {
  return (
    <div className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:gap-4 sm:px-0">
      {events.map((e) => (
        <div key={e.id} className="w-[78%] shrink-0 snap-start sm:w-72">
          <EventDiscoveryCard event={e} />
        </div>
      ))}
    </div>
  );
}

function GridLayout({ events }: { events: PublicEventCard[] }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      {events.map((e) => <EventDiscoveryCard key={e.id} event={e} />)}
    </div>
  );
}

function ListLayout({ events }: { events: PublicEventCard[] }) {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {events.map((e) => <EventListRow key={e.id} event={e} />)}
    </div>
  );
}

/** Admin-managed event sections; a section appears only when it has events. */
export function EventShowcase({ events }: { events: any[] }) {
  const copy = useCopy();
  return (
    <div className="space-y-12">
      {copy.events_sections.split("\n").map((line, n) => {
        const [title, rule, kind = "cards"] = line.split(";").map((x) => x.trim());
        if (!title || !rule) return null;
        const found: PublicEventCard[] = events
          .filter((e) => matches(e, rule))
          .sort((a, b) => (rule === "popular" ? (b.registrationCount || 0) - (a.registrationCount || 0) : Date.parse(a.startsAt || "") - Date.parse(b.startsAt || "")))
          .slice(0, 8);
        if (!found.length) return null;
        const layout = layoutFor(kind);
        const id = `events-section-${n}`;
        return (
          <section key={n} aria-labelledby={id} className="scroll-mt-24">
            <SectionHeading id={id} title={title} count={found.length} />
            {layout === "feature" ? <FeatureLayout events={found} /> : null}
            {layout === "carousel" ? <CarouselLayout events={found} /> : null}
            {layout === "grid" ? <GridLayout events={found} /> : null}
            {layout === "list" ? <ListLayout events={found} /> : null}
          </section>
        );
      })}
    </div>
  );
}
