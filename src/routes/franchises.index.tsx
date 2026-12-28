/**
 * All active franchises (strategy section 5.2: "View all franchises").
 * Public and shared; it is not personalised.
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { listAllFranchisesFn } from "@/lib/news/franchise";

export const Route = createFileRoute("/franchises/")({
  loader: async () => ({ franchises: await listAllFranchisesFn().catch(() => []) }),
  head: () => ({
    meta: [
      { title: "All franchises · LedgerlinePress" },
      { name: "description", content: "Every LedgerlinePress franchise: original series with their own perspective." },
    ],
  }),
  component: AllFranchises,
});

function AllFranchises() {
  const { franchises } = Route.useLoaderData() as { franchises: any[] };
  return (
    <SiteFrame>
      <main className="mx-auto max-w-[1100px] px-3 py-6 sm:px-5">
        <h1 className="font-serif text-3xl font-bold">All franchises</h1>
        <p className="mt-2 text-sm text-neutral-700">Original stories, different perspectives.</p>
        {!franchises.length ? (
          <p className="mt-8 text-sm text-neutral-600">Franchises are unavailable right now.</p>
        ) : (
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {franchises.map((f: any) => (
              <li key={f.slug}>
                <Link to="/franchises/$slug" params={{ slug: f.slug }} className="flex h-full items-start gap-3 rounded-2xl border border-neutral-200 p-4 no-underline" style={{ background: `${f.accent}14` }}>
                  <span className="text-2xl" aria-hidden>{f.icon}</span>
                  <span className="min-w-0">
                    <span className="block font-serif text-base font-bold text-neutral-900">{f.name}</span>
                    <span className="mt-1 block text-xs" style={{ color: f.accent }}>{f.description}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </SiteFrame>
  );
}
