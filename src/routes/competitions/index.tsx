import { pageHead } from "@/lib/news/seo-page";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";

export const Route = createFileRoute("/competitions/")({
  head: ({ matches }) => pageHead("/competitions", "Competitions", "See writing and community competitions on LedgerlinePress and how to enter.", matches),
  component: CompetitionsPage,
});

function CompetitionsPage() {
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void (async () => {
      try {
        const { publicCompetitionsFn, competitionsFn } = await import("@/lib/news/api-functions");
        let payload: any = await publicCompetitionsFn();
        try {
          const authed = await competitionsFn();
          payload = { ...payload, myEntries: authed.myEntries, signedIn: true };
        } catch {
          payload = { ...payload, signedIn: false };
        }
        setData(payload);
      } catch (e) {
        setErr(e instanceof Error ? e.message : "Failed to load");
      }
    })();
  }, []);

  async function startEntry(competitionId: string) {
    setBusy(true);
    setErr("");
    try {
      const { startCompetitionEntryFn } = await import("@/lib/news/api-functions");
      const res = await startCompetitionEntryFn({ data: { competitionId } });
      // Send author to desk Stories with locked fields via session
      try {
        sessionStorage.setItem("ll-edit-story-id", String(res.articleId));
        sessionStorage.setItem("ll-desk-tab", "Stories");
        sessionStorage.setItem(
          "ll-competition-lock",
          JSON.stringify({
            competitionId,
            title: res.title,
            category: res.category,
            requireImages: res.requireImages,
          }),
        );
      } catch {
        /* */
      }
      window.location.href = "/desk";
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not start entry");
    } finally {
      setBusy(false);
    }
  }

  const list = data?.competitions || [];
  const mine = data?.myEntries || [];

  return (
    <SiteFrame>
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <header className="border-b border-line pb-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Author challenges</p>
          <h1 className="mt-1 font-serif text-4xl tracking-tight text-ink">Competitions</h1>
          <p className="mt-2 max-w-2xl text-sm text-mute">
            Compete on locked topics, build readership, and earn prize rewards for outstanding work. Titles and categories are
            assigned by the competition and cannot be changed.
          </p>
        </header>

        {err ? <p className="mt-4 text-sm text-claret">{err}</p> : null}

        {mine.length ? (
          <section className="mt-8">
            <h2 className="font-serif text-2xl">Your entries</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">
              {mine.map((e: any) => (
                <li key={e.id} className="rounded-xl border border-line bg-card p-4">
                  <p className="font-semibold text-ink">{e.competitionTitle}</p>
                  <p className="text-sm text-mute">{e.topic}</p>
                  <p className="mt-1 text-xs text-mute">
                    {e.status}
                    {e.rank ? ` · rank #${e.rank}` : ""}
                    {e.rewardCents ? ` · won ${(e.rewardCents / 100).toLocaleString()} KES` : ""}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <section className="mt-10">
          <h2 className="font-serif text-2xl">Available competitions</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {list.length === 0 ? (
              <p className="text-sm text-mute">No open competitions right now. Check back soon.</p>
            ) : (
              list.map((c: any) => (
                <article key={c.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-sm">
                  {c.featuredImage ? (
                    <img src={c.featuredImage} alt="" className="h-40 w-full object-cover" />
                  ) : (
                    <div className="flex h-28 items-center justify-center bg-paper text-xs font-semibold uppercase tracking-wide text-mute">
                      {c.formatType || "Challenge"}
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-bold uppercase text-mute">
                        {c.status}
                      </span>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                        {c.category || "General"}
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-xl text-ink">{c.title}</h3>
                    <p className="mt-1 text-sm font-medium text-ink/80">Topic: {c.topic}</p>
                    <p className="mt-2 line-clamp-3 text-sm text-mute">{c.description}</p>
                    <p className="mt-3 text-xs text-mute">
                      Prize pool <strong>{(c.rewardCents / 100).toLocaleString()} {c.currency}</strong> · {c.maxWinners} winners ·{" "}
                      {c.engagementMetric} · {c.requireImages}+ images
                      {c.endsAt ? ` · closes ${String(c.endsAt).slice(0, 10)}` : ""}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={busy || !["open", "active", "scheduled"].includes(c.status)}
                        className="rounded-lg bg-claret px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
                        onClick={() => void startEntry(c.id)}
                      >
                        Write this topic
                      </button>
                      <Link
                        to="/competitions/$id"
                        params={{ id: c.id }}
                        className="rounded-lg border border-line px-4 py-2 text-sm font-semibold text-ink"
                      >
                        Leaderboard
                      </Link>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </main>
    </SiteFrame>
  );
}
