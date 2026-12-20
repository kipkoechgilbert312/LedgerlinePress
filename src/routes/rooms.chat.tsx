import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, getRoomFn, postRoomMessageFn, subscribeRoomFn } from "@/lib/news/api-functions";
import { reactRoomMessageFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine, inputClass } from "@/components/ui";
import { AutoRotatingAd } from "@/components/ad-slot";

export const Route = createFileRoute("/rooms/chat")({
  loader: async () => {
    const home = await getHome();
    const room = await getRoomFn({ data: { kind: "chat" } });
    return { chrome: home.chrome, room };
  },
  head: () => ({
    meta: [
      { title: "Community chat · Ledgerline" },
      { name: "description", content: "Moderated discussion room for news and public affairs." },
    ],
  }),
  component: ChatRoomPage,
});

function ChatRoomPage() {
  const { chrome, room: initial } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [room, setRoom] = useState(initial);
  const [body, setBody] = useState("");
  const [note, setNote] = useState("");

  async function refresh() {
    const r = await getRoomFn({ data: { kind: "chat" } });
    setRoom(r);
  }

  if (!room) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center text-mute">Chat room is not available.</p>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto grid max-w-5xl gap-4 px-3 py-8 lg:grid-cols-[1fr_200px]">
        <div>
          <p className="mb-2"><a href="/how-it-works/chatroom" className="text-sm font-semibold text-claret">Terms of use →</a></p>
          <h1 className="font-serif text-3xl text-claret">{room.title}</h1>
          <p className="mt-2 text-sm text-ink">{room.description}</p>
          <p className="mt-2 text-sm text-mute">{room.benefits}</p>
          <p className="mt-2 text-xs text-mute">
            Adult content is prohibited. Ledgerline is not responsible for private deals between users. See{" "}
            <Link to="/terms" className="text-claret underline">Terms</Link>.
          </p>

          {!user ? (
            <p className="mt-4 rounded-lg border border-line bg-card p-4 text-sm">
              <Link to="/login" className="font-semibold text-claret">Sign in</Link> and verify your account to join the conversation.
            </p>
          ) : !room.canAccess ? (
            <div className="mt-4 rounded-lg border border-line bg-card p-4">
              <p className="text-sm">This room requires a subscription ({(room.priceCents / 100).toFixed(2)} for {room.periodDays} days).</p>
              <button type="button" className={btnClass + " mt-2"} onClick={() => void subscribeRoomFn({ data: { roomId: room.id } }).then((m) => { setNote(String(m)); return refresh(); })}>
                Get access
              </button>
            </div>
          ) : (
            <>
              <div className="mt-4 max-h-[480px] space-y-2 overflow-y-auto rounded-lg border border-line bg-card p-3">
                {room.messages?.map((m: any) => (
                  <div key={m.id} className="rounded-lg bg-paper px-3 py-2 text-sm">
                    <p className="text-xs font-semibold text-claret">{m.authorName} · {new Date(m.createdAt).toLocaleString()}</p>
                    <p>{m.body}</p>
                    <div className="mt-1 flex gap-2 text-xs">
                      <button type="button" className="text-mute hover:text-claret" onClick={() => void reactRoomMessageFn({ data: { messageId: m.id, reaction: "like" } })}>Like</button>
                      <button type="button" className="text-mute hover:text-claret" onClick={() => void reactRoomMessageFn({ data: { messageId: m.id, reaction: "fire" } })}>🔥</button>
                    </div>
                  </div>
                ))}
                {!room.messages?.length ? <p className="text-sm text-mute">No messages yet. Start a civil discussion.</p> : null}
              </div>
              <form
                className="mt-3 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void postRoomMessageFn({ data: { roomId: room.id, body } }).then(() => {
                    setBody("");
                    return refresh();
                  }).catch((err) => setNote(String(err.message || err)));
                }}
              >
                <input className={inputClass + " flex-1"} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Message…" />
                <button type="submit" className={btnClass}>Send</button>
              </form>
            </>
          )}
          {note ? <p className="mt-2 text-sm text-green-800">{note}</p> : null}
          <p className="mt-4 text-sm"><Link to="/" className="text-claret">← Home</Link></p>
        </div>
        <aside className="hidden lg:block">
          <AutoRotatingAd placement="rail" slotIndex={2} className="rounded-lg border border-line p-2" />
        </aside>
      </div>
</SiteFrame>
  );
}
