import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, listConversationsFn, listMessagesFn, sendMessageFn, startChatFn, listMyThreadsFn } from "@/lib/news/api-functions";
import { PUBLIC_CONTACT_HINT } from "@/lib/news/messaging-access";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine, inputClass } from "@/components/ui";

export const Route = createFileRoute("/community/inbox")({
  loader: async () => ({ chrome: (await getHome()).chrome }),
  head: () => ({ meta: [{ title: "Inbox · Community" }, { name: "robots", content: "noindex" }] }),
  component: InboxPage,
});

function InboxPage() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [convs, setConvs] = useState<any[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [body, setBody] = useState("");
  const [allowedMessaging, setAllowedMessaging] = useState<boolean | null>(null);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!user?.id) return;
    void listMyThreadsFn().then((r: any) => setAllowedMessaging(r.allowed !== false)).catch(() => setAllowedMessaging(false));
    void listConversationsFn().then(setConvs).catch((e) => setErr(String(e.message || e)));
  }, [user?.id]);

  useEffect(() => {
    if (!active || !user?.id) return;
    void listMessagesFn({ data: { conversationId: active } }).then(setMessages).catch(() => setMessages([]));
  }, [active, user?.id]);

  if (!user) {
    return (
      <SiteFrame chrome={chrome}>
        <p className="py-12 text-center">
          <Link to="/login" className="text-[#1877f2] font-semibold">Sign in</Link> to use inbox.
        </p>
      </SiteFrame>
    );
  }

  if (allowedMessaging === false) {
    return (
      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-4 py-10">
          <h1 className="font-serif text-2xl text-claret">Inbox</h1>
          <p className="mt-3 text-sm text-ink">{PUBLIC_CONTACT_HINT}</p>
          <p className="mt-4 text-sm">
            <Link to="/contact" className="font-semibold text-claret underline">Contact form</Link>
            {" · "}
            <Link to="/help" className="font-semibold text-claret underline">Help</Link>
            {" · "}
            <Link to="/support" className="font-semibold text-claret underline">Support</Link>
          </p>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto grid max-w-4xl gap-3 px-3 py-6 md:grid-cols-[240px_1fr]">
        <aside className="rounded-lg border border-line bg-card p-2">
          <div className="mb-2 flex items-center justify-between px-1">
            <h1 className="font-semibold">Inbox</h1>
            <Link to="/community" className="text-xs text-[#1877f2]">Feed</Link>
          </div>
          <ul className="max-h-[70vh] space-y-1 overflow-y-auto text-sm">
            {convs.length === 0 ? <li className="p-2 text-mute">No chats yet</li> : null}
            {convs.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  className={`w-full rounded px-2 py-2 text-left hover:bg-[#f0f2f5] ${active === c.id ? "bg-[#e7f3ff]" : ""}`}
                  onClick={() => setActive(c.id)}
                >
                  <p className="font-semibold">{c.otherName}</p>
                  <p className="truncate text-xs text-mute">{c.lastBody}</p>
                </button>
              </li>
            ))}
          </ul>
        </aside>
        <section className="flex min-h-[420px] flex-col rounded-lg border border-line bg-card">
          {!active ? (
            <p className="m-auto text-sm text-mute">Select a conversation or message someone from their profile.</p>
          ) : (
            <>
              <div className="flex-1 space-y-2 overflow-y-auto p-3">
                {messages.map((m) => (
                  <div key={m.id} className={`max-w-[80%] rounded-2xl px-3 py-2 text-sm ${m.mine ? "ml-auto bg-[#1877f2] text-white" : "bg-[#f0f2f5]"}`}>
                    {!m.mine ? <p className="text-[11px] font-semibold opacity-80">{m.senderName}</p> : null}
                    {m.body}
                  </div>
                ))}
              </div>
              <form
                className="flex gap-2 border-t border-line p-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessageFn({ data: { conversationId: active, body } }).then(() => {
                    setBody("");
                    return listMessagesFn({ data: { conversationId: active } }).then(setMessages);
                  });
                }}
              >
                <input className={inputClass + " flex-1"} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Message…" />
                <button type="submit" className={btnClass}>Send</button>
              </form>
            </>
          )}
          {err ? <p className="p-2 text-sm text-red-600">{err}</p> : null}
        </section>
      </div>
    </SiteFrame>
  );
}
