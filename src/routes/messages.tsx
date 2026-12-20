import { useEffect, useState } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, listMyThreadsFn, sendMessageFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import { PUBLIC_CONTACT_HINT } from "@/lib/news/messaging-access";

export const Route = createFileRoute("/messages")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "Messages · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: MessagesPage,
});

function MessagesPage() {
  const { chrome } = Route.useLoaderData();
  const { user, isPending } = useCurrentUserState();
  const [threads, setThreads] = useState<any[]>([]);
  const [allowed, setAllowed] = useState<boolean | null>(null);
  const [body, setBody] = useState("");
  const [subject, setSubject] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) {
      setAllowed(null);
      return;
    }
    void listMyThreadsFn()
      .then((r: any) => {
        setThreads(r.threads || []);
        setAllowed(r.allowed !== false);
      })
      .catch(() => {
        setThreads([]);
        setAllowed(false);
      });
  }, [user?.id]);

  if (!isPending && !user) return <Navigate to="/login" />;

  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!allowed) return;
    setBusy(true);
    setNote("");
    setErr("");
    try {
      await sendMessageFn({
        data: {
          subject: subject || "Message to admin",
          body: body,
        },
      });
      setNote("Message sent to LedgerlinePress admin. They will respond when available.");
      setBody("");
      setSubject("");
      const x = await listMyThreadsFn();
      setThreads(x.threads || []);
    } catch (error: any) {
      setErr(String(error?.message || error || "Could not send message"));
    } finally {
      setBusy(false);
    }
  }

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-xl px-4 py-8">
        <h1 className="font-serif text-2xl text-claret">Messages</h1>

        {allowed === false ? (
          <div className="mt-6 space-y-4 rounded-2xl border border-line bg-card p-5">
            <p className="text-sm text-ink">{PUBLIC_CONTACT_HINT}</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-mute">
              <li>
                <Link to="/contact" className="font-semibold text-claret hover:underline">
                  Contact form
                </Link>
              </li>
              <li>
                <Link to="/help" className="font-semibold text-claret hover:underline">
                  Help
                </Link>
              </li>
              <li>
                <Link to="/support" className="font-semibold text-claret hover:underline">
                  Support
                </Link>
              </li>
              {chrome?.contactEmail ? (
                <li>
                  Email:{" "}
                  <a className="font-semibold text-claret hover:underline" href={`mailto:${chrome.contactEmail}`}>
                    {chrome.contactEmail}
                  </a>
                </li>
              ) : null}
            </ul>
          </div>
        ) : allowed === null ? (
          <p className="mt-4 text-sm text-mute">Checking access…</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-mute">
              Message box for chatting with <strong>LedgerlinePress admin / desk staff only</strong>.
              Authors cannot message other authors here — use this for support, payouts, and editorial questions.
            </p>
            <form onSubmit={send} className="mt-6 space-y-3 rounded-2xl border border-line bg-card p-5 shadow-sm">
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-mute">
                  Subject
                </label>
                <input
                  className={inputClass}
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Subject"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-mute">
                  Message
                </label>
                <textarea
                  className={areaClass}
                  rows={5}
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write your message to admin…"
                />
              </div>
              {err ? <p className="text-sm text-red-700">{err}</p> : null}
              {note ? <p className="text-sm text-emerald-800">{note}</p> : null}
              <button type="submit" className={btnClass} disabled={busy || !body.trim()}>
                {busy ? "Sending…" : "Send to admin"}
              </button>
            </form>
            {threads.length ? (
              <div className="mt-8">
                <h2 className="text-sm font-semibold text-ink">Recent threads</h2>
                <ul className="mt-2 space-y-2">
                  {threads.map((t) => (
                    <li key={t.id} className="rounded-lg border border-line bg-card px-3 py-2 text-sm">
                      {t.subject || "Thread"}{" "}
                      <span className="text-xs text-mute">{t.created_at ? String(t.created_at).slice(0, 10) : ""}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </>
        )}
      </div>
    </SiteFrame>
  );
}
