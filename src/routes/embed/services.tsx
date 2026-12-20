/**
 * Embeddable service search / listing widget.
 * Usage on external sites:
 *   <iframe src="https://www.ledgerlinepress.com/embed/services?category=plumbing&limit=6" width="100%" height="480" frameborder="0"></iframe>
 */
import { createFileRoute, Link } from "@tanstack/react-router";
import { searchServicesFn, listSpaceCategoriesFn } from "@/lib/news/spaces-function";

type SP = { q?: string; category?: string; limit?: number; theme?: string };
export const Route = createFileRoute("/embed/services")({
  validateSearch: (s: Record<string, any>): SP => ({
    q: typeof s.q === "string" ? s.q : undefined,
    category: typeof s.category === "string" ? s.category : undefined,
    limit: s.limit ? Math.min(12, Math.max(1, Number(s.limit))) : 6,
    theme: typeof s.theme === "string" ? s.theme : "light",
  }),
  loaderDeps: ({ search }) => search,
  loader: async ({ deps }) => {
    const [result, categories] = await Promise.all([
      searchServicesFn({
        data: {
          q: deps.q,
          category: deps.category,
          page: 1,
          limit: deps.limit || 6,
          sort: "popular",
          source: "widget",
        },
      }),
      listSpaceCategoriesFn(),
    ]);
    return { result, categories };
  },
  head: () => ({
    meta: [
      { title: "Ledgerline services" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: EmbedServices,
});

function money(cents: number, c = "KES") {
  return cents ? `${c} ${(cents / 100).toLocaleString()}` : "Contact";
}

function EmbedServices() {
  const { result } = Route.useLoaderData();
  const search = Route.useSearch();
  const dark = search.theme === "dark";
  const bg = dark ? "#0f172a" : "#ffffff";
  const fg = dark ? "#e2e8f0" : "#0f172a";
  const muted = dark ? "#94a3b8" : "#64748b";
  const border = dark ? "#1e293b" : "#e2e8f0";
  const accent = "#0f766e";

  return (
    <div style={{ fontFamily: "system-ui,sans-serif", background: bg, color: fg, padding: 12, margin: 0, minHeight: "100vh" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
        <strong style={{ fontSize: 14 }}>Services on Ledgerline</strong>
        <a href="/spaces" target="_blank" rel="noopener" style={{ color: accent, fontSize: 12, textDecoration: "none" }}>
          View all →
        </a>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {result.services.map((s) => (
          <a
            key={s.id}
            href={s.spaceSlug && s.slug ? `/spaces/${s.spaceSlug}/${s.slug}` : "/spaces"}
            target="_blank"
            rel="noopener"
            style={{
              display: "block",
              border: `1px solid ${border}`,
              borderRadius: 8,
              padding: 10,
              textDecoration: "none",
              color: fg,
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 14 }}>{s.title}</div>
            <div style={{ fontSize: 12, color: muted, marginTop: 4 }}>
              {s.spaceName}
              {s.location ? ` · ${s.location}` : ""}
            </div>
            <div style={{ fontSize: 13, marginTop: 6, color: accent }}>{money(s.priceCents, s.currency)}</div>
          </a>
        ))}
        {!result.services.length && (
          <div style={{ color: muted, fontSize: 13 }}>No live services match this filter yet.</div>
        )}
      </div>
      <div style={{ marginTop: 14, fontSize: 11, color: muted, textAlign: "center" }}>
        Powered by <a href="/" target="_blank" rel="noopener" style={{ color: accent }}>Ledgerline</a>
      </div>
    </div>
  );
}
