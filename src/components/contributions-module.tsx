/**
 * "Your contributions" (strategy section 5/7). Visible only to the signed-in owner,
 * loaded only for that owner, and hidden entirely when there is nothing to show
 * (empty personal sections are never rendered).
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { money } from "@/lib/news/format";
import { myContributionsFn } from "@/lib/news/my-contributions-function";
import { hasContributions, type MyContributions } from "@/lib/news/my-contributions";

export function ContributionsModule() {
  const { user, isPending } = useCurrentUserState();
  const [data, setData] = useState<MyContributions | null>(null);

  useEffect(() => {
    if (isPending || !user) {
      setData(null);
      return;
    }
    let cancelled = false;
    myContributionsFn()
      .then((c: any) => {
        if (!cancelled && c && typeof c === "object") setData(c as MyContributions);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      });
    return () => {
      cancelled = true;
    };
  }, [user?.id, isPending]);

  if (!data || !hasContributions(data)) return null;

  return (
    <section aria-labelledby="contrib-heading" className="mx-auto mt-3 max-w-[1400px] px-3 sm:px-5">
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="contrib-heading" className="font-serif text-lg font-bold text-neutral-900">Your contributions</h2>
            <p className="text-[11px] text-neutral-500">Only you can see this summary.</p>
          </div>
          <Link to="/author/dashboard" className="text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline">Open your dashboard</Link>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Stat label="Published" value={data.published} />
          <Stat label="Pending review" value={data.pending} />
          <Stat label="Drafts" value={data.drafts} />
          <Stat label="Earnings" value={money(data.earningsCents)} />
          <Stat label="Last 30 days" value={money(data.last30Cents)} />
        </dl>
        {data.recent.length ? (
          <ul className="mt-3 divide-y divide-neutral-100 text-sm">
            {data.recent.map((r) => (
              <li key={r.slug + r.status} className="flex items-center justify-between gap-3 py-1.5">
                <span className="min-w-0 truncate text-neutral-800">{r.title || "Untitled"}</span>
                <span className="shrink-0 text-[11px] font-bold uppercase tracking-wide text-neutral-500">{r.status}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-neutral-50 p-3">
      <dt className="text-[11px] font-semibold uppercase tracking-wide text-neutral-500">{label}</dt>
      <dd className="mt-1 font-serif text-lg font-bold text-neutral-900">{value}</dd>
    </div>
  );
}
