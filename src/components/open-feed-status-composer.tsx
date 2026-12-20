import { useEffect, useState } from "react";
import {
  listOpenFeedStatusesFn,
  createOpenFeedStatusFn,
  reactOpenFeedStatusFn,
  commentOpenFeedStatusFn,
  listOpenFeedStatusCommentsFn,
  searchMentionUsersFn,
} from "@/lib/news/open-feed-status-function";
import { deleteOpenFeedStatusFn } from "@/lib/news/open-feed-social-function";
import { FacebookReactionButton } from "@/components/facebook-reaction-button";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, areaClass, inputClass } from "@/components/ui";
import { Link } from "@tanstack/react-router";

const REACTIONS = [
  { id: "like", label: "👍" },
  { id: "love", label: "❤️" },
  { id: "haha", label: "😂" },
  { id: "wow", label: "😮" },
  { id: "sad", label: "😢" },
  { id: "angry", label: "😡" },
];

export function OpenFeedStatusComposer() {
  const { user } = useCurrentUserState();
  const [statuses, setStatuses] = useState<any[]>([]);
  const [body, setBody] = useState("");
  const [mediaUrl, setMediaUrl] = useState("");
  const [msg, setMsg] = useState("");
  const [mentions, setMentions] = useState<any[]>([]);
  const [openComments, setOpenComments] = useState<string | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [cBody, setCBody] = useState("");

  async function reload() {
    const r = await listOpenFeedStatusesFn({ data: { userId: user?.id } });
    setStatuses(r.statuses || []);
  }

  useEffect(() => {
    void reload().catch(() => undefined);
  }, [user?.id]);

  useEffect(() => {
    const m = body.match(/@([\w.]{1,30})$/);
    if (m) {
      void searchMentionUsersFn({ data: { q: m[1] } }).then((r) => setMentions(r.users || []));
    } else setMentions([]);
  }, [body]);

  async function post(e: React.FormEvent) {
    e.preventDefault();
    if (!user) { setMsg("Sign in to post."); return; }
    try {
      await createOpenFeedStatusFn({ data: { body, mediaUrl: mediaUrl || undefined, mediaType: mediaUrl ? "image" : "none" } });
      setBody("");
      setMediaUrl("");
      setMsg("Status posted.");
      await reload();
    } catch (err: any) {
      setMsg(err?.message || "Failed");
    }
  }

  async function removeStatus(statusId: string) {
    if (!user || !confirm("Delete this status?")) return;
    try {
      await deleteOpenFeedStatusFn({ data: { statusId } });
      setStatuses((s) => s.filter((x) => x.id !== statusId));
      setMsg("Status deleted.");
    } catch (err: any) {
      setMsg(err?.message || "Could not delete status");
    }
  }

  async function react(statusId: string, reaction: string) {
    if (!user) return;
    await reactOpenFeedStatusFn({ data: { statusId, reaction } });
    await reload();
  }

  async function loadComments(statusId: string) {
    setOpenComments(statusId);
    const r = await listOpenFeedStatusCommentsFn({ data: { statusId } });
    setComments(r.comments || []);
  }

  async function sendComment(statusId: string) {
    if (!user || !cBody.trim()) return;
    await commentOpenFeedStatusFn({ data: { statusId, body: cBody } });
    setCBody("");
    await loadComments(statusId);
    await reload();
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-line bg-card p-4">
        <p className="text-xs font-bold uppercase tracking-wide text-claret">Create story / status</p>
        {!user ? (
          <p className="mt-2 text-sm"><Link to="/login/open-feed" className="underline text-teal-800">Sign in</Link> to post a status like on Facebook.</p>
        ) : (
          <form onSubmit={post} className="mt-3 space-y-2">
            <textarea
              className={areaClass + " w-full"}
              rows={3}
              placeholder="What's on your mind? Use @ to mention someone"
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            {mentions.length > 0 ? (
              <ul className="rounded border border-line bg-paper text-sm">
                {mentions.map((u) => (
                  <li key={u.id}>
                    <button
                      type="button"
                      className="w-full px-3 py-1.5 text-left hover:bg-slate-50"
                      onClick={() => {
                        setBody(body.replace(/@[\w.]*$/, "@" + (u.handle || u.name) + " "));
                        setMentions([]);
                      }}
                    >
                      @{u.handle || u.name}
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
            <input className={inputClass + " w-full"} placeholder="Image URL (optional)" value={mediaUrl} onChange={(e) => setMediaUrl(e.target.value)} />
            <button type="submit" className={btnClass}>Post status</button>
          </form>
        )}
        {msg ? <p className="mt-2 text-sm text-mute">{msg}</p> : null}
      </div>

      <ul className="space-y-4">
        {statuses.map((s) => (
          <li key={s.id} className="rounded-xl border border-line bg-card p-4">
            <p className="text-sm font-semibold text-ink">
              {s.authorName}
              {s.authorHandle ? <span className="font-normal text-mute"> · @{s.authorHandle}</span> : null}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{s.body}</p>
            {s.mediaUrl ? (
              <img src={s.mediaUrl} alt="" className="mt-2 max-h-80 w-full rounded-lg object-cover" />
            ) : null}
            <p className="mt-2 text-xs text-mute">
              {s.reactionCount} reactions · {s.commentCount} comments
              {s.createdAt ? ` · ${new Date(s.createdAt).toLocaleString()}` : ""}
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {REACTIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={`rounded-full px-2 py-0.5 text-sm ${s.myReaction === r.id ? "bg-claret/10 ring-1 ring-claret" : "bg-slate-50"}`}
                  onClick={() => void react(s.id, r.id)}
                  disabled={!user}
                  title={r.id}
                >
                  {r.label}
                </button>
              ))}
              <button type="button" className="ml-2 text-xs text-teal-800 underline" onClick={() => void loadComments(s.id)}>
                Comment
              </button>
            </div>
            {openComments === s.id ? (
              <div className="mt-3 border-t border-line pt-3">
                <ul className="space-y-2 text-sm">
                  {comments.map((c) => (
                    <li key={c.id}>
                      <strong>{c.authorName}</strong> {c.body}
                    </li>
                  ))}
                </ul>
                {user ? (
                  <div className="mt-2 flex gap-2">
                    <input className={inputClass + " flex-1"} value={cBody} onChange={(e) => setCBody(e.target.value)} placeholder="Write a comment…" />
                    <button type="button" className={btnClass + " text-sm"} onClick={() => void sendComment(s.id)}>Send</button>
                  </div>
                ) : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
