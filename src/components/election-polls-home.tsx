import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { listElectionPollsFn } from "@/lib/news/election-polls-function";
import { btnClass } from "@/components/ui";

/** Compact front-page strip: active/closed polls with candidates, votes, winner, party colors */
export function ElectionPollsHome() {
  const [polls, setPolls] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    void listElectionPollsFn()
      .then((r) => {
        const list = Array.isArray(r?.polls) ? r.polls : [];
        setPolls(
          list
            .filter((p: any) => p && (p.status === "active" || p.status === "closed"))
            .slice(0, 3),
        );
      })
      .catch(() => setPolls([]))
      .finally(() => setLoaded(true));
  }, []);

  return (
    <section className="border-y border-line bg-gradient-to-r from-claret/5 via-card/60 to-brass/5 px-3 py-5">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-claret">
              🗳️ Elections &amp; polls
            </p>
            <p className="mt-0.5 text-sm text-mute">
              Vote for candidates with photos and parties. Closed polls show the winner and total
              votes.
            </p>
          </div>
          <Link to="/polls" className={btnClass + " bg-claret text-sm text-white"}>
            Open polls →
          </Link>
        </div>

        {!loaded ? (
          <p className="mt-3 text-xs text-mute">Loading polls…</p>
        ) : polls.length === 0 ? (
          <p className="mt-3 text-sm text-mute">
            No live election poll right now. Check back soon — or open the polls hub.
          </p>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {(polls || []).map((p) => {
              const opts = Array.isArray(p.options) ? p.options : [];
              // Prefer top two by votes for head-to-head display
              const sorted = [...opts].sort(
                (a: any, b: any) => Number(b.votes || 0) - Number(a.votes || 0),
              );
              const pair = sorted.slice(0, 2);
              const total = Number(p.totalVotes ?? opts.reduce((s: number, o: any) => s + Number(o.votes || 0), 0));
              const winnerId = p.winnerOptionId || p.winner_option_id || "";
              const winner =
                opts.find((o: any) => o.id === winnerId) ||
                (p.status === "closed" && sorted[0] ? sorted[0] : null);
              const showResults = p.status === "closed" || p.celebrating || Boolean(winner);

              return (
                <Link
                  key={p.id}
                  to="/polls/$id"
                  params={{ id: p.id }}
                  className="block rounded-xl border border-line bg-paper p-4 transition hover:border-claret/40 hover:shadow-sm"
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={
                        "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase " +
                        (p.status === "active"
                          ? "bg-green-100 text-green-800"
                          : "bg-slate-100 text-slate-600")
                      }
                    >
                      {p.status === "active" ? "Live" : "Closed"}
                    </span>
                    {showResults && winner ? (
                      <span className="text-[10px] font-semibold text-claret">
                        🏆 Winner: {winner.label}
                      </span>
                    ) : p.celebrating ? (
                      <span className="text-[10px] font-semibold text-claret">🎉 Winner announced</span>
                    ) : null}
                    {total > 0 ? (
                      <span className="ml-auto text-[10px] font-semibold text-slate-600">
                        {total.toLocaleString()} total votes
                      </span>
                    ) : null}
                  </div>

                  <p className="mt-2 font-serif text-lg font-semibold text-ink line-clamp-2">
                    {p.question || p.title || "Poll"}
                  </p>

                  {/* Head-to-head candidates with party colors */}
                  <div className="mt-3 grid gap-2">
                    {pair.map((o: any) => {
                      const votes = Number(o.votes || 0);
                      const pct =
                        o.pct != null
                          ? Number(o.pct)
                          : total > 0
                            ? Math.round((votes / total) * 100)
                            : 0;
                      const color = o.partyColor || o.party_color || "#64748b";
                      const isWinner = winner && (o.id === winner.id || o.label === winner.label);
                      return (
                        <div
                          key={o.id || o.label}
                          className={
                            "flex items-center gap-2 rounded-lg border px-2.5 py-2 " +
                            (isWinner ? "ring-1 ring-offset-1" : "")
                          }
                          style={{
                            borderColor: color + "55",
                            background: color + "12",
                            ...(isWinner ? { boxShadow: `0 0 0 1px ${color}` } : {}),
                          }}
                        >
                          {o.imageUrl ? (
                            <img
                              src={o.imageUrl}
                              alt=""
                              className="h-10 w-10 rounded-full object-cover ring-2"
                              style={{ ringColor: color } as any}
                            />
                          ) : (
                            <span
                              className="flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white"
                              style={{ background: color }}
                            >
                              {(o.label || "?").slice(0, 1)}
                            </span>
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-semibold text-ink">
                              {o.label}
                              {isWinner ? " · Winner" : ""}
                            </p>
                            <p className="truncate text-[11px]" style={{ color }}>
                              {o.party || "Independent"}
                            </p>
                          </div>
                          {showResults || p.status === "active" ? (
                            <div className="text-right">
                              <p className="text-sm font-bold text-ink">{votes.toLocaleString()}</p>
                              <p className="text-[10px] text-mute">{pct}%</p>
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>

                  {/* Simple bar for closed / results-visible */}
                  {showResults && pair.length === 2 && total > 0 ? (
                    <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-slate-100">
                      {pair.map((o: any) => {
                        const votes = Number(o.votes || 0);
                        const pct = Math.max(2, Math.round((votes / total) * 100));
                        const color = o.partyColor || o.party_color || "#64748b";
                        return (
                          <div
                            key={o.id || o.label}
                            style={{ width: pct + "%", background: color }}
                            title={`${o.label}: ${votes}`}
                          />
                        );
                      })}
                    </div>
                  ) : null}

                  {p.endsAt ? (
                    <p className="mt-2 text-[11px] text-mute">
                      {p.status === "active" ? "Ends" : "Ended"}{" "}
                      {new Date(p.endsAt).toLocaleString()}
                    </p>
                  ) : null}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
