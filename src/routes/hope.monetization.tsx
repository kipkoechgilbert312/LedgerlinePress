import { pageHead } from "@/lib/news/seo-page";
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { hopePolicyFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/hope/monetization")({
  head: ({ matches }) => pageHead("/hope/monetization", "Hope Monetization", "How earning and support work on Hope Stories, and the conditions that apply.", matches),
  component: Page,
});

function Page() {
  const [title, setTitle] = useState("Hope Stories");
  const [md, setMd] = useState("Loading…");
  const [pages, setPages] = useState<{ slug: string; title: string }[]>([]);

  useEffect(() => {
    void hopePolicyFn({ data: { slug: "monetization" as const } }).then((r) => {
      setTitle(r.title);
      setMd(r.markdown);
      setPages(r.pages || []);
    });
  }, []);

  return (
    <SiteFrame>
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link to="/hope" className="text-sm text-claret">
          ← Hope Stories
        </Link>
<h1 className="mt-6 font-display text-2xl font-semibold md:text-3xl">{title}</h1>
        <div className="prose mt-6 max-w-none whitespace-pre-wrap text-sm leading-relaxed">{md}</div>
        <aside className="mt-10 rounded-xl border border-line bg-card p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-mute">Policies</p>
          <ul className="mt-2 flex flex-wrap gap-2 text-sm">
            {pages.map((p) => (
              <li key={p.slug}>
                <a
                  href={`/hope/${p.slug}`}
                  className={
                    p.slug === "monetization"
                      ? "rounded-full bg-claret px-3 py-1 text-white"
                      : "rounded-full border border-line px-3 py-1 hover:border-claret"
                  }
                >
                  {p.title}
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </main>
    </SiteFrame>
  );
}
