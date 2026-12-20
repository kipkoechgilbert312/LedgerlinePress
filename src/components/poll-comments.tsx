import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  listPollCommentsFn,
  postPollCommentFn,
} from "@/lib/news/election-polls-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, areaClass } from "@/components/ui";

export function PollComments({
  pollId,
  enabled,
}: {
  pollId: string;
  enabled: boolean;
}) {
  const { user } = useCurrentUserState();
  const [comments, setComments] = useState<any[]>([]);
  const [on, setOn] = useState(enabled);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await listPollCommentsFn({ data: { pollId } });
      setComments(res.comments || []);
      setOn(res.enabled !== false);
    } catch {
      setComments([]);
    }
  }, [pollId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!on) {
    return (
      <p className="mt-8 text-sm text-mute">Comments are turned off for this poll.</p>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      setErr("Sign in to comment.");
      return;
    }
    setBusy(true);
    setErr("");
    try {
      await postPollCommentFn({
        data: { pollId, body, parentId: replyTo || undefined },
      });
      setBody("");
      setReplyTo(null);
      await load();
    } catch (ex: any) {
      setErr(ex?.message || "Could not post");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10 border-t border-line pt-6">
      <h2 className="font-serif text-xl text-ink">Discussion</h2>
      <p className="mt-1 text-xs text-mute">Comments and replies · moderated by LedgerlinePress</p>

      {!user ? (
        <p className="mt-3 text-sm">
          <Link to="/join" className="text-teal-800 underline">
            Sign in
          </Link>{" "}
          to join the conversation.
        </p>
      ) : (
        <form onSubmit={submit} className="mt-4 space-y-2">
          {replyTo ? (
            <p className="text-xs text-mute">
              Replying…{" "}
              <button type="button" className="underline" onClick={() => setReplyTo(null)}>
                cancel
              </button>
            </p>
          ) : null}
          <textarea
            className={areaClass + " w-full"}
            rows={3}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={replyTo ? "Write a reply…" : "Share your thoughts…"}
            required
            maxLength={2000}
          />
          <button type="submit" className={btnClass} disabled={busy}>
            {busy ? "Posting…" : replyTo ? "Post reply" : "Post comment"}
          </button>
          {err ? <p className="text-sm text-red-700">{err}</p> : null}
        </form>
      )}

      <ul className="mt-6 space-y-4">
        {comments.map((c) => (
          <li key={c.id} className="rounded-lg border border-line bg-card p-3">
            <p className="text-xs text-mute">
              <strong className="text-ink">{c.authorName || "Member"}</strong>
              {c.authorHandle ? ` · @${c.authorHandle}` : ""}
              {c.createdAt
                ? ` · ${new Date(c.createdAt).toLocaleString()}`
                : ""}
            </p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">{c.body}</p>
            {user ? (
              <button
                type="button"
                className="mt-1 text-xs text-teal-800 underline"
                onClick={() => setReplyTo(c.id)}
              >
                Reply
              </button>
            ) : null}
            {(c.replies || []).length > 0 ? (
              <ul className="mt-3 space-y-2 border-l-2 border-line pl-3">
                {c.replies.map((r: any) => (
                  <li key={r.id}>
                    <p className="text-xs text-mute">
                      <strong className="text-ink">{r.authorName || "Member"}</strong>
                      {r.createdAt
                        ? ` · ${new Date(r.createdAt).toLocaleString()}`
                        : ""}
                    </p>
                    <p className="mt-0.5 whitespace-pre-wrap text-sm text-slate-700">
                      {r.body}
                    </p>
                  </li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
        {!comments.length ? (
          <li className="text-sm text-mute">No comments yet — be the first.</li>
        ) : null}
      </ul>
    </section>
  );
}
