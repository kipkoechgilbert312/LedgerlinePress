import { useEffect, useState } from "react";
import { listPaaForArticleFn } from "@/lib/news/seo-revenue-suite-function";

export function PaaBlocks({ slug }: { slug: string }) {
  const [items, setItems] = useState<any[]>([]);
  useEffect(() => {
    if (!slug) return;
    void listPaaForArticleFn({ data: { slug } })
      .then((r) => setItems(r as any[]))
      .catch(() => setItems([]));
  }, [slug]);
  if (!items.length) return null;
  return (
    <section className="my-8 rounded-xl border border-line p-4">
      <h2 className="text-base font-semibold">People also ask</h2>
      <div className="mt-3 space-y-3">
        {items.map((it) => (
          <details key={it.id} className="rounded-lg border border-line bg-card px-3 py-2">
            <summary className="cursor-pointer text-sm font-semibold">{it.question}</summary>
            <div className="mt-2 text-sm text-mute" dangerouslySetInnerHTML={{ __html: it.answer_html }} />
          </details>
        ))}
      </div>
    </section>
  );
}
