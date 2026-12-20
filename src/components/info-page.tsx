import { SiteFrame } from "@/components/site-frame";
import { money } from "@/lib/news/format";
import type { PageData } from "@/lib/news/types";
import { renderMarkdownSafe } from "@/components/markdown-safe";

export function InfoPage({ data, showRates }: { data: PageData; showRates?: boolean }) {
  const rates = data.chrome?.rates;
  const html = renderMarkdownSafe(data.body || "");

  return (
    <SiteFrame chrome={data.chrome}>
      <article className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl lg:text-5xl">{data.title}</h1>
        {data.summary ? (
          <p className="mt-3 text-base leading-relaxed text-mute">{data.summary}</p>
        ) : null}
        {html ? (
          <div
            className="prose prose-slate mt-8 max-w-none prose-headings:font-serif prose-a:text-claret"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <p className="mt-8 text-sm text-mute">
            This page is managed in the staff desk (CMS). Add title, summary and body there.
          </p>
        )}

        {showRates && rates ? (
          <div className="mt-10 border-t border-line pt-6">
            <h2 className="font-serif text-2xl">What the desk pays now</h2>
            <p className="mt-2 text-sm text-mute">Amounts are in {rates.currency}. Administrators can change them.</p>
            <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-card p-3">
                <dt className="text-xs font-semibold uppercase tracking-widest text-mute">Approved story</dt>
                <dd className="mt-1 font-serif text-2xl tabular-nums">{money(rates.post, rates.currency)}</dd>
              </div>
              <div className="rounded-xl border border-line bg-card p-3">
                <dt className="text-xs font-semibold uppercase tracking-widest text-mute">Unique read</dt>
                <dd className="mt-1 font-serif text-2xl tabular-nums">{money(rates.view, rates.currency)}</dd>
              </div>
              <div className="rounded-xl border border-line bg-card p-3">
                <dt className="text-xs font-semibold uppercase tracking-widest text-mute">Like</dt>
                <dd className="mt-1 font-serif text-2xl tabular-nums">{money(rates.like, rates.currency)}</dd>
              </div>
            </dl>
          </div>
        ) : null}
      </article>
    </SiteFrame>
  );
}
