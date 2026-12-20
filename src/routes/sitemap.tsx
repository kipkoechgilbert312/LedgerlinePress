import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getSitemap } from "@/lib/news/api-functions";
import { DEFAULT_CATEGORIES } from "@/lib/news/categories";

export const Route = createFileRoute("/sitemap")({
  loader: () => getSitemap(),
  head: () => ({
    meta: [
      { title: "Sitemap · Ledgerline" },
      { name: "description", content: "Every public page on Ledgerline." },
    ],
  }),
  component: SitemapPage,
});

function SitemapPage() {
  const data = Route.useLoaderData();
  const sections = data.chrome.categories?.length ? data.chrome.categories : DEFAULT_CATEGORIES;
  const pages = [
    ["/", "Front page"],
    ["/about", "About"],
    ["/guide", "Write for us"],
    ["/corrections", "Corrections"],
    ["/terms", "Terms"],
    ["/privacy", "Privacy"],
    ["/contact", "Contact"],
  ] as const;
  return (
    <SiteFrame chrome={data.chrome}>
      <h1 className="font-serif text-5xl">Sitemap</h1>
      <div className="mt-8 grid gap-8 md:grid-cols-3">
        <div>
          <h2 className="font-semibold">Pages</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {pages.map(([to, label]) => (
              <li key={to}>
                <Link to={to}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold">Sections</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {sections.map((section) => (
              <li key={section.slug}>
                <Link to="/section/$category" params={{ category: section.slug }}>
                  {section.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-semibold">Stories</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.stories.map((story) => (
              <li key={story.slug}>
                <Link to="/story/$slug" params={{ slug: story.slug }}>
                  {story.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </SiteFrame>
  );
}
