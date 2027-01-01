import { T } from "@/lib/site-copy";
import { useCopy } from "@/lib/site-copy";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Byline, SiteFrame } from "@/components/site-frame";
import { getSection } from "@/lib/news/api-functions";
import { stripMarkdownPlain } from "@/components/markdown-safe";

export const Route = createFileRoute("/section/$category")({
  loader: async ({ params }) => {
    try {
      const data = await getSection({ data: params.category });
      return data ?? null;
    } catch {
      return null;
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      {
        title: loaderData?.label
          ? `${loaderData.label} · Ledgerline`
          : "Section · Ledgerline",
      },
      {
        name: "description",
        content: loaderData?.label
          ? `${loaderData.label} reporting from Ledgerline.`
          : "Section",
      },
    ],
  }),
  component: SectionPage,
});

function SectionLayout({ slug, label, stories }: { slug: string; label: string; stories: any[] }) {
  const copy = useCopy();
  const row = copy.section_styles.split("\n").map((l) => l.split("|").map((x) => x.trim())).find((r) => r[0] === slug);
  const kinds = ["magazine", "grid", "spotlight", "timeline"];
  const kind = kinds.includes(row?.[1] || "") ? row![1] : kinds[slug.length % 4];
  const wraps: Record<string, string> = { magazine: "grid gap-4 sm:grid-cols-2", grid: "grid gap-4 sm:grid-cols-3", spotlight: "grid gap-4 sm:grid-cols-2", timeline: "space-y-4 border-l-4 border-amber-400 pl-4" };
  const wrap = wraps[kind];
  return (
    <>
      <header className="rounded-3xl bg-gradient-to-br from-slate-950 to-blue-900 p-7 text-white">
        <h1 className="font-serif text-5xl font-bold">{label}</h1>
        {row?.[2] ? <p className="mt-2 text-white/80">{row[2]}</p> : null}
      </header>
      {stories.length === 0 ? <p className="mt-6 text-mute"><T k="category_nothing_published_in_this_section_yet_ch" /></p> : null}
      <ul className={"mt-6 " + wrap}>
        {stories.filter((s) => s?.slug).map((story, i) => {
          const lead = i === 0 && (kind === "magazine" || kind === "spotlight");
          const dark = lead && kind === "spotlight";
          return (
            <li key={story.slug} className={(lead ? "sm:col-span-2 border-t-8 border-amber-400 p-7 " : "p-5 ") + (dark ? "bg-slate-950 text-white " : "bg-card ") + "rounded-2xl border border-line"}>
              <Link to="/story/$slug" params={{ slug: story.slug }}>
                <h2 className={"font-serif font-bold " + (lead ? "text-4xl" : "text-2xl")}>{stripMarkdownPlain(story.title) || "Untitled story"}</h2>
              </Link>
              <p className="mt-2 opacity-75">{stripMarkdownPlain(story.dek)}</p>
              <p className="mt-3 text-xs opacity-60">{story.authorName || "Staff"} · {Number(story.views || 0).toLocaleString("en-GB")}{" "}<T k="category_reads" /></p>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function SectionPage() {
  const data = Route.useLoaderData();
  const category = Route.useParams().category;
  const label =
    data?.label ||
    (category || "")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (c) => c.toUpperCase()) ||
    "Section";
  const chrome = data?.chrome;
  const stories = Array.isArray(data?.stories) ? data!.stories : [];

  // Always render a usable section page — never the harsh "not on the desk" dead-end.
  if (!chrome) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16">
        <p className="text-xs font-semibold tracking-widest text-claret uppercase"><T k="category_section" /></p>
        <h1 className="mt-2 font-serif text-4xl">{label}</h1>
        <p className="mt-6 text-mute"><T k="category_this_section_is_loading_or_has_no_publis" />{" "}</p>
        <Link to="/" className="mt-4 inline-block font-semibold text-claret"><T k="category_front_page" />{" "}</Link>
      </main>
    );
  }

  return (
    <SiteFrame chrome={chrome}>
      <SectionLayout slug={category} label={label} stories={stories} />
    </SiteFrame>
  );
}
