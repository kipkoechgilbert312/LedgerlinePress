import { ContentMonitorPanel } from "@/components/content-monitor-panel";
import { DashCard, DashStat } from "@/components/dashboard-shell";
import { SokoHubStudioShell, type SokoTab } from "@/components/sokohub-studio-shell";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  classifiedSellerDashboardFn,
  listClassifiedPackagesFn,
  startClassifiedPackageOrderFn,
  startFeaturedListingFn,
} from "@/lib/news/classifieds-complete-function";
import { SiteFrame } from "@/components/site-frame";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/classifieds/dashboard")({
  component: ClassifiedSellerDash,
});

function ClassifiedSellerDash() {
  const [data, setData] = useState<any>(null);
  const [packages, setPackages] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [tab, setTab] = useState<SokoTab>("overview");

  async function load() {
    setData(await classifiedSellerDashboardFn().catch(() => null));
    setPackages((await listClassifiedPackagesFn().catch(() => [])) as any[]);
  }
  useEffect(() => {
    void load();
  }, []);

  const s = data?.stats || {};

  function onTab(id: SokoTab) {
    if (id === "guidelines") {
      window.location.href = "/how-it-works/classifieds";
      return;
    }
    if (id === "post") {
      window.location.href = "/classifieds";
      return;
    }
    setTab(id);
  }

  return (
    <SokoHubStudioShell
      active={tab}
      onTab={onTab}
      welcomeName={data?.sellerName || data?.displayName || "Seller"}
      verified={Boolean(data?.verified)}
      statusLabel={data?.package ? "Package active" : "Seller"}
    >
      <ContentMonitorPanel title="Content & engagement" contentType="classified" />
<div className="space-y-6">
        {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
          {[
            ["Active", s.active],
            ["Under review", s.pending],
            ["Featured", s.featured],
            ["Views", s.views],
            ["Rejected", s.rejected],
            ["Saved", s.saved],
            ["Inactive", s.inactive],
            ["Deleted", s.deleted],
          ].map(([k, v]) => (
            <div key={String(k)} className="rounded-xl border p-3">
              <p className="text-xs text-mute">{k}</p>
              <p className="text-xl font-semibold tabular-nums">{v ?? 0}</p>
            </div>
          ))}
        </div>

        <section className="rounded-2xl border p-4">
          <h2 className="font-semibold text-sm">Active package</h2>
          {data?.package ? (
            <p className="text-sm mt-1">
              {data.package.package_name}: {data.package.ads_remaining} ads left · featured days{" "}
              {data.package.featured_days_remaining} · valid until{" "}
              {data.package.valid_until ? new Date(data.package.valid_until).toLocaleDateString() : "—"}
            </p>
          ) : (
            <p className="text-xs text-mute mt-1">No active package. Free or paid plans below.</p>
          )}
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {packages.map((p) => (
              <button
                key={p.id}
                type="button"
                className="rounded-xl border p-3 text-left text-sm hover:border-claret/40"
                onClick={() =>
                  void startClassifiedPackageOrderFn({ data: { packageId: p.id } }).then((r: any) => {
                    if (r.activated) {
                      setMsg("Free package activated.");
                      return load();
                    }
                    setMsg(
                      `Order ${r.orderId} · ${(r.amountCents / 100).toFixed(0)} KES — pay to activate (self-serve).`,
                    );
                  })
                }
              >
                <p className="font-medium">{p.name}</p>
                <p className="text-xs text-mute">
                  {p.ads_limit} ads · {p.featured_days_per_ad}d featured/ad · {p.validity_days}d
                </p>
                <p className="text-xs mt-1">
                  {p.is_free || p.price_cents === 0 ? "Free" : `${(p.price_cents / 100).toFixed(0)} KES`}
                </p>
              </button>
            ))}
          </div>
        </section>

        <section className="rounded-2xl border p-4">
          <h2 className="font-semibold text-sm">Your listings</h2>
          <ul className="mt-2 space-y-2 text-sm">
            {(data?.listings || []).map((l: any) => (
              <li key={l.id} className="border-b border-line py-2 flex flex-wrap justify-between gap-2">
                <div>
                  <Link to={"/classifieds/$slug" as any} params={{ slug: l.slug }} className="font-medium hover:underline">
                    {l.title}
                  </Link>
                  <p className="text-xs text-mute">
                    {l.status === "pending" ? (
                      <span className="text-amber-700">Under review</span>
                    ) : l.status === "rejected" ? (
                      <span className="text-red-700">Rejected: {l.review_reason || "see reason"}</span>
                    ) : (
                      l.status
                    )}
                    {l.is_featured ? " · Featured" : ""} · {l.views} views
                  </p>
                </div>
                {l.status === "active" ? (
                  <button
                    type="button"
                    className="text-xs underline"
                    onClick={() =>
                      void startFeaturedListingFn({ data: { listingId: l.id, days: 7 } }).then((r) =>
                        setMsg(
                          `Feature order ${r.orderId} · ${(r.amountCents / 100).toFixed(0)} KES — ranks first on listing pages.`,
                        ),
                      )
                    }
                  >
                    Feature (7d)
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        </section>

        <section className="rounded-2xl border p-4">
          <h2 className="font-semibold text-sm">Payment history</h2>
          <ul className="mt-2 text-xs space-y-1">
            {(data?.payments || []).map((p: any) => (
              <li key={p.id}>
                {p.kind} · {(p.amount_cents / 100).toFixed(0)} · {p.method} · {p.status}
              </li>
            ))}
            {!data?.payments?.length ? <li className="text-mute">No payments yet.</li> : null}
          </ul>
        </section>
      </div>
    </SokoHubStudioShell>
  );
}
