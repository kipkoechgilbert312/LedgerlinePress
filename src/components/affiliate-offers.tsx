import { useEffect, useState } from "react";
import { listAffiliateOffersFn, trackAffiliateClickFn } from "@/lib/news/seo-revenue-suite-function";

export function AffiliateOffers({ category, pagePath }: { category?: string; pagePath?: string }) {
  const [offers, setOffers] = useState<any[]>([]);
  useEffect(() => {
    void listAffiliateOffersFn({ data: { category } })
      .then((r) => setOffers(r as any[]))
      .catch(() => setOffers([]));
  }, [category]);
  if (!offers.length) return null;
  return (
    <aside className="my-6 rounded-xl border border-line p-4">
      <p className="text-sm font-semibold">Recommended options</p>
      <p className="text-[11px] text-mute mt-1">
        Disclosure: We may earn a commission if you buy through links on this page.
      </p>
      <ul className="mt-3 space-y-2">
        {offers.map((o) => (
          <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-line py-2 text-sm">
            <span>
              <strong>{o.name}</strong>
              {o.price_label ? <span className="text-mute"> · {o.price_label}</span> : null}
            </span>
            <button
              type="button"
              className="text-xs font-semibold text-claret underline"
              onClick={() => {
                void trackAffiliateClickFn({ data: { offerId: o.id, pagePath } }).then((r) => {
                  if (r.url) window.open(r.url, "_blank", "noopener,noreferrer");
                });
              }}
            >
              View
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
