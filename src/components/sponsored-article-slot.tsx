import { useEffect, useState } from "react";
import { listSponsoredArticlesFn } from "@/lib/news/ad-placements-admin";
import { AdCreative } from "@/components/ad-creative";

/** Homepage sponsored-article slot: one native card, labelled "Sponsored article". Renders nothing when empty. */
export function SponsoredArticleSlot({ className = "" }: { className?: string }) {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    let cancelled = false;
    void listSponsoredArticlesFn()
      .then((r: any) => {
        if (!cancelled) setItems(Array.isArray(r) ? r : []);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!items.length) return null;
  const a = items[0];
  return (
    <aside className={className} aria-label="Sponsored article" style={{ width: "100%", minWidth: 0, maxWidth: "100%", overflow: "hidden" }}>
      <AdCreative
        ad={{
          id: a.id,
          title: a.title,
          body: a.sponsored_text,
          image_url: a.image_url,
          logo_url: a.logo_url,
          link_url: a.delivery_url,
          cta_label: a.cta_label || "Read more",
          advertiser_name: a.advertiser_name,
          label: "Sponsored article",
        }}
        format="article"
      />
    </aside>
  );
}
