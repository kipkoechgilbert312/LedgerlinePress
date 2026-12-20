import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getAllFeatureTermsFn } from "@/lib/news/api-functions";

export const Route = createFileRoute("/how-it-works/")({
  loader: async () => {
    const [home, all] = await Promise.all([getHome(), getAllFeatureTermsFn()]);
    return { chrome: home.chrome, terms: all.terms };
  },
  head: () => ({
    meta: [
      { title: "How it works · Ledgerline" },
      { name: "description", content: "Learn how each Ledgerline feature works." },
    ],
  }),
  component: HowIndex,
});

function HowIndex() {
  const { chrome, terms } = Route.useLoaderData();
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-3 py-8">
        <h1 className="font-serif text-3xl text-claret">How it works</h1>
        <p className="mt-2 text-sm text-mute">Clear guides for every feature. LedgerlinePress can update these anytime.</p>
        <p className="mt-4 rounded-xl border border-claret/30 bg-claret/5 p-4 text-sm">
          Pick a guide below, read how it works, then{" "}
          <Link to="/join" className="font-semibold text-claret underline">register</Link>
          {" "}or{" "}
          <Link to="/login" className="font-semibold text-claret underline">sign in</Link>
          {" "}to continue with that service.
        </p>
        <ul className="mt-6 space-y-3">
          {(terms || []).map((t: any) => (
            <li key={t.feature_key} className="rounded-xl border border-line bg-card p-4">
              <Link to="/how-it-works/$key" params={{ key: t.feature_key }} className="font-semibold text-claret">
                {t.title}
              </Link>
              {t.summary ? <p className="mt-1 text-sm text-mute">{t.summary}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    </SiteFrame>
  );
}
