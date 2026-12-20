import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getRoomFn, postRoomMessageFn, subscribeRoomFn, listOpenMarketsFn, placePredictionBetFn, reactRoomMessageFn, replyRoomMessageFn, pollLivescoresAndSettleFn } from "@/lib/news/api-functions";
import { MpesaStkPrompt } from "@/components/mpesa-stk-prompt";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass } from "@/components/ui";
import { AutoRotatingAd } from "@/components/ad-slot";

export const Route = createFileRoute("/rooms/football")({
  loader: async () => {
    const home = await getHome();
    const room = await getRoomFn({ data: { kind: "football" } });
    return { chrome: home.chrome, room };
  },
  head: () => ({
    meta: [
      { title: "Football updates · Ledgerline" },
      { name: "description", content: "Football discussion, match talk, and community notices." },
    ],
  }),
  component: FootballRoomPage,
});

function FootballRoomPage() {
  const { chrome, room: initial } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [room, setRoom] = useState(initial);
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");
  const [markets, setMarkets] = useState<any[]>([]);
  const [payBet, setPayBet] = useState<{ betId: string; amount: number } | null>(null);

  useEffect(() => {
    void listOpenMarketsFn().then((r) => setMarkets(r.markets || [])).catch(() => []);
  }, []);

  async function refresh() {
    setRoom(await getRoomFn({ data: { kind: "football" } }));
  }

  if (!room) {
    return <SiteFrame chrome={chrome}><p className="py-12 text-center text-mute">Football room unavailable.</p></SiteFrame>;
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto grid max-w-5xl gap-4 px-3 py-8 lg:grid-cols-[1fr_200px]">
        <div>
          <p className="mb-2"><a href="/how-it-works/football_room" className="text-sm font-semibold text-claret">Terms of use →</a></p>
          <h1 className="font-serif text-3xl text-claret">{room.title}</h1>
          <p className="mt-2 text-sm">{room.description}</p>
          <p className="mt-2 text-sm text-mute">{room.benefits}</p>
          <p className="mt-2 text-xs text-mute">
            Predictions are opinions, not betting services. Ledgerline does not operate gambling. Report scams.{" "}
            <Link to="/terms" className="text-claret underline">Terms</Link>.
          </p>
          {!user ? (
            <p className="mt-4 text-sm"><Link to="/login" className="font-semibold text-claret">Sign in</Link> to participate.</p>
          ) : !room.canAccess ? (
            <button type="button" className={btnClass + " mt-4"} onClick={() => void subscribeRoomFn({ data: { roomId: room.id } }).then((m) => { setNote(String(m)); return refresh(); })}>
              Subscribe ({(room.priceCents / 100).toFixed(2)} / {room.periodDays} days)
            </button>
          ) : room.commentsEnabled === false ? (
            <p className="mt-4 rounded-lg border border-line bg-card px-3 py-3 text-sm text-mute">
              {room.commentsNote || "Comments are currently turned off for this room. Check back later or follow match updates above."}
            </p>
          ) : (
            <>
              <div className="mt-4 max-h-[480px] space-y-2 overflow-y-auto rounded-lg border border-line bg-card p-3">
                {room.messages?.map((m: any) => (
                  <div key={m.id} className="rounded-lg bg-paper px-3 py-2 text-sm">
                    <p className="text-xs font-semibold text-claret">{m.authorName}</p>
                    <p>{m.body}</p>
                    <MessageActions id={m.id} roomKind="football" />
                  </div>
                ))}
              </div>
              <form className="mt-3 flex gap-2" onSubmit={(e) => {
                e.preventDefault();
                void postRoomMessageFn({ data: { roomId: room.id, body } }).then(() => { setBody(""); return refresh(); }).catch((err: any) => setNote(String(err?.message || err)));
              }}>
                <input className={inputClass + " flex-1"} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Match talk, prediction, or notice…" />
                <button type="submit" className={btnClass}>Post</button>
              </form>
            </>
          )}
          {note ? <p className="mt-2 text-sm text-green-800">{note}</p> : null}
        </div>
        <aside className="hidden lg:block">

      <section className="mx-auto max-w-3xl px-3 py-4">
        <h2 className="font-serif text-xl text-claret">Predict matches</h2>
        <p className="text-xs text-mute">Room is open to read. Predicting requires sign-in and a stake set for each market. Outcomes and payouts follow published rules.</p>
        <div className="mt-3 space-y-3">
          {markets.map((m) => (
            <div key={m.id} className="rounded-xl border border-line bg-card p-3">
              <p className="font-semibold text-sm">{m.home_team} vs {m.away_team}</p>
              <p className="text-xs text-mute">{m.title} · Stake KSh {(m.stake_cents/100).toLocaleString()} · Win KSh {(m.payout_cents/100).toLocaleString()}</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {(m.options || []).map((o: any) => (
                  <button
                    key={o.key}
                    type="button"
                    className="rounded-lg border border-claret/30 px-3 py-1.5 text-xs font-semibold text-claret"
                    onClick={() => {
                      if (!user) { setNote("Sign in to place a prediction."); return; }
                      void placePredictionBetFn({ data: { marketId: m.id, optionKey: o.key } })
                        .then((r) => { setNote(r.message); setPayBet({ betId: r.betId, amount: r.stakeCents }); })
                        .catch((e) => setNote(String(e?.message || e)));
                    }}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          {!markets.length ? <p className="text-sm text-mute">No open markets yet.</p> : null}
        </div>
        {payBet ? (
          <div className="mt-4 max-w-md">
            <MpesaStkPrompt featureKey="predictions" amountCents={payBet.amount} refId={payBet.betId} description="Match prediction" />
          </div>
        ) : null}
      </section>

      <AutoRotatingAd placement="rail" slotIndex={3} className="rounded-lg border border-line p-2" />
        </aside>
      </div>
</SiteFrame>
  );
}


function MessageActions({ id, roomKind }: { id: string; roomKind: string }) {
  return (
    <div className="mt-1 flex gap-2 text-xs">
      <button type="button" className="text-mute hover:text-claret" onClick={() => void import("@/lib/news/api-functions").then(m => m.reactRoomMessageFn({ data: { messageId: id, reaction: "like" } }))}>Like</button>
      <button type="button" className="text-mute hover:text-claret" onClick={() => void import("@/lib/news/api-functions").then(m => m.reactRoomMessageFn({ data: { messageId: id, reaction: "fire" } }))}>🔥</button>
    </div>
  );
}
