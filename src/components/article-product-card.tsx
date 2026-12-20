import { useEffect, useState } from "react";
import {
  trackProductClickFn,
  trackProductImpressionFn,
} from "@/lib/news/api-functions";

export type ArticleProduct = {
  id: string;
  name: string;
  priceCents: number;
  compareAtCents?: number;
  currency?: string;
  imageUrl?: string;
  productUrl: string;
  brand?: string;
  description?: string;
  availability?: string;
};

function money(cents: number, currency = "KES") {
  const amount = (cents / 100).toLocaleString(undefined, {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
  if (currency === "KES") return `KSh ${amount}`;
  return `${currency} ${amount}`;
}

export function ArticleProductCard(props: {
  product: ArticleProduct;
  articleId?: string;
  linkId?: string;
  label?: string;
}) {
  const { product, articleId, linkId, label } = props;
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void trackProductImpressionFn({
      data: {
        productId: product.id,
        articleId,
        linkId,
      },
    }).catch(() => null);
  }, [product.id, articleId, linkId]);

  const hasOffer =
    (product.compareAtCents || 0) > product.priceCents && product.priceCents > 0;

  return (
    <aside
      className="my-6 overflow-hidden rounded-xl border border-line bg-card shadow-sm"
      data-product-card={product.id}
    >
      <p className="border-b border-line bg-claret/5 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide text-claret">
        Recommended product
      </p>
      <div className="flex gap-3 p-3 sm:gap-4 sm:p-4">
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt=""
            className="h-24 w-24 shrink-0 rounded-lg object-cover ring-1 ring-line sm:h-28 sm:w-28"
          />
        ) : (
          <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-lg bg-paper text-2xl ring-1 ring-line">
            📦
          </div>
        )}
        <div className="min-w-0 flex-1">
          {product.brand ? (
            <p className="text-[11px] font-medium text-mute">{product.brand}</p>
          ) : null}
          <h3 className="text-sm font-semibold leading-snug text-ink sm:text-base">
            {label || product.name}
          </h3>
          {product.description ? (
            <p className="mt-1 line-clamp-2 text-xs text-mute">{product.description}</p>
          ) : null}
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <span className="text-lg font-bold text-claret">
              {money(product.priceCents, product.currency)}
            </span>
            {hasOffer ? (
              <span className="text-xs text-mute line-through">
                {money(product.compareAtCents!, product.currency)}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-[10px] text-mute">
            Price and stock refreshed from the connected merchant.
          </p>
          <button
            type="button"
            disabled={busy || !product.productUrl}
            className="mt-3 inline-flex items-center gap-1 rounded-full bg-claret px-4 py-1.5 text-xs font-semibold text-paper disabled:opacity-50"
            onClick={() => {
              setBusy(true);
              void trackProductClickFn({
                data: {
                  productId: product.id,
                  articleId,
                  linkId,
                },
              })
                .then((r) => {
                  const url = r.url || product.productUrl;
                  if (url) window.open(url, "_blank", "noopener,noreferrer");
                })
                .catch(() => {
                  if (product.productUrl) {
                    window.open(product.productUrl, "_blank", "noopener,noreferrer");
                  }
                })
                .finally(() => setBusy(false));
            }}
          >
            View product ↗
          </button>
        </div>
      </div>
    </aside>
  );
}

/** Renders all approved product links for an article (typically at end or inline). */
export function ArticleProductCards(props: {
  articleId: string;
  links: {
    id: string;
    label?: string;
    product: ArticleProduct;
  }[];
}) {
  if (!props.links?.length) return null;
  return (
    <section className="mt-8 space-y-4">
      <h2 className="text-sm font-bold uppercase tracking-wide text-mute">
        Related products
      </h2>
      {props.links.map((l) => (
        <ArticleProductCard
          key={l.id}
          product={l.product}
          articleId={props.articleId}
          linkId={l.id}
          label={l.label}
        />
      ))}
    </section>
  );
}
