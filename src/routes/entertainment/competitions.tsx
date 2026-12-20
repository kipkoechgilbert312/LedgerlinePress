import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { listEntertainmentCompetitionsFn } from "@/lib/news/api-functions";
import { SiteFrame } from "@/components/site-frame";
import { btnClass } from "@/components/ui";

export const Route = createFileRoute("/entertainment/competitions")({
  head: () => ({
    meta: [
      { title: "Meme competitions · Entertainment" },
      { name: "description", content: "Join Ledgerline Entertainment meme and comedy competitions." },
    ],
  }),
  component: CompetitionsPage,
});

function CompetitionsPage() {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    void listEntertainmentCompetitionsFn()
      .then((r) => setRows(Array.isArray(r) ? r : []))
      .catch(() => setRows([]));
  }, []);

  return (
    <SiteFrame>
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Link to="/entertainment" className="text-sm text-fuchsia-700 underline">
          ← Entertainment
        </Link>
        <h1 className="mt-3 font-serif text-3xl text-ink">Competitions</h1>
        <p className="mt-2 text-sm text-mute">
          Admin-created challenges with optional sponsors and prizes. Rules and prizes are managed on the desk — nothing
          is hardcoded.
        </p>
        {!rows.length ? (
          <div className="mt-10 rounded-2xl border border-dashed border-line bg-card px-6 py-12 text-center">
            <p className="font-serif text-xl">No open competitions yet</p>
            <p className="mt-2 text-sm text-mute">Check back soon or upload content to the main feed.</p>
            <Link to="/entertainment/create" className={btnClass + " mt-6 inline-block bg-fuchsia-600 text-white no-underline"}>
              Upload anyway
            </Link>
          </div>
        ) : (
          <ul className="mt-8 space-y-4">
            {rows.map((c) => (
              <li key={c.id} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wide text-fuchsia-700">{c.status}</p>
                <h2 className="mt-1 font-serif text-xl text-ink">{c.title}</h2>
                {c.sponsoredBy ? <p className="text-xs text-mute">Sponsored by {c.sponsoredBy}</p> : null}
                <p className="mt-2 whitespace-pre-wrap text-sm text-mute">{c.rules}</p>
                {c.prizeNote ? <p className="mt-2 text-sm font-medium text-ink">Prize: {c.prizeNote}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </SiteFrame>
  );
}
