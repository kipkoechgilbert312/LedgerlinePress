import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { bookmarksFn } from "@/lib/news/api-functions";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/bookmarks")({
  loader: async () => {
    const { getHome } = await import("@/lib/news/api-functions");
    const home = await getHome();
    return { chrome: home.chrome, today: home.today };
  },
  component: BookmarksPage,
});

function BookmarksPage() {
  const { chrome, today } = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  const [items, setItems] = useState<Awaited<ReturnType<typeof bookmarksFn>>>([]);

  useEffect(() => {
    if (!user) return;
    void bookmarksFn().then(setItems).catch(() => setItems([]));
  }, [user?.id]);

  if (isPending) return <SiteFrame><p className="p-8 text-sm text-mute">Loading…</p></SiteFrame>;
  if (!user) return <RedirectToSignIn />;

  return (
    <SiteFrame chrome={chrome} today={today}>
      <h1 className="font-serif text-4xl">Saved stories</h1>
      <p className="mt-2 text-sm text-mute">Articles you bookmarked for later.</p>
      <ul className="mt-8 divide-y divide-line border-y border-line">
        {items.length === 0 ? <li className="py-4 text-sm text-mute">No bookmarks yet.</li> : null}
        {items.map((b) => (
          <li key={b.id} className="py-3">
            <Link to="/story/$slug" params={{ slug: b.slug }} className="font-serif text-xl hover:text-claret">
              {b.title}
            </Link>
            <p className="text-sm text-mute">{b.authorName} · {b.category} · {b.views} views</p>
            {b.dek ? <p className="mt-1 text-sm">{b.dek}</p> : null}
          </li>
        ))}
      </ul>
    </SiteFrame>
  );
}
