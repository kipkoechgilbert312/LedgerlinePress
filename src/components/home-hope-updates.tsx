import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { listHopeHomeFn } from "@/lib/news/hope-stories-function";
import { HopeSocialBar } from "@/components/hope-social-bar";
import { ManagedAd } from "@/components/managed-ad";

type Params = { sort?: string; category?: string; seekingHelp?: boolean; verifiedOnly?: boolean; limit?: number };

/** Every way to read the homepage Hope updates. Each term is a server-side sort or filter, not a client guess. */
const TERMS: { key: string; label: string; params: Params }[] = [
  { key: "most_viewed", label: "Most viewed", params: { sort: "most_viewed" } },
  { key: "most_loved", label: "Most loved", params: { sort: "most_loved" } },
  { key: "most_shared", label: "Most shared", params: { sort: "most_shared" } },
  { key: "most_discussed", label: "Most discussed", params: { sort: "most_discussed" } },
  { key: "you_may_like", label: "You may like", params: { sort: "you_may_like" } },
  { key: "trending", label: "Trending", params: { sort: "trending" } },
  { key: "latest", label: "Latest", params: { sort: "latest" } },
  { key: "editors_pick", label: "Editor\u2019s picks", params: { sort: "editors_pick" } },
  { key: "seeking", label: "Seeking help", params: { sort: "latest", seekingHelp: true } },
  { key: "verified", label: "Verified voices", params: { sort: "latest", verifiedOnly: true } },
  { key: "assistance", label: "Assistance", params: { sort: "latest", category: "assistance" } },
  { key: "survival", label: "Survival", params: { sort: "latest", category: "survival" } },
  { key: "medical", label: "Medical", params: { sort: "latest", category: "medical" } },
  { key: "education", label: "Education", params: { sort: "latest", category: "education" } },
  { key: "community", label: "Community", params: { sort: "latest", category: "community" } },
];

const CATEGORY_LABEL: Record<string, string> = {
  assistance: "Assistance", survival: "Survival", medical: "Medical", education: "Education", community: "Community", other: "Other",
};

function ago(iso: string): string {
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return "";
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 60) return `${Math.max(1, m)}m ago`;
  if (m < 1440) return `${Math.round(m / 60)}h ago`;
  return `${Math.round(m / 1440)}d ago`;
}

function Meta({ s }: { s: any }) {
  return (
    <p className="mt-2 flex flex-wrap items-center gap-x-2 text-xs text-slate-500">
      <span className="font-semibold uppercase tracking-wide text-rose-800">{CATEGORY_LABEL[s.category] || "Hope"}</span>
      {s.locationName ? <span>· {s.locationName}</span> : null}
      <span>· {ago(s.publishedAt || s.createdAt)}</span>
      <span>· {s.authorName}{s.authorVerified ? " ✓" : ""}</span>
    </p>
  );
}

export function HomeHopeUpdates() {
  const [term, setTerm] = useState("most_viewed");
  const [stories, setStories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    const active = TERMS.find((t) => t.key === term) || TERMS[0];
    setLoading(true);
    setErr("");
    listHopeHomeFn({ data: { ...active.params, limit: 12 } })
      .then((r: any) => { if (!cancelled) setStories(Array.isArray(r?.stories) ? r.stories : []); })
      .catch((e: any) => { if (!cancelled) setErr(e?.message || "Could not load Hope stories."); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [term]);

  if (!loading && !err && stories.length === 0 && term === "most_viewed") return null;

  const [lead, ...rest] = stories;

  return (
    <section aria-labelledby="home-hope" className="bg-[#fbf7f6] py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-rose-800">Hope stories</p>
            <h2 id="home-hope" className="mt-1 font-serif text-3xl font-semibold text-[#2a1518] sm:text-4xl">
              People who help, and the people they help
            </h2>
          </div>
          <Link to="/hope" className="text-sm font-semibold text-rose-800 no-underline hover:underline">All Hope stories →</Link>
        </div>

        <div role="tablist" aria-label="Choose how to read Hope stories" className="mt-6 -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {TERMS.map((t) => (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={term === t.key}
              onClick={() => setTerm(t.key)}
              className={
                "shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition " +
                (term === t.key ? "bg-[#2a1518] text-white" : "border border-rose-200 bg-white text-[#2a1518] hover:border-rose-700")
              }
            >
              {t.label}
            </button>
          ))}
        </div>

        {err ? <p role="alert" className="mt-6 text-sm text-red-800">{err}</p> : null}
        {loading ? <p className="mt-8 text-sm text-slate-500">Loading stories…</p> : null}
        {!loading && !err && stories.length === 0 ? <p className="mt-8 text-sm text-slate-500">No stories in this view yet.</p> : null}

        {!loading && lead ? (
          <div className="mt-8 grid gap-6 lg:grid-cols-5">
            <article className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_40px_rgba(42,21,24,0.08)] ring-1 ring-rose-100 lg:col-span-3">
              <Link to="/hope/$id" params={{ id: lead.id }} className="group block no-underline">
                {lead.images?.[0]?.url ? (
                  <img src={lead.images[0].url} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover transition duration-500 group-hover:scale-[1.02]" />
                ) : (
                  <div className="aspect-[16/9] w-full bg-gradient-to-br from-rose-100 to-amber-50" />
                )}
                <div className="p-6">
                  <h3 className="font-serif text-2xl font-semibold leading-snug text-[#2a1518] group-hover:text-rose-800">{lead.title}</h3>
                  <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-slate-600">{lead.body}</p>
                  <Meta s={lead} />
                </div>
              </Link>
              <div className="border-t border-rose-100 px-4 py-2"><HopeSocialBar story={lead} /></div>
            </article>

            <div className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-1">
              {rest.slice(0, 4).map((s) => (
                <article key={s.id} className="flex gap-4 rounded-2xl bg-white p-3 ring-1 ring-rose-100">
                  <Link to="/hope/$id" params={{ id: s.id }} className="group flex min-w-0 flex-1 gap-3 no-underline">
                    {s.images?.[0]?.url ? (
                      <img src={s.images[0].url} alt="" loading="lazy" className="h-20 w-24 shrink-0 rounded-xl object-cover" />
                    ) : (
                      <div className="h-20 w-24 shrink-0 rounded-xl bg-gradient-to-br from-rose-100 to-amber-50" />
                    )}
                    <div className="min-w-0">
                      <h3 className="line-clamp-2 font-serif text-[15px] font-semibold leading-snug text-[#2a1518] group-hover:text-rose-800">{s.title}</h3>
                      <Meta s={s} />
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        <ManagedAd slot="hope.between_1" />
        {!loading && rest.length > 4 ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {rest.slice(4).map((s) => (
              <article key={s.id} className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-rose-100">
                <Link to="/hope/$id" params={{ id: s.id }} className="group block no-underline">
                  {s.images?.[0]?.url ? (
                    <img src={s.images[0].url} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover" />
                  ) : (
                    <div className="aspect-[4/3] w-full bg-gradient-to-br from-rose-100 to-amber-50" />
                  )}
                  <div className="p-4">
                    <h3 className="line-clamp-2 font-serif text-lg font-semibold leading-snug text-[#2a1518] group-hover:text-rose-800">{s.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">{s.body}</p>
                    <Meta s={s} />
                  </div>
                </Link>
                <div className="mt-auto border-t border-rose-100 px-3 py-1.5"><HopeSocialBar story={s} /></div>
              </article>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}
