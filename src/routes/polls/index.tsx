import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome } from "@/lib/news/api-functions";
import { listElectionPollsFn } from "@/lib/news/election-polls-function";
import { btnClass } from "@/components/ui";
import { HouseAdSlot } from "@/components/house-ad";
import { PageAd } from "@/components/page-ad";

export const Route = createFileRoute("/polls/")({
  loader: async () => {
    const [home, list] = await Promise.all([
      getHome(),
      listElectionPollsFn().catch(() => ({ polls: [] })),
    ]);
    return { chrome: home.chrome, polls: list.polls || [] };
  },
  head: () => ({
    meta: [
      { title: "Polls · Ledgerline" },
      {
        name: "description",
        content:
          "Vote in live polls. Register, select county & constituency. Unlock results with a small token.",
      },
    ],
  }),
  component: PollsIndex,
});

function PollsIndex() {
  const { chrome, polls: initial } = Route.useLoaderData();
  const [polls, setPolls] = useState(initial);

  useEffect(() => {
    const t = window.setInterval(() => {
      void listElectionPollsFn()
        .then((r) => setPolls(r.polls || []))
        .catch(() => undefined);
    }, 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-4xl px-3 py-8">
        <p className="text-xs font-semibold uppercase tracking-wide text-claret">Live polls</p>
        <h1 className="mt-1 font-serif text-3xl text-ink">National & open polls</h1>
        <p className="mt-2 max-w-2xl text-sm text-mute">
          Register to vote. Choose your county and constituency. One vote per person — device
          fingerprint blocks double voting. Pay a small admin-set token to unlock live results and
          geographic breakdowns.
        </p>

        <div className="mt-6">
          <PageAd pageKey="polls" />
          <HouseAdSlot placement="polls" className="mt-2" />
        </div>

        <ul className="mt-8 space-y-4">
          {!polls.length ? (
            <li className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-sm text-mute">
              No active polls right now. Check back soon.
            </li>
          ) : null}
          {polls.map((p: any) => (
            <li key={p.id} className="rounded-xl border border-line bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                      p.status === "active"
                        ? "bg-green-100 text-green-900"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {p.status}
                  </span>
                  {p.celebrating ? (
                    <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                      🎉 Winner announced
                    </span>
                  ) : null}
                  <h2 className="mt-2 font-serif text-xl text-ink">{p.title}</h2>
                  <p className="mt-1 text-sm text-slate-700">{p.question}</p>
                  {p.endsAt ? (
                    <p className="mt-2 text-xs text-mute">
                      Voting ends {new Date(p.endsAt).toLocaleString()}
                    </p>
                  ) : null}
                </div>
                <Link to="/polls/$id" params={{ id: p.id }} className={btnClass + " text-sm"}>
                  {p.status === "active" ? "Vote" : "View results"} →
                </Link>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                {(p.options || []).slice(0, 6).map((o: any) => (
                  <div key={o.id} className="flex items-center gap-2 text-xs">
                    {o.imageUrl ? (
                      <img
                        src={o.imageUrl}
                        alt=""
                        className="h-10 w-10 rounded-full object-cover border border-line"
                      />
                    ) : (
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-sm">
                        🗳️
                      </span>
                    )}
                    <span className="font-medium text-ink">{o.label}</span>
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </SiteFrame>
  );
}
