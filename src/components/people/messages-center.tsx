import { useEffect, useMemo, useState } from "react";
import { sendMessageFn } from "@/lib/news/pools-messaging-ops-function";
import {
  peopleAudienceCountFn,
  peopleMessagingContextFn,
  peopleMyThreadsFn,
  peopleOutboundListFn,
  peopleSearchFn,
  peopleThreadFn,
  sendPeopleMessageFn,
} from "@/lib/news/admin-people-function";
import {
  Avatar,
  Card,
  Empty,
  Notice,
  PageHeader,
  Pill,
  Tabs,
  errorText,
  fieldArea,
  fieldInput,
  fieldLabel,
  fmtDate,
  fmtDateTime,
  primaryBtn,
  roleLabel,
  subtleBtn,
  tableCell,
  tableHead,
} from "@/components/people/people-kit";

type Ctx = { role: string; isStaff: boolean; canBroadcast: boolean; canMessageAdmin: boolean; maxRecipients: number };

/** Audiences a staff member can choose from the drop-down. "individual" opens the person picker. */
export const AUDIENCES: { id: string; label: string; hint: string }[] = [
  { id: "individual", label: "One or more people", hint: "Search by email, phone, handle or name" },
  { id: "authors", label: "All authors", hint: "Everyone whose role is author" },
  { id: "employers", label: "All employers", hint: "Employer accounts" },
  { id: "readers", label: "All readers", hint: "Reader accounts" },
  { id: "contributors", label: "All contributors", hint: "Authors, columnists, specialists and other contributors" },
  { id: "staff", label: "Staff", hint: "Admins, editors, support and other desk roles" },
  { id: "pending", label: "Pending approval", hint: "Applications waiting for a decision" },
  { id: "new", label: "New members (7 days)", hint: "Joined in the last week" },
  { id: "all", label: "All members", hint: "Everyone who is not banned" },
];

export function MessagesCenter() {
  const [ctx, setCtx] = useState<Ctx | null>(null);
  const [error, setError] = useState("");
  const [view, setView] = useState("inbox");

  useEffect(() => {
    peopleMessagingContextFn()
      .then((c) => setCtx(c as Ctx))
      .catch((e) => setError(errorText(e)));
  }, []);

  if (error) return <Notice tone="err">{error}</Notice>;
  if (!ctx) return <p className="text-sm text-[#7e8299]">Loading messages…</p>;

  const tabs = [
    { id: "inbox", label: "Inbox" },
    { id: "compose", label: ctx.canBroadcast ? "Compose" : "Message admin" },
    ...(ctx.canBroadcast ? [{ id: "sent", label: "Sent" }] : []),
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Messages"
        description={
          ctx.canBroadcast
            ? "Write to one member, a group of members or a whole audience. Each person receives the message in their own private thread, and can reply to you there."
            : "Your messages go to the LedgerlinePress admin desk. Replies appear in your inbox."
        }
      />
      <Tabs value={view} onChange={setView} items={tabs} />
      {view === "inbox" ? <Inbox /> : null}
      {view === "compose" ? (ctx.canBroadcast ? <AudienceComposer mode="message" /> : <AdminCompose />) : null}
      {view === "sent" && ctx.canBroadcast ? <SentLog /> : null}
    </div>
  );
}

/* ─── Inbox ────────────────────────────────────────────────────────────────── */

function Inbox() {
  const [threads, setThreads] = useState<any[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState("");
  const [detail, setDetail] = useState<{ thread: { id: string; subject: string }; messages: any[] } | null>(null);
  const [reply, setReply] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  async function loadThreads() {
    const res: any = await peopleMyThreadsFn();
    setThreads(res.threads || []);
    setLoaded(true);
    return res.threads || [];
  }

  async function open(id: string) {
    setActive(id);
    setError("");
    try {
      setDetail((await peopleThreadFn({ data: { threadId: id } })) as any);
    } catch (e) {
      setError(errorText(e));
    }
  }

  useEffect(() => {
    loadThreads()
      .then((list: any[]) => {
        if (list.length) void open(list[0].id);
      })
      .catch((e) => setError(errorText(e)));
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function send() {
    const body = reply.trim();
    if (!body || !active) return;
    setSending(true);
    setError("");
    try {
      await sendMessageFn({ data: { threadId: active, body } });
      setReply("");
      await open(active);
      await loadThreads();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setSending(false);
    }
  }

  if (!loaded) return <p className="text-sm text-[#7e8299]">Loading your conversations…</p>;

  return (
    <div className="grid gap-4 lg:grid-cols-[340px_1fr]">
      <Card padded={false} title="Conversations" subtitle={`${threads.length} thread${threads.length === 1 ? "" : "s"}`}>
        {threads.length === 0 ? (
          <Empty title="No conversations yet" text="Messages you send or receive will appear here." />
        ) : (
          <ul className="max-h-[560px] divide-y divide-[#eff2f5] overflow-y-auto">
            {threads.map((t) => {
              const withNames = (t.with || []).map((w: any) => w.name).join(", ") || "LedgerlinePress";
              return (
                <li key={t.id}>
                  <button
                    type="button"
                    onClick={() => void open(t.id)}
                    className={
                      "w-full px-5 py-3.5 text-left hover:bg-[#fafbfc] " + (active === t.id ? "bg-[#7f1733]/5" : "")
                    }
                  >
                    <span className="flex items-center justify-between gap-3">
                      <span className="truncate text-sm font-semibold text-[#181c32]">{t.subject}</span>
                      <span className="shrink-0 text-xs text-[#a1a5b7]">{fmtDate(t.lastAt)}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-[#7e8299]">{withNames}</span>
                    <span className="mt-1 block truncate text-sm text-[#5e6278]">{t.lastBody || "No messages yet"}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <Card padded={false} className="flex min-h-[420px] flex-col">
        {detail ? (
          <>
            <header className="border-b border-[#eff2f5] px-5 py-4">
              <h3 className="text-base font-bold text-[#181c32]">{detail.thread.subject}</h3>
            </header>
            <div className="flex-1 space-y-3 overflow-y-auto bg-[#fafbfc] p-5">
              {detail.messages.length === 0 ? <p className="text-sm text-[#7e8299]">No messages in this thread yet.</p> : null}
              {detail.messages.map((m) => (
                <div key={m.id} className={"flex " + (m.fromMe ? "justify-end" : "justify-start")}>
                  <div className={"max-w-[78%] rounded-xl px-4 py-3 text-sm shadow-sm " + (m.fromMe ? "bg-[#7f1733] text-white" : "bg-white text-[#181c32]")}>
                    <p className={"mb-1 text-xs font-semibold " + (m.fromMe ? "text-white/80" : "text-[#7e8299]")}>
                      {m.fromMe ? "You" : m.senderName}
                      {!m.fromMe && m.senderRole ? ` · ${roleLabel(m.senderRole)}` : ""} · {fmtDateTime(m.createdAt)}
                    </p>
                    <p className="whitespace-pre-wrap leading-relaxed">{m.body}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-2 border-t border-[#eff2f5] p-4">
              {error ? <Notice tone="err">{error}</Notice> : null}
              <textarea className={fieldArea} rows={3} placeholder="Write a reply…" value={reply} onChange={(e) => setReply(e.target.value)} aria-label="Reply" />
              <div className="flex justify-end">
                <button type="button" className={primaryBtn} disabled={sending || !reply.trim()} onClick={() => void send()}>
                  {sending ? "Sending…" : "Send reply"}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center">
            <Empty title="Select a conversation" text="Choose a thread on the left to read it." />
          </div>
        )}
      </Card>
    </div>
  );
}

/* ─── Author → admin ───────────────────────────────────────────────────────── */

function AdminCompose() {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  async function send() {
    setSending(true);
    setStatus(null);
    try {
      const res: any = await sendMessageFn({ data: { subject: subject.trim(), body: body.trim() } });
      setStatus({ tone: "ok", text: res?.message || "Message sent to the LedgerlinePress admin." });
      setSubject("");
      setBody("");
    } catch (e) {
      setStatus({ tone: "err", text: errorText(e) });
    } finally {
      setSending(false);
    }
  }

  return (
    <Card title="Message the admin desk" subtitle="Authors can write to the LedgerlinePress admin. Other members are not available here.">
      <div className="space-y-4">
        <div className="rounded-lg border border-[#eff2f5] bg-[#fafbfc] px-4 py-3 text-sm">
          <span className="font-semibold text-[#7f1733]">To:</span> LedgerlinePress admin desk
        </div>
        <div>
          <label className={fieldLabel} htmlFor="admin-subject">Subject</label>
          <input id="admin-subject" className={fieldInput} value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Payout question, story issue…" />
        </div>
        <div>
          <label className={fieldLabel} htmlFor="admin-body">Message</label>
          <textarea id="admin-body" className={fieldArea} rows={6} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your message…" />
        </div>
        {status ? <Notice tone={status.tone}>{status.text}</Notice> : null}
        <div className="flex justify-end">
          <button type="button" className={primaryBtn} disabled={sending || !body.trim()} onClick={() => void send()}>
            {sending ? "Sending…" : "Send to admin"}
          </button>
        </div>
      </div>
    </Card>
  );
}

/* ─── Staff composer (also used by Notifications) ──────────────────────────── */

type Picked = { userId: string; displayName: string; handle: string; email: string; phone: string; role: string };

export function AudienceComposer({ mode }: { mode: "message" | "notification" }) {
  const [audience, setAudience] = useState("individual");
  const [picked, setPicked] = useState<Picked[]>([]);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Picked[]>([]);
  const [searching, setSearching] = useState(false);
  const [channel, setChannel] = useState<"message" | "notification" | "both">(mode === "notification" ? "notification" : "message");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [count, setCount] = useState<{ count: number; capped: boolean; max: number } | null>(null);
  const [sending, setSending] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  const isIndividual = audience === "individual";
  const selectedAudience = useMemo(() => AUDIENCES.find((a) => a.id === audience), [audience]);

  useEffect(() => {
    if (isIndividual) {
      setCount(null);
      return;
    }
    let live = true;
    peopleAudienceCountFn({ data: { filter: { segment: audience } } })
      .then((c) => live && setCount(c as any))
      .catch(() => live && setCount(null));
    return () => {
      live = false;
    };
  }, [audience, isIndividual]);

  useEffect(() => {
    const term = query.trim();
    if (!isIndividual || term.length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      setSearching(true);
      peopleSearchFn({ data: { q: term, limit: 20 } })
        .then((r: any) => setResults(r.people || []))
        .catch(() => setResults([]))
        .finally(() => setSearching(false));
    }, 250);
    return () => clearTimeout(t);
  }, [query, isIndividual]);

  function addPerson(p: Picked) {
    setPicked((prev) => (prev.some((x) => x.userId === p.userId) || prev.length >= 50 ? prev : [...prev, p]));
    setQuery("");
    setResults([]);
  }

  async function send(confirmed = false) {
    setStatus(null);
    if (!body.trim()) return setStatus({ tone: "err", text: "Write a message before sending." });
    if (isIndividual && picked.length === 0) return setStatus({ tone: "err", text: "Choose at least one person to send to." });
    setSending(true);
    try {
      const payload = isIndividual
        ? { mode: "individual" as const, recipientIds: picked.map((p) => p.userId) }
        : { mode: "audience" as const, filter: { segment: audience } };
      const res: any = await sendPeopleMessageFn({
        data: { ...payload, subject: subject.trim(), body: body.trim(), channel, confirmed },
      });
      if (res.needsConfirm) {
        setSending(false);
        if (window.confirm(`This will send to ${Number(res.count).toLocaleString()} members. Continue?`)) return send(true);
        return;
      }
      setStatus({ tone: "ok", text: res.message });
      setBody("");
      setSubject("");
      setPicked([]);
    } catch (e) {
      setStatus({ tone: "err", text: errorText(e) });
    } finally {
      setSending(false);
    }
  }

  const recipientSummary = isIndividual
    ? picked.length
      ? `${picked.length} selected`
      : "No one selected"
    : count
      ? `${count.count.toLocaleString()}${count.capped ? "+" : ""} members`
      : "Counting…";

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
      <Card title={mode === "notification" ? "Send a notification" : "Compose"} subtitle="Choose who receives it, then write the message.">
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className={fieldLabel} htmlFor="aud-select">Send to</label>
              <select id="aud-select" className={fieldInput} value={audience} onChange={(e) => setAudience(e.target.value)}>
                {AUDIENCES.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-[#7e8299]">{selectedAudience?.hint}</p>
            </div>
            {mode === "message" ? (
              <div>
                <label className={fieldLabel} htmlFor="channel-select">Deliver as</label>
                <select id="channel-select" className={fieldInput} value={channel} onChange={(e) => setChannel(e.target.value as any)}>
                  <option value="message">Private message</option>
                  <option value="notification">Notification only</option>
                  <option value="both">Message and notification</option>
                </select>
              </div>
            ) : null}
          </div>

          {isIndividual ? (
            <div className="space-y-3">
              <label className={fieldLabel} htmlFor="person-search">Find people</label>
              <input
                id="person-search"
                className={fieldInput}
                placeholder="Type an email, phone number, handle or name (at least 2 characters)"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
              {searching ? <p className="text-xs text-[#7e8299]">Searching…</p> : null}
              {results.length > 0 ? (
                <ul className="max-h-60 divide-y divide-[#eff2f5] overflow-y-auto rounded-lg border border-[#eff2f5]">
                  {results.map((p) => (
                    <li key={p.userId}>
                      <button type="button" className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-[#fafbfc]" onClick={() => addPerson(p)}>
                        <Avatar name={p.displayName} size={30} />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-[#181c32]">{p.displayName}</span>
                          <span className="block truncate text-xs text-[#7e8299]">
                            {[p.email, p.phone, p.handle ? `@${p.handle}` : ""].filter(Boolean).join(" · ")}
                          </span>
                        </span>
                        <Pill>{roleLabel(p.role)}</Pill>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              {picked.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {picked.map((p) => (
                    <span key={p.userId} className="inline-flex items-center gap-2 rounded-full bg-[#7f1733]/10 py-1 pl-3 pr-1.5 text-sm text-[#7f1733]">
                      {p.displayName}
                      <button
                        type="button"
                        aria-label={`Remove ${p.displayName}`}
                        className="flex h-5 w-5 items-center justify-center rounded-full hover:bg-[#7f1733]/20"
                        onClick={() => setPicked((prev) => prev.filter((x) => x.userId !== p.userId))}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <button type="button" className="text-xs font-semibold text-[#7e8299] hover:underline" onClick={() => setPicked([])}>
                    Clear all
                  </button>
                </div>
              ) : null}
            </div>
          ) : null}

          <div>
            <label className={fieldLabel} htmlFor="msg-subject">Subject</label>
            <input id="msg-subject" className={fieldInput} value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={160} placeholder="Short, clear subject" />
          </div>
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wide text-[#7e8299]" htmlFor="msg-body">Message</label>
              <span className="text-xs text-[#a1a5b7]">{body.length.toLocaleString()} / 5,000</span>
            </div>
            <textarea id="msg-body" className={fieldArea} rows={8} maxLength={5000} value={body} onChange={(e) => setBody(e.target.value)} placeholder="Write your message…" />
          </div>

          {status ? <Notice tone={status.tone}>{status.text}</Notice> : null}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm text-[#7e8299]">Recipients: <strong className="text-[#181c32]">{recipientSummary}</strong></span>
            <button type="button" className={primaryBtn} disabled={sending || !body.trim()} onClick={() => void send(false)}>
              {sending ? "Sending…" : mode === "notification" ? "Send notification" : "Send message"}
            </button>
          </div>
        </div>
      </Card>

      <Card title="Delivery" subtitle="What happens when you send">
        <ul className="space-y-3 text-sm text-[#5e6278]">
          <li>Each person gets their own private thread, so replies never reach other members.</li>
          <li>Authors see these messages in their inbox and can reply to you there.</li>
          <li>Banned accounts are skipped automatically.</li>
          <li>Audiences of more than {count?.max ? count.max.toLocaleString() : "5,000"} people must be narrowed first.</li>
          <li>Every send is recorded in the Sent log, with the number of recipients.</li>
        </ul>
      </Card>
    </div>
  );
}

/* ─── Sent log ─────────────────────────────────────────────────────────────── */

function SentLog() {
  const [items, setItems] = useState<any[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load(more: boolean) {
    setLoading(true);
    setError("");
    try {
      const res: any = await peopleOutboundListFn({ data: { cursor: more ? cursor || undefined : undefined, limit: 30 } });
      setItems((prev) => (more ? [...prev, ...res.items] : res.items));
      setCursor(res.nextCursor || null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load(false);
    // Load once on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Card padded={false} title="Sent" subtitle="Everything staff have sent, newest first">
      {error ? <div className="p-5"><Notice tone="err">{error}</Notice></div> : null}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="bg-[#f9fafb]">
            <tr>
              <th className={tableHead}>Sent</th>
              <th className={tableHead}>Audience</th>
              <th className={tableHead}>Delivery</th>
              <th className={tableHead}>Subject</th>
              <th className={tableHead + " text-right"}>Recipients</th>
            </tr>
          </thead>
          <tbody>
            {items.map((m) => (
              <tr key={m.id} className="border-t border-[#eff2f5]">
                <td className={tableCell}>{fmtDateTime(m.createdAt)}</td>
                <td className={tableCell}>{AUDIENCES.find((a) => a.id === m.audience)?.label || m.audience}</td>
                <td className={tableCell}>{m.channel === "notification" ? "Notification" : "Message"}</td>
                <td className={tableCell}>
                  <span className="block font-semibold text-[#181c32]">{m.subject || "(no subject)"}</span>
                  <span className="block max-w-md truncate text-xs text-[#7e8299]">{m.body}</span>
                </td>
                <td className={tableCell + " text-right font-semibold"}>{m.recipients.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!loading && items.length === 0 && !error ? <Empty title="Nothing sent yet" text="Messages and notifications you send will be listed here." /> : null}
      </div>
      {cursor ? (
        <div className="flex justify-center border-t border-[#eff2f5] p-4">
          <button type="button" className={subtleBtn} disabled={loading} onClick={() => void load(true)}>
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      ) : null}
    </Card>
  );
}
