import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { communitiesListFn } from "@/lib/news/community-directory-function";

export const Route = createFileRoute("/communities/")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: CommunitiesPage,
});

function CommunitiesPage() {
  const { chrome, today } = Route.useLoaderData();
  const [kind, setKind] = useState("");
  const [items, setItems] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(false);
    communitiesListFn({ data: { kind } })
      .then((r: any) => setItems(Array.isArray(r) ? r : []))
      .catch(() => setItems([]))
      .finally(() => setLoaded(true));
  }, [kind]);

  return (
    <SiteFrame chrome={chrome} today={today}>
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-4xl text-[#07152D]">Communities</h1>
            <p className="mt-2 text-sm text-slate-500">Interest and place communities you can follow.</p>
          </div>
          <Link to="/communities/following" className="text-sm font-semibold text-[#176BFF] underline">Your following feed</Link>
        </div>
        <div className="flex gap-2">
          {[["", "All"], ["interest", "Topics"], ["location", "Places"]].map(([v, l]) => (
            <button key={v || "all"} type="button" aria-pressed={kind === v} onClick={() => setKind(v)}
              className={"rounded-full px-3 py-1 text-xs font-semibold " + (kind === v ? "bg-slate-900 text-white" : "border border-slate-300 text-ink")}>{l}</button>
          ))}
        </div>
        {loaded && !items.length ? <p className="text-sm text-slate-500">No communities yet.</p> : null}
        <ul className="grid gap-3 sm:grid-cols-2">
          {items.map((c) => (
            <li key={c.id}>
              <Link to="/communities/$slug" params={{ slug: c.slug }} className="block rounded-xl border border-slate-200 bg-white p-4 no-underline hover:border-slate-400">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#176BFF]">{c.kind === "location" ? c.locationName || "Place" : c.categoryName || "Topic"}</p>
                <p className="mt-1 font-serif text-xl text-[#07152D]">{c.name}</p>
                {c.description ? <p className="mt-1 line-clamp-2 text-sm text-slate-500">{c.description}</p> : null}
                <p className="mt-2 text-xs text-slate-500">{c.followers} following</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </SiteFrame>
  );
}
