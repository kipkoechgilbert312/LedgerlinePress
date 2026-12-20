/**
 * BizConnect public directory — listings only. Programme info under Me.
 */
import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, listDirectoryFn, listHubCategoriesFn } from "@/lib/news/api-functions";
import { HubCategoryBar } from "@/components/hub-category-bar";
import { PageAd } from "@/components/page-ad";
import { inputClass } from "@/components/ui";

export const Route = createFileRoute("/directory/")({
  loader: async () => {
    const [home, data, cats] = await Promise.all([
      getHome(),
      listDirectoryFn({ data: {} }).catch(() => ({ listings: [] })),
      listHubCategoriesFn({ data: { hubKey: "directory" } }).catch(() => []),
    ]);
    return {
      chrome: home.chrome,
      listings: data.listings || [],
      hubCats: Array.isArray(cats) ? cats : [],
    };
  },
  head: () => ({
    meta: [
      { title: "BizConnect · Business directory · LedgerlinePress" },
      { name: "description", content: "Browse local businesses on BizConnect." },
    ],
  }),
  component: DirectoryFeed,
});

function DirectoryFeed() {
  const { chrome, listings: initial, hubCats } = Route.useLoaderData();
  const [listings, setListings] = useState(initial || []);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");

  async function search(nextCat = cat) {
    const r = await listDirectoryFn({ data: { q: q || undefined } }).catch(() => ({ listings: [] }));
    let list = r.listings || [];
    if (nextCat) {
      list = list.filter((b: any) =>
        String(b.category || "").toLowerCase().includes(nextCat.toLowerCase()),
      );
    }
    setListings(list);
  }

  const visible = cat
    ? (listings || []).filter((b: any) =>
        String(b.category || "").toLowerCase().includes(cat.toLowerCase()),
      )
    : listings || [];

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl text-ink sm:text-3xl">BizConnect</h1>
            <p className="text-sm text-mute">Business directory</p>
          </div>
          <div className="flex gap-2">
            <input
              className={inputClass + " rounded-full"}
              placeholder="Search businesses…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button
              type="button"
              className="rounded-full bg-sky-800 px-4 py-2 text-sm font-semibold text-white"
              onClick={() => void search()}
            >
              Search
            </button>
          </div>
        </div>
        <div className="mt-4">
          <HubCategoryBar
            categories={hubCats.map((c: any) => ({ slug: c.slug, name: c.name }))}
            active={cat}
            onSelect={(s) => {
              setCat(s);
              void search(s);
            }}
          />
        </div>
        <PageAd pageKey="directory" className="my-4" />
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((b: any) => (
            <article key={b.id} className="rounded-2xl border border-sky-100 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold text-ink">{b.name}</h2>
                {b.verified ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    Verified
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-mute">
                {b.category} · {b.city}
              </p>
              <p className="mt-2 line-clamp-3 text-sm text-slate-700">{b.summary}</p>
              {b.phone ? (
                <a href={`tel:${b.phone}`} className="mt-3 inline-block text-sm font-semibold text-sky-800">
                  {b.phone}
                </a>
              ) : null}
            </article>
          ))}
          {!visible.length ? (
            <p className="col-span-full rounded-2xl border border-dashed border-sky-200 py-16 text-center text-sm text-mute">
              No businesses listed yet.
            </p>
          ) : null}
        </div>
      </div>
    </SiteFrame>
  );
}
