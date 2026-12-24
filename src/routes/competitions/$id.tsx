import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/competitions/$id")({
  component: CompetitionDetailPage,
});

function CompetitionDetailPage() {
  const { id } = Route.useParams();
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    void (async () => {
      try {
        const { getCompetitionFn } = await import("@/lib/news/api-functions");
        setData(await getCompetitionFn({ data: { id } }));
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Failed");
      }
    })();
  }, [id]);

  const c = data?.competition;
  const board = data?.leaderboard || [];

  return (
    <SiteFrame>
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <Link to="/competitions" className="text-sm font-semibold text-claret">
          ← All competitions
        </Link>
        {err ? <p className="mt-4 text-claret">{err}</p> : null}
        {c ? (
          <>
            <h1 className="mt-4 font-serif text-4xl text-ink">{c.title}</h1>
            <p className="mt-2 text-mute">{c.description}</p>
            <p className="mt-3 text-sm">
              Locked topic: <strong>{c.topic}</strong> · Category: <strong>{c.category || "—"}</strong>
            </p>
            <p className="text-sm text-mute">
              Pool {(c.rewardCents / 100).toLocaleString()} {c.currency} · {c.maxWinners} places · metric {c.engagementMetric}
            </p>
            {c.prizeDistribution?.length ? (
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {c.prizeDistribution.map((p: any) => (
                  <li key={p.place} className="rounded-lg border border-line px-3 py-2 text-sm">
                    {p.label || `#${p.place}`} — {(p.cents / 100).toLocaleString()} {c.currency}
                  </li>
                ))}
              </ul>
            ) : null}
            <h2 className="mt-10 font-serif text-2xl">Live leaderboard</h2>
            <ol className="mt-3 space-y-2">
              {board.length === 0 ? (
                <li className="text-sm text-mute">No eligible entries yet.</li>
              ) : (
                board.map((row: any, i: number) => (
                  <li key={row.id} className="flex justify-between rounded-lg border border-line px-3 py-2 text-sm">
                    <span>
                      #{row.rank || i + 1} {row.title}{" "}
                      <span className="text-mute">· {row.authorName}</span>
                    </span>
                    <span className="font-semibold">{row.score}</span>
                  </li>
                ))
              )}
            </ol>
          </>
        ) : (
          !err && <p className="mt-6 text-mute">Loading…</p>
        )}
      </main>
    </SiteFrame>
  );
}
