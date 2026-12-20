import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { LiveScoresStrip, TeamFavoritesStrip } from "@/components/football-widgets";
import { categoryLabel, relativeTime } from "@/lib/news/format";

export const Route = createFileRoute("/football/")({
  loader: () => getHome(),
  head: () => ({ meta: [{ title: "Football · Ledgerline" }] }),
  component: FootballPage,
});

function FootballPage() {
  const data = Route.useLoaderData();
  const sports = [
    ...(data.stories ?? []),
    ...(data.trending ?? []),
  ].filter((s) => /sport|football|soccer/i.test(s.category || "") || /sport|football|soccer/i.test(s.title || ""));

  return (
    <SiteFrame chrome={data.chrome} today={data.today}>
      <div className="border-b border-line px-3 py-3">
        <h1 className="text-lg font-bold">Football</h1>
        <p className="text-xs text-mute">Live scores, your teams, and match news</p>
      </div>
      <LiveScoresStrip />
      <TeamFavoritesStrip />
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <h2 className="text-sm font-bold">Football news</h2>
        <Link to="/" className="text-xs text-mute">
          All news
        </Link>
      </div>
      <ul className="divide-y divide-line">
        {(sports.length ? sports : data.stories ?? []).slice(0, 30).map((story) => (
          <li key={story.id}>
            <Link to="/story/$slug" params={{ slug: story.slug }} className="flex gap-3 px-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="text-[11px] text-mute">
                  {categoryLabel(story.category)} · {relativeTime(story.publishedOn)}
                </p>
                <h3 className="mt-0.5 text-[15px] font-semibold leading-snug">{story.title}</h3>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </SiteFrame>
  );
}
