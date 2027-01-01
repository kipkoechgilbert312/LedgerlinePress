import { useEffect, useState } from "react";
import { supportAssignFn, supportEscalateFn, supportReplyFn, supportResolveFn, supportTicketDetailFn } from "@/lib/news/api-functions";
import { peopleSupportListFn } from "@/lib/news/admin-people-function";
import {
  Card,
  Empty,
  Notice,
  PageHeader,
  Pill,
  StatTile,
  errorText,
  fieldArea,
  fieldInput,
  fieldLabel,
  fmtDateTime,
  primaryBtn,
  subtleBtn,
} from "@/components/people/people-kit";

const STATUSES = [
  { id: "", label: "All open work" },
  { id: "open", label: "Open" },
  { id: "in_progress", label: "In progress" },
  { id: "waiting_customer", label: "Waiting on member" },
  { id: "escalated", label: "Escalated" },
  { id: "resolved", label: "Resolved" },
  { id: "closed", label: "Closed" },
];

const DEPARTMENTS = [
  { id: "technical", label: "Technical" },
  { id: "accountant", label: "Accounts" },
  { id: "marketer", label: "Marketing" },
  { id: "editor", label: "Editorial" },
];

const PRIORITY_TONE: Record<string, "danger" | "warning" | "neutral"> = { urgent: "danger", high: "warning", normal: "neutral", low: "neutral" };

export function SupportCenter() {
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [assigned, setAssigned] = useState("any");
  const [search, setSearch] = useState("");
  const [tickets, setTickets] = useState<any[]>([]);
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeId, setActiveId] = useState("");
  const [detail, setDetail] = useState<any | null>(null);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const res: any = await peopleSupportListFn({
        data: { status: status || undefined, priority: priority || undefined, assigned, q: search.trim() || undefined, limit: 100 },
      });
      setTickets(res.tickets || []);
      setCounts(res.byStatus || {});
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(() => void load(), 250);
    return () => clearTimeout(t);
    // Reload when any filter changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, priority, assigned, search]);

  async function open(id: string) {
    setActiveId(id);
    setError("");
    try {
      setDetail(await supportTicketDetailFn({ data: id } as any));
    } catch (e) {
      setError(errorText(e));
    }
  }

  const openCount = (counts.open || 0) + (counts.in_progress || 0) + (counts.waiting_customer || 0) + (counts.escalated || 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Support" description="Member tickets, newest urgent first. Reply, assign, escalate or resolve from the panel on the right." />

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <StatTile label="Open work" value={openCount.toLocaleString()} />
        <StatTile label="Waiting on member" value={(counts.waiting_customer || 0).toLocaleString()} tone="neutral" />
        <StatTile label="Escalated" value={(counts.escalated || 0).toLocaleString()} tone="neutral" />
        <StatTile label="Resolved" value={(counts.resolved || 0).toLocaleString()} tone="neutral" />
      </div>

      {error ? <Notice tone="err">{error}</Notice> : null}

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <Card padded={false}>
          <div className="grid gap-3 border-b border-[#eff2f5] p-4">
            <input className={fieldInput} placeholder="Search subject or email" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search tickets" />
            <div className="grid grid-cols-3 gap-2">
              <select className={fieldInput + " h-9 text-xs"} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
                {STATUSES.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
              <select className={fieldInput + " h-9 text-xs"} value={priority} onChange={(e) => setPriority(e.target.value)} aria-label="Priority">
                <option value="">Any priority</option>
                <option value="urgent">Urgent</option>
                <option value="high">High</option>
                <option value="normal">Normal</option>
                <option value="low">Low</option>
              </select>
              <select className={fieldInput + " h-9 text-xs"} value={assigned} onChange={(e) => setAssigned(e.target.value)} aria-label="Assignment">
                <option value="any">Anyone</option>
                <option value="me">Assigned to me</option>
                <option value="unassigned">Unassigned</option>
              </select>
            </div>
          </div>
          <ul className="max-h-[640px] divide-y divide-[#eff2f5] overflow-y-auto">
            {tickets.map((t) => (
              <li key={t.id}>
                <button type="button" onClick={() => void open(t.id)} className={"w-full px-4 py-3 text-left hover:bg-[#fafbfc] " + (activeId === t.id ? "bg-[#7f1733]/5" : "")}>
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-[#181c32]">{t.subject || "(no subject)"}</span>
                    <Pill tone={PRIORITY_TONE[t.priority] || "neutral"}>{t.priority}</Pill>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-[#7e8299]">{t.memberName || t.email || "Member"}</span>
                  <span className="mt-1 flex items-center justify-between text-xs text-[#a1a5b7]">
                    <span>{t.status.replace(/_/g, " ")}{t.assignedTo ? " · assigned" : ""}</span>
                    <span>{fmtDateTime(t.updatedAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
          {!loading && tickets.length === 0 ? <Empty title="No tickets match" text="Change the filters to see more." /> : null}
        </Card>

        <TicketPanel detail={detail} onChanged={async () => { if (activeId) await open(activeId); await load(); }} />
      </div>
    </div>
  );
}

function TicketPanel({ detail, onChanged }: { detail: any | null; onChanged: () => Promise<void> }) {
  const [reply, setReply] = useState("");
  const [internal, setInternal] = useState(false);
  const [dept, setDept] = useState("technical");
  const [deptNote, setDeptNote] = useState("");
  const [resolution, setResolution] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    setMsg(null);
    setReply("");
  }, [detail?.ticket?.id]);

  if (!detail?.ticket) {
    return (
      <Card className="flex min-h-[420px] items-center justify-center">
        <Empty title="Select a ticket" text="Open a ticket from the list to read the conversation and take action." />
      </Card>
    );
  }

  const t = detail.ticket;
  const messages: any[] = detail.messages || [];

  async function run(fn: () => Promise<unknown>, ok: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      setMsg({ tone: "ok", text: ok });
      await onChanged();
    } catch (e) {
      setMsg({ tone: "err", text: errorText(e) });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card padded={false} className="flex flex-col">
      <header className="border-b border-[#eff2f5] px-5 py-4">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-base font-bold text-[#181c32]">{t.subject}</h3>
          <Pill tone={PRIORITY_TONE[t.priority] || "neutral"}>{t.priority}</Pill>
          <Pill>{String(t.status || "").replace(/_/g, " ")}</Pill>
        </div>
        <p className="mt-1 text-xs text-[#7e8299]">
          {t.email || "Member"} · opened {fmtDateTime(t.createdAt)}
          {t.assignedTo ? " · assigned" : " · unassigned"}
        </p>
      </header>

      <div className="max-h-[380px] space-y-3 overflow-y-auto bg-[#fafbfc] p-5">
        {messages.length === 0 ? <p className="text-sm text-[#7e8299]">No messages yet.</p> : null}
        {messages.map((m: any) => (
          <div key={m.id} className={"rounded-lg border px-4 py-3 text-sm " + (m.isInternal ? "border-amber-200 bg-amber-50" : "border-[#eff2f5] bg-white")}>
            <p className="mb-1 text-xs font-semibold text-[#7e8299]">
              {m.isInternal ? "Internal note · " : ""}
              {m.authorRole ? m.authorRole.replace(/_/g, " ") : "Member"}
              {m.createdAt ? ` · ${fmtDateTime(m.createdAt)}` : ""}
            </p>
            <p className="whitespace-pre-wrap leading-relaxed text-[#181c32]">{m.body}</p>
          </div>
        ))}
      </div>

      <div className="space-y-5 p-5">
        {msg ? <Notice tone={msg.tone}>{msg.text}</Notice> : null}

        <div className="space-y-2">
          <label className={fieldLabel} htmlFor="support-reply">Reply</label>
          <textarea id="support-reply" className={fieldArea} rows={4} value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Write a reply or an internal note…" />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-sm text-[#5e6278]">
              <input type="checkbox" checked={internal} onChange={(e) => setInternal(e.target.checked)} />
              Internal note (members cannot see it)
            </label>
            <button
              type="button"
              className={primaryBtn}
              disabled={busy || !reply.trim()}
              onClick={() => run(async () => { await supportReplyFn({ data: { ticketId: t.id, body: reply.trim(), isInternal: internal, status: "in_progress" } }); setReply(""); }, internal ? "Note saved." : "Reply sent.")}
            >
              {internal ? "Save note" : "Send reply"}
            </button>
          </div>
        </div>

        <div className="grid gap-4 border-t border-[#eff2f5] pt-5 md:grid-cols-2">
          <div className="space-y-2">
            <span className={fieldLabel}>Assignment</span>
            <button type="button" className={subtleBtn} disabled={busy || t.assignedTo} onClick={() => run(() => supportAssignFn({ data: { ticketId: t.id } }), "Assigned to you.")}>
              Assign to me
            </button>
          </div>
          <div className="space-y-2">
            <label className={fieldLabel} htmlFor="support-dept">Escalate to</label>
            <div className="flex gap-2">
              <select id="support-dept" className={fieldInput} value={dept} onChange={(e) => setDept(e.target.value)}>
                {DEPARTMENTS.map((d) => (
                  <option key={d.id} value={d.id}>{d.label}</option>
                ))}
              </select>
            </div>
            <input className={fieldInput} placeholder="Reason for escalation" value={deptNote} onChange={(e) => setDeptNote(e.target.value)} />
            <button type="button" className={subtleBtn} disabled={busy || !deptNote.trim()} onClick={() => run(() => supportEscalateFn({ data: { ticketId: t.id, department: dept, note: deptNote.trim() } }), "Escalated.")}>
              Escalate
            </button>
          </div>
          <div className="space-y-2 md:col-span-2">
            <label className={fieldLabel} htmlFor="support-resolution">Resolution</label>
            <input id="support-resolution" className={fieldInput} placeholder="What fixed it" value={resolution} onChange={(e) => setResolution(e.target.value)} />
            <button type="button" className={primaryBtn} disabled={busy || !resolution.trim()} onClick={() => run(() => supportResolveFn({ data: { ticketId: t.id, resolution: resolution.trim() } }), "Marked resolved.")}>
              Mark resolved
            </button>
          </div>
        </div>
      </div>
    </Card>
  );
}
