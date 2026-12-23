/**
 * Staff panel: advanced Hope comment moderation queue.
 */
import { useEffect, useState } from "react";
import {
  adminListHopeCommentsFn,
  adminModerateHopeCommentFn,
} from "@/lib/news/api-functions";
import { DashCard } from "@/components/dashboard-shell";

export function HopeCommentModerationPanel() {
  const [status, setStatus] = useState("flagged");
  const [data, setData] = useState<any>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    setErr("");
    try {
      const r = await adminListHopeCommentsFn({ data: { status, limit: 40 } });
      setData(r);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not load comments");
    }
  }

  useEffect(() => {
    void load();
  }, [status]);

  async function act(commentId: string, action: "hide" | "restore" | "remove") {
    setBusy(commentId + action);
    setMsg("");
    try {
      await adminModerateHopeCommentFn({ data: { commentId, action } });
      setMsg(`Comment ${action}d`);
      void load();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy("");
    }
  }

  const comments: any[] = data?.comments || [];
  const flags: any[] = data?.openFlags || [];

  return (
    <DashCard title="Hope comment moderation">
      <div className="mb-3 flex flex-wrap gap-2">
        {[
          { id: "flagged", label: "Auto-flagged" },
          { id: "hidden", label: "Hidden" },
          { id: "visible", label: "Visible" },
          { id: "removed", label: "Removed" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setStatus(t.id)}
            className={
              "rounded-full px-3 py-1 text-xs font-semibold " +
              (status === t.id ? "bg-claret text-white" : "border border-line text-mute")
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg ? <p className="mb-2 text-sm text-emerald-800">{msg}</p> : null}
      {err ? <p className="mb-2 text-sm text-red-700">{err}</p> : null}

      {flags.length ? (
        <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
          <p className="font-semibold">{flags.length} open comment flags</p>
          <ul className="mt-1 space-y-1">
            {flags.slice(0, 5).map((f) => (
              <li key={f.id}>
                {f.reason}: {String(f.details || "").slice(0, 120)}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {comments.length === 0 ? (
        <p className="text-sm text-mute">No comments in this queue.</p>
      ) : (
        <ul className="space-y-3">
          {comments.map((c) => (
            <li key={c.id} className="rounded-xl border border-line bg-card p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2 text-xs text-mute">
                <span className="font-semibold text-ink">{c.name}</span>
                <span>· {String(c.createdAt || "").slice(0, 16)}</span>
                {c.autoFlagged ? (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-900">
                    flagged
                  </span>
                ) : null}
                <span className="rounded-full bg-slate-100 px-2 py-0.5">{c.status}</span>
                <span>
                  spam {c.spamScore} · tox {c.toxicityScore}
                </span>
              </div>
              {c.storyTitle ? (
                <p className="mt-1 text-xs text-mute">
                  On:{" "}
                  <a href={`/hope/${c.storyId}`} className="text-claret hover:underline">
                    {c.storyTitle}
                  </a>
                </p>
              ) : null}
              <p className="mt-2 whitespace-pre-wrap text-sm">{c.body}</p>
              {c.flagReason ? (
                <p className="mt-1 text-[11px] text-amber-800">Reasons: {c.flagReason}</p>
              ) : null}
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={!!busy}
                  className="rounded-full border border-line px-3 py-1 text-xs font-semibold hover:border-claret"
                  onClick={() => void act(c.id, "restore")}
                >
                  Restore
                </button>
                <button
                  type="button"
                  disabled={!!busy}
                  className="rounded-full border border-line px-3 py-1 text-xs font-semibold hover:border-amber-500"
                  onClick={() => void act(c.id, "hide")}
                >
                  Hide
                </button>
                <button
                  type="button"
                  disabled={!!busy}
                  className="rounded-full border border-line px-3 py-1 text-xs font-semibold text-red-800 hover:border-red-400"
                  onClick={() => void act(c.id, "remove")}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </DashCard>
  );
}
