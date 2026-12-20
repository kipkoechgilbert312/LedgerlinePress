import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, Field, inputClass, areaClass, Notice } from "@/components/ui";

export const Route = createFileRoute("/help")({
  head: () => ({
    meta: [
      { title: "Help & support" },
      { name: "description", content: "Contact customer care for account or payment help." },
    ],
  }),
  component: HelpPage,
});

function HelpPage() {
  const { user } = useCurrentUserState();
  const [chrome, setChrome] = useState<any>(null);
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [category, setCategory] = useState("general");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [mine, setMine] = useState<any[]>([]);

  useEffect(() => {
    void (async () => {
      const { getHome } = await import("@/lib/news/api-functions");
      setChrome((await getHome()).chrome);
    })();
  }, []);

  useEffect(() => {
    if (!user?.id) return;
    void (async () => {
      try {
        const { mySupportTicketsFn } = await import("@/lib/news/api-functions");
        setMine(await mySupportTicketsFn());
      } catch { /* */ }
    })();
  }, [user?.id]);

  if (!chrome) return <main className="p-8 text-mute">Loading…</main>;

  return (
    <SiteFrame chrome={chrome}>
      <h1 className="font-serif text-4xl">Help & support</h1>
      <p className="mt-2 text-sm text-mute">
        Customer care can help with registration, payments, and account access. Complex issues are escalated to the right team.
      </p>
      {msg ? <div className="mt-4"><Notice note={msg} /></div> : null}
      {err ? <p className="mt-4 text-sm text-claret">{err}</p> : null}

      {!user ? (
        <p className="mt-6 text-sm">
          <Link to="/login" className="text-claret font-semibold">Sign in</Link> to submit a support ticket.
        </p>
      ) : (
        <form
          className="mt-8 max-w-xl space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void (async () => {
              setErr(""); setMsg("");
              try {
                const { supportCreateTicketFn, mySupportTicketsFn } = await import("@/lib/news/api-functions");
                await supportCreateTicketFn({ data: { email, subject, body, category } });
                setMsg("Ticket submitted. Customer care will respond on your desk messages and this page.");
                setSubject(""); setBody("");
                setMine(await mySupportTicketsFn());
              } catch (ex) {
                setErr(ex instanceof Error ? ex.message : "Could not submit");
              }
            })();
          }}
        >
          <Field label="Email">
            <input className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} required />
          </Field>
          <Field label="Category">
            <select className={inputClass} value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="general">General</option>
              <option value="registration">Registration / login</option>
              <option value="payment">Payment / payout</option>
              <option value="account">Account</option>
              <option value="technical">Technical</option>
            </select>
          </Field>
          <Field label="Subject">
            <input className={inputClass} value={subject} onChange={(e) => setSubject(e.target.value)} required />
          </Field>
          <Field label="Describe the issue">
            <textarea className={areaClass} rows={5} value={body} onChange={(e) => setBody(e.target.value)} required />
          </Field>
          <button type="submit" className={btnClass}>Submit ticket</button>
        </form>
      )}

      {mine.length > 0 ? (
        <section className="mt-10">
          <h2 className="font-serif text-2xl">Your tickets</h2>
          <ul className="mt-3 divide-y divide-line border-y border-line text-sm">
            {mine.map((t) => (
              <li key={t.id} className="py-3">
                <span className="font-semibold">{t.subject}</span>
                <span className="text-mute"> · {t.status}</span>
                {t.resolution ? <p className="mt-1 text-mute">{t.resolution}</p> : null}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </SiteFrame>
  );
}
