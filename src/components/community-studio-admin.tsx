import { useEffect, useState } from "react";
import { btnClass, btnLine } from "@/components/ui";
import {
  staffListAppealsFn, staffDecideAppealFn, staffListCommentFlagsFn, staffResolveCommentFlagFn,
} from "@/lib/news/community-studio-function";

/** Staff decide appeals and comment flags. A person decides every item here; nothing is automatic. */
export function CommunityStudioAdmin() {
  const [appeals, setAppeals] = useState<any[]>([]);
  const [flags, setFlags] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function load() {
    try {
      setAppeals((await staffListAppealsFn({ data: { status: "open" } })) as any);
      setFlags((await staffListCommentFlagsFn({ data: { status: "open" } })) as any);
    } catch (e: any) {
      setErr(e?.message || "Could not load appeals and flags.");
    }
  }
  useEffect(() => { void load(); }, []);

  async function act(fn: () => Promise<any>, ok: string) {
    setErr(""); setMsg("");
    try { await fn(); setMsg(ok); await load(); } catch (e: any) { setErr(e?.message || "Something went wrong."); }
  }

  return (
    <div className="space-y-8">
      {msg ? <p role="status" className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-900">{msg}</p> : null}
      {err ? <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{err}</p> : null}

      <section className="space-y-3">
        <h3 className="font-semibold text-ink">Open appeals</h3>
        {appeals.length ? appeals.map((a) => (
          <article key={a.id} className="space-y-2 rounded-xl border border-line p-4">
            <p className="text-xs text-mute">Appeal submitted {new Date(a.createdAt).toLocaleString()}</p>
            <p className="whitespace-pre-line text-sm text-ink">{a.body}</p>
            <p className="text-xs text-mute">Original reason: {a.rejectionReason || "none recorded"}</p>
            <p className="text-sm text-ink"><span className="font-semibold">Contributor's appeal:</span> {a.reason}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnLine} onClick={() => act(() => staffDecideAppealFn({ data: { appealId: a.id, outcome: "upheld" } }), "Rejection upheld.")}>Uphold rejection</button>
              <button type="button" className={btnClass} onClick={() => act(() => staffDecideAppealFn({ data: { appealId: a.id, outcome: "overturned" } }), "Appeal overturned. The update is back in the queue for approval.")}>Overturn and requeue</button>
            </div>
          </article>
        )) : <p className="text-sm text-mute">No open appeals.</p>}
      </section>

      <section className="space-y-3">
        <h3 className="font-semibold text-ink">Flagged comments</h3>
        {flags.length ? flags.map((f) => (
          <article key={f.id} className="space-y-2 rounded-xl border border-line p-4">
            <p className="whitespace-pre-line text-sm text-ink">{f.body}</p>
            <p className="text-xs text-mute">Flagged: {f.reason}</p>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={btnLine} onClick={() => act(() => staffResolveCommentFlagFn({ data: { flagId: f.id, action: "dismiss" } }), "Flag dismissed.")}>Dismiss</button>
              <button type="button" className={btnClass} onClick={() => { if (window.confirm("Hide this comment from readers?")) void act(() => staffResolveCommentFlagFn({ data: { flagId: f.id, action: "hide" } }), "Comment hidden."); }}>Hide comment</button>
            </div>
          </article>
        )) : <p className="text-sm text-mute">No open flags.</p>}
      </section>
    </div>
  );
}
