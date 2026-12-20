import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, listCareerPositionsFn, getFeatureTermsFn } from "@/lib/news/api-functions";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/careers/")({
  loader: async () => {
    const [home, data, terms] = await Promise.all([
      getHome(),
      listCareerPositionsFn().catch(() => ({ positions: [] })),
      getFeatureTermsFn({ data: { key: "career" } }).catch(() => ({ terms: null })),
    ]);
    // note: feature key career — restored below
    return { chrome: home?.chrome, positions: data?.positions || [], terms: terms?.terms ?? null };
  },
  head: () => ({
    meta: [
      { title: "Careers · Ledgerline" },
      { name: "description", content: "Join the Ledgerline team. Open roles and how to apply." },
    ],
  }),
  component: CareersPage,
});

function CareersPage() {
  const { chrome, positions, terms } = Route.useLoaderData();
  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-3 py-8">
        <PageAd pageKey="careers" className="mb-4" />
        <div className="mb-6 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-semibold">LedgerlinePress notice</p>
          <p className="mt-1">Never pay any money to get shortlisted or get employed. Report fee requests to LedgerlinePress.</p>
        </div>
        <h1 className="font-serif text-3xl text-claret">Careers</h1>
        <p className="mt-1 text-sm text-mute">
          Work with our team on predictions, classifieds, courses, and more. This is different from the public{" "}
          <Link to="/jobs" className="text-claret underline">Jobs</Link> board for employers.
        </p>
        <p className="mt-2">
          <Link to="/how-it-works/$key" params={{ key: "career" }}
            className="inline-flex rounded-lg border border-claret/40 bg-claret/5 px-3 py-1.5 text-sm font-semibold text-claret">
            Click here to read how it works →
          </Link>
        </p>
        {terms?.summary ? (
          <p className="mt-3 rounded-lg border border-line bg-card px-3 py-2 text-sm text-mute">{terms?.summary}</p>
        ) : null}
        <ul className="mt-8 space-y-4">
          {(positions || []).map((p: any) => (
            <li key={p.id} className="rounded-xl border border-line bg-card p-4 hover:border-claret/40">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-semibold text-ink">{p.title}</h2>
                  <p className="text-xs text-mute">{p.department} · {p.location} · {p.employment_type}</p>
                  <p className="mt-2 text-sm text-mute">{p.summary}</p>
                </div>
                <Link to="/careers/$slug" params={{ slug: p.slug }}
                  className="shrink-0 rounded-lg bg-claret px-3 py-2 text-sm font-semibold text-paper">
                  View & apply
                </Link>
              </div>
            </li>
          ))}
          {!positions?.length ? <p className="text-sm text-mute">No open positions right now.</p> : null}
        </ul>
      </div>
</SiteFrame>
  );
}
