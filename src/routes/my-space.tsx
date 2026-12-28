/**
 * My Space (decision 4): the page behind the contextual bottom-bar tab. It lists
 * every role the reader holds, so no one is forced into a single role. Signed-out
 * visitors see a sign-in prompt. Explore stays available to everyone.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getMySpaceRolesFn } from "@/lib/news/listing-ranked-function";
import { mySpaceList, type SpaceDestination } from "@/lib/news/my-space";

export const Route = createFileRoute("/my-space")({
  head: () => ({ meta: [{ title: "My Space · LedgerlinePress" }, { name: "robots", content: "noindex" }] }),
  component: MySpace,
});

function MySpace() {
  const { user, isPending } = useCurrentUserState();
  const [roles, setRoles] = useState<string[] | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      setRoles([]);
      return;
    }
    let cancelled = false;
    getMySpaceRolesFn()
      .then((r: any) => {
        if (!cancelled) setRoles(Array.isArray(r) ? r : []);
      })
      .catch(() => {
        if (!cancelled) setRoles([]);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, isPending]);

  const list: SpaceDestination[] = roles ? mySpaceList(roles) : [];

  return (
    <SiteFrame>
      <main className="mx-auto max-w-[900px] px-3 py-6 sm:px-5">
        <h1 className="font-serif text-3xl font-bold">My Space</h1>
        {!user && !isPending ? (
          <p className="mt-3 text-sm text-neutral-700">
            <Link to="/login" className="font-semibold text-rose-700 underline">Sign in</Link> to see your saved items, stories, jobs and events in one place.
          </p>
        ) : null}
        {user && roles && list.length ? (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {list.map((d) => (
              <li key={d.role}>
                <Link to={d.href as any} className="block h-full rounded-2xl border border-neutral-200 bg-white p-4 no-underline shadow-sm hover:border-rose-400">
                  <span className="block text-xs font-bold uppercase tracking-wide text-neutral-500">{d.role}</span>
                  <span className="mt-1 block font-serif text-base font-bold text-neutral-900">{d.label}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
        <p className="mt-8 text-sm text-neutral-700">
          Every service stays available to everyone in{" "}
          <Link to="/explore-services" className="font-semibold text-rose-700 underline">Explore</Link>.
        </p>
      </main>
    </SiteFrame>
  );
}
