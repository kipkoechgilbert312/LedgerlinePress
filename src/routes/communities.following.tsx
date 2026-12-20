import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { followingFeedFn, myFollowsFn } from "@/lib/news/community-directory-function";

export const Route = createFileRoute("/communities/following")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: FollowingPage,
});

function FollowingPage() {
  const { chrome, today } = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  const [items, setItems] = useState<any[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [follows, setFollows] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  async function loadPage(cursor = "") {
    const r: any = await followingFeedFn({ data: { cursor } });
    setItems((prev) => (cursor ? [...prev, ...r.items] : r.items));
    setNext(r.next);
  }

  useEffect(() => {
    if (!user) return;
    void loadPage().finally(() => setLoaded(true));
    void myFollowsFn().then((r: any) => setFollows(Array.isArray(r) ? r : [])).catch(() => setFollows([]));
  }, [user?.id]);

  if (isPending) return <SiteFrame chrome={chrome} today={today}><p className="p-8 text-sm text-slate-500">Loading…</p></SiteFrame>;
  if (!user) return <RedirectToSignIn />;

  return (
    <SiteFrame chrome={chrome} today={today}>
      <div className="mx-auto max-w-3xl space-y-8 px-4 py-8">
        <div>
          <h1 className="font-serif text-4xl text-[#07152D]">Following</h1>
          <p className="mt-2 text-sm text-slate-500">New updates from the communities you follow.</p>
        </div>

        {follows.length ? (
          <ul className="flex flex-wrap gap-2">
            {follows.map((c) => (
              <li key={c.id}>
                <Link to="/communities/$slug" params={{ slug: c.slug }} className="rounded-full border border-slate-300 px-3 py-1 text-sm no-underline">{c.name}</Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-500">You are not following any communities yet. <Link to="/communities" className="font-semibold text-[#176BFF] underline">Browse communities</Link>.</p>
        )}

        {loaded && !items.length && follows.length ? <p className="text-sm text-slate-500">No updates from your communities yet.</p> : null}
        <ul className="space-y-3">
          {items.map((u) => (
            <li key={u.id}>
              <Link to="/community/updates/$id" params={{ id: u.id }} className="block rounded-xl border border-slate-200 bg-white p-4 no-underline hover:border-slate-400">
                <p className="text-xs font-semibold uppercase tracking-wide text-[#176BFF]">{u.communityName}</p>
                <p className="mt-1 text-[15px] text-[#07152D]">{u.excerpt}</p>
                <p className="mt-2 text-xs text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</p>
              </Link>
            </li>
          ))}
        </ul>
        {next ? (
          <button type="button" className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold" onClick={() => void loadPage(next)}>Load more</button>
        ) : null}
      </div>
    </SiteFrame>
  );
}
