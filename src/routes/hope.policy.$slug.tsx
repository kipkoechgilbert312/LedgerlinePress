import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { hopePolicyFn } from "@/lib/news/api-functions";
import { HopeFooter, HopeNav } from "@/components/hope-chrome";

export const Route = createFileRoute("/hope/policy/$slug")({
  component: HopePolicyPage,
});

const ALIASES: Record<string, string> = {
  terms: "terms",
  privacy: "privacy",
  guidelines: "guidelines",
  safety: "safety",
  faq: "faq",
  cookies: "cookies",
  contact: "contact",
  about: "about",
  monetization: "monetization",
};

function HopePolicyPage() {
  const { slug: raw } = Route.useParams();
  const slug = ALIASES[raw] || raw;
  const [title, setTitle] = useState("Hope Stories");
  const [md, setMd] = useState("Loading…");
  const [pages, setPages] = useState<{ slug: string; title: string }[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    void hopePolicyFn({ data: { slug: slug as any } })
      .then((r) => {
        setTitle(r.title);
        setMd(r.markdown);
        setPages(r.pages || []);
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Not found"));
  }, [slug]);

  return (
    <main className="min-h-screen bg-paper text-ink">
      <div className="mx-auto max-w-3xl px-4 py-8">
        <Link to="/hope" className="text-sm text-claret">
          ← Hope Stories
        </Link>
        <div className="mt-3">
          <HopeNav />
        </div>
        {error ? (
          <p className="mt-8 text-red-700">{error}</p>
        ) : (
          <>
            <h1 className="mt-6 font-display text-2xl font-semibold md:text-3xl">{title}</h1>
            <div className="prose mt-6 max-w-none whitespace-pre-wrap text-sm leading-relaxed">{md}</div>
            <aside className="mt-10 rounded-xl border border-line bg-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-mute">Also in Hope Stories</p>
              <ul className="mt-2 flex flex-wrap gap-2 text-sm">
                {pages.map((p) => (
                  <li key={p.slug}>
                    <a
                      href={`/hope/${p.slug}`}
                      className={
                        p.slug === slug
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
          </>
        )}
      </div>
      <HopeFooter />
    </main>
  );
}
