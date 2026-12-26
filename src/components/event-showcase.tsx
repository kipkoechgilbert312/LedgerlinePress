import { Link } from "@tanstack/react-router";
import { useCopy } from "@/lib/site-copy";
import { STYLES } from "@/components/job-showcase";

const EXTRA: Record<string, [string, string, string]> = {
  poster: ["grid grid-cols-2 gap-3 sm:grid-cols-4", "overflow-hidden rounded-2xl bg-slate-900 pb-3 text-white [&_span]:px-3", ""],
  spotlight: ["grid gap-4", "overflow-hidden rounded-3xl bg-white pb-4 shadow-2xl [&_span]:px-4", ""],
  flyer: ["flex gap-4 overflow-x-auto pb-4", "w-56 shrink-0 -rotate-1 overflow-hidden rounded-xl border-4 border-white bg-amber-100 pb-3 shadow-xl even:rotate-1 [&_span]:px-3", ""],
  film: ["flex gap-1 overflow-x-auto rounded-2xl bg-black p-2", "w-44 shrink-0 overflow-hidden bg-slate-800 pb-2 text-white [&_span]:px-2", ""],
};
const ALL = { ...STYLES, ...EXTRA };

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

/** Admin-managed event sections; a section appears only when it has events. */
export function EventShowcase({ events }: { events: any[] }) {
  const copy = useCopy();
  return (
    <>
      {copy.events_sections.split("\n").map((line, n) => {
        const [title, rule, kind = "cards"] = line.split(";").map((x) => x.trim());
        if (!title || !rule) return null;
        const found = events
          .filter((e) => matches(e, rule))
          .sort((a, b) => (rule === "popular" ? (b.registrationCount || 0) - (a.registrationCount || 0) : Date.parse(a.startsAt || "") - Date.parse(b.startsAt || "")))
          .slice(0, 6);
        if (!found.length) return null;
        const [list, item, first] = ALL[kind] || ALL.cards;
        return (
          <section key={n} className="mb-10">
            <h2 className="mb-4 text-2xl font-bold">{title}</h2>
            <ul className={list}>
              {found.map((e, i) => (
                <li key={e.id} className={item + (i === 0 ? " " + first : "")}>
                  <Link to="/event/$slug" params={{ slug: e.slug }} className="block no-underline">
                    {kind in EXTRA && e.coverImage ? <img src={e.coverImage} alt="" loading="lazy" className="mb-2 aspect-[4/3] w-full object-cover" /> : null}
                    <span className="block font-bold">{e.title}</span>
                    <span className="block text-sm opacity-75">
                      {e.startsAt ? new Date(e.startsAt).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" }) : ""}
                      {e.isOnline ? ", Online" : e.city ? ", " + e.city : ""}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
