import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { FollowButton } from "@/components/follow-button";
import { communityDetailFn, similarCommunitiesFn } from "@/lib/news/community-directory-function";

export const Route = createFileRoute("/communities/$slug")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: CommunityPage,
});

function CommunityPage() {
  const { chrome, today } = Route.useLoaderData();
  const { slug } = Route.useParams();
  const [data, setData] = useState<any>(null);
  const [missing, setMissing] = useState(false);
  const [similar, setSimilar] = useState<any[]>([]);

  useEffect(() => {
    setMissing(false);
    communityDetailFn({ data: { slug } })
      .then((r: any) => {
        if (!r) { setMissing(true); return; }
        setData(r);
        return similarCommunitiesFn({ data: { communityId: r.community.id } }).then((s: any) => setSimilar(Array.isArray(s) ? s : []));
      })
      .catch(() => setMissing(true));
  }, [slug]);

  return (
    <SiteFrame chrome={chrome} today={today}>
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        {missing ? (
          <div>
            <h1 className="font-serif text-3xl text-[#07152D]">This community is not available</h1>
            <Link to="/communities" className="mt-3 inline-block text-sm font-semibold text-[#176BFF] underline">Back to communities</Link>
          </div>
        ) : null}
        {data ? (
          <>
            <header className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-[#176BFF]">
                {data.community.kind === "location" ? data.community.locationName || "Place" : data.community.categoryName || "Topic"}
              </p>
              <h1 className="font-serif text-4xl text-[#07152D]">{data.community.name}</h1>
              {data.community.description ? <p className="text-[15px] text-slate-600">{data.community.description}</p> : null}
              <p className="text-sm text-slate-500">{data.community.followers} following</p>
              <FollowButton communityId={data.community.id} />
            </header>

            <section className="space-y-3">
              <h2 className="font-serif text-2xl text-[#07152D]">Updates</h2>
              {data.updates.length ? data.updates.map((u: any) => (
                <Link key={u.id} to="/community/updates/$id" params={{ id: u.id }}
                  className="block rounded-xl border border-slate-200 bg-white p-4 no-underline hover:border-slate-400">
                  <p className="text-[15px] text-[#07152D]">{u.excerpt}</p>
                  <p className="mt-2 text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</p>
                </Link>
              )) : <p className="text-sm text-slate-500">No updates yet.</p>}
            </section>

            {similar.length ? (
              <section className="space-y-3">
                <h2 className="font-serif text-2xl text-[#07152D]">Communities you may like</h2>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {similar.map((c) => (
                    <li key={c.id}>
                      <Link to="/communities/$slug" params={{ slug: c.slug }} className="block rounded-xl border border-slate-200 bg-white p-3 no-underline">
                        <p className="font-semibold text-[#07152D]">{c.name}</p>
                        <p className="text-xs text-slate-500">{c.followers} following</p>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </>
        ) : null}
      </div>
    </SiteFrame>
  );
}
