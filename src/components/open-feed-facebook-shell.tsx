/**
 * Facebook-like Open Feed chrome: stories rail, "What's on your mind?",
 * people you may know, posts with long-press reactions, edit/delete, follow.
 */
import { useEffect, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { FacebookReactionButton, type FbReactionId } from "@/components/facebook-reaction-button";
import { btnClass, inputClass, areaClass } from "@/components/ui";
import {
  deleteOpenPostFn,
  editOpenPostFn,
  updateOpenFeedProfileMediaFn,
  toggleFollowOpenFn,
  openFeedCreatorDashboardFn,
  deleteOpenFeedStatusFn,
} from "@/lib/news/open-feed-social-function";
import {
  listOpenFeedStatusesFn,
  createOpenFeedStatusFn,
  reactOpenFeedStatusFn,
} from "@/lib/news/open-feed-status-function";

function money(cents: number, currency = "KES") {
  return `${(Number(cents) / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${currency}`;
}

export function OpenFeedStoriesRail({
  user,
  onCreateStatus,
}: {
  user: any;
  onCreateStatus?: () => void;
}) {
  const [statuses, setStatuses] = useState<any[]>([]);

  useEffect(() => {
    void listOpenFeedStatusesFn({ data: { userId: user?.id, limit: 24 } })
      .then((r) => setStatuses(r.statuses || []))
      .catch(() => setStatuses([]));
  }, [user?.id]);

  async function react(statusId: string, reaction: string) {
    if (!user) return;
    await reactOpenFeedStatusFn({ data: { statusId, reaction } });
    const r = await listOpenFeedStatusesFn({ data: { userId: user?.id, limit: 24 } });
    setStatuses(r.statuses || []);
  }

  async function remove(statusId: string) {
    if (!user || !confirm("Delete this status?")) return;
    await deleteOpenFeedStatusFn({ data: { statusId } });
    setStatuses((s) => s.filter((x) => x.id !== statusId));
  }

  return (
    <div className="rounded-2xl border border-line bg-card p-3 shadow-sm">
      <div className="flex gap-3 overflow-x-auto pb-1">
        {/* Your status */}
        <button
          type="button"
          onClick={onCreateStatus}
          className="flex w-[110px] shrink-0 flex-col items-center gap-1"
        >
          <div className="relative h-[150px] w-[110px] overflow-hidden rounded-xl bg-gradient-to-b from-claret/20 to-paper">
            {user?.image ? (
              <img src={user.image} alt="" className="h-full w-full object-cover opacity-90" />
            ) : (
              <div className="flex h-full items-center justify-center text-3xl text-claret">+</div>
            )}
            <span className="absolute bottom-2 left-1/2 flex h-8 w-8 -translate-x-1/2 items-center justify-center rounded-full bg-claret text-lg font-bold text-white shadow">
              +
            </span>
          </div>
          <span className="text-[11px] font-semibold text-ink">Your status</span>
        </button>

        {statuses.map((s) => (
          <div key={s.id} className="group relative flex w-[110px] shrink-0 flex-col items-center gap-1">
            <button
              type="button"
              className="h-[150px] w-[110px] overflow-hidden rounded-xl border-2 border-claret bg-paper text-left"
              onClick={() => react(s.id, s.myReaction === "like" ? "love" : "like")}
              title={s.body}
            >
              {s.mediaUrl ? (
                <img src={s.mediaUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full flex-col justify-end bg-gradient-to-t from-ink/80 to-claret/40 p-2">
                  <p className="line-clamp-4 text-[11px] font-medium text-white">{s.body}</p>
                </div>
              )}
            </button>
            <span className="max-w-[110px] truncate text-[11px] font-semibold text-ink">
              {s.authorName || "Member"}
            </span>
            {user?.id === s.userId ? (
              <button
                type="button"
                className="absolute right-1 top-1 rounded bg-black/60 px-1.5 text-[10px] text-white opacity-0 group-hover:opacity-100"
                onClick={() => void remove(s.id)}
              >
                Delete
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

export function OpenFeedMindComposer({
  user,
  body,
  setBody,
  busy,
  onSubmit,
  onPickPhoto,
}: {
  user: any;
  body: string;
  setBody: (v: string) => void;
  busy?: boolean;
  onSubmit: (e: React.FormEvent) => void;
  onPickPhoto?: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="rounded-2xl border border-line bg-card p-4 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 overflow-hidden rounded-full bg-claret/15 text-center text-sm font-bold leading-10 text-claret">
          {(user?.name || "U").slice(0, 1).toUpperCase()}
        </div>
        <input
          className="flex-1 rounded-full border border-line bg-paper px-4 py-2.5 text-sm outline-none focus:border-claret"
          placeholder="What's on your mind?"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <button type="button" className="rounded-lg px-3 py-1.5 text-sm font-semibold text-mute hover:bg-paper" onClick={onPickPhoto}>
          📷 Photo
        </button>
        <button type="submit" className={btnClass + " ml-auto"} disabled={busy || !body.trim()}>
          {busy ? "Posting…" : "Post"}
        </button>
      </div>
    </form>
  );
}

export function OpenFeedPeopleRail({
  people,
  onFollow,
  onAddFriend,
}: {
  people: any[];
  onFollow?: (userId: string) => void;
  onAddFriend?: (userId: string) => void;
}) {
  if (!people?.length) return null;
  return (
    <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-bold text-ink">People you may know</h2>
        <Link to="/open-feed" className="text-sm font-semibold text-claret">
          See all
        </Link>
      </div>
      <div className="flex gap-3 overflow-x-auto pb-1">
        {people.slice(0, 12).map((p) => (
          <div
            key={p.userId || p.id}
            className="w-[160px] shrink-0 overflow-hidden rounded-xl border border-line bg-paper"
          >
            <div className="h-[140px] bg-claret/10">
              {p.avatarUrl ? (
                <img src={p.avatarUrl} alt="" className="h-full w-full object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center text-3xl text-claret">
                  {(p.displayName || p.name || "?").slice(0, 1)}
                </div>
              )}
            </div>
            <div className="p-2.5">
              <p className="truncate text-sm font-bold text-ink">{p.displayName || p.name}</p>
              <p className="text-[11px] text-mute">
                {p.mutualCount != null ? `${p.mutualCount} mutual friends` : p.handle ? `@${p.handle}` : "Suggested"}
              </p>
              <div className="mt-2 flex flex-col gap-1">
                <button
                  type="button"
                  className="w-full rounded-lg bg-[#1b74e4] py-1.5 text-xs font-bold text-white"
                  onClick={() => onAddFriend?.(p.userId || p.id)}
                >
                  Add friend
                </button>
                <button
                  type="button"
                  className="w-full rounded-lg bg-paper py-1.5 text-xs font-semibold text-ink ring-1 ring-line"
                  onClick={() => onFollow?.(p.userId || p.id)}
                >
                  Follow
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OpenFeedPostCard({
  post,
  currentUserId,
  onLike,
  onComment,
  onShare,
  onReactEmoji,
  onDeleted,
  onEdited,
}: {
  post: any;
  currentUserId?: string;
  onLike: (post: any) => void;
  onComment: (post: any, body: string, parentId?: string) => Promise<void>;
  onShare: (post: any) => void;
  onReactEmoji?: (post: any, reaction: FbReactionId) => void;
  onDeleted?: (postId: string) => void;
  onEdited?: (postId: string, body: string) => void;
}) {
  const [showComments, setShowComments] = useState(false);
  const [cBody, setCBody] = useState("");
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(post.body || "");
  const [busy, setBusy] = useState(false);
  const mine = currentUserId && post.userId === currentUserId;

  async function saveEdit() {
    setBusy(true);
    try {
      await editOpenPostFn({ data: { postId: post.id, body: editBody } });
      onEdited?.(post.id, editBody);
      setEditing(false);
    } catch (e: any) {
      alert(e?.message || "Could not edit");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!confirm("Delete this post?")) return;
    setBusy(true);
    try {
      await deleteOpenPostFn({ data: { postId: post.id } });
      onDeleted?.(post.id);
    } catch (e: any) {
      alert(e?.message || "Could not delete");
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="rounded-2xl border border-line bg-card shadow-sm">
      <header className="flex items-start gap-3 px-4 pt-4">
        <div className="h-10 w-10 overflow-hidden rounded-full bg-claret/15">
          {post.authorAvatar || post.avatarUrl || post.author_avatar || post.profileImage ? (
            <img
              src={post.authorAvatar || post.avatarUrl || post.author_avatar || post.profileImage}
              alt=""
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-bold text-claret">
              {(post.authorName || "?").slice(0, 1)}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-bold text-ink">{post.authorName}</p>
          <p className="text-[11px] text-mute">
            {post.createdAt ? new Date(post.createdAt).toLocaleString() : ""}
            {post.editedAt || post.edited_at ? " · Edited" : ""}
            {post.locationName ? ` · ${post.locationName}` : ""}
          </p>
        </div>
        {mine ? (
          <div className="flex gap-1">
            <button type="button" className="rounded px-2 text-xs text-mute hover:bg-paper" onClick={() => setEditing((v) => !v)}>
              Edit
            </button>
            <button type="button" className="rounded px-2 text-xs text-red-700 hover:bg-red-50" onClick={() => void remove()} disabled={busy}>
              Delete
            </button>
          </div>
        ) : null}
      </header>

      <div className="px-4 py-3">
        {editing ? (
          <div className="space-y-2">
            <textarea className={areaClass} rows={3} value={editBody} onChange={(e) => setEditBody(e.target.value)} />
            <div className="flex gap-2">
              <button type="button" className={btnClass} onClick={() => void saveEdit()} disabled={busy}>
                Save
              </button>
              <button type="button" className="text-sm text-mute" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-ink">{post.body}</p>
        )}
      </div>

      {(() => {
        const photos = Array.isArray(post.photos) ? post.photos : [];
        const primary =
          post.imageUrl ||
          post.mediaUrl ||
          post.heroUrl ||
          post.coverImage ||
          (typeof photos[0] === "string" ? photos[0] : photos[0]?.url || photos[0]?.src) ||
          "";
        if (!primary) return null;
        return (
          <div className="space-y-1">
            <img src={primary} alt="" className="max-h-[420px] w-full object-cover" />
            {photos.length > 1 ? (
              <div className="grid grid-cols-3 gap-1 px-1 pb-1">
                {photos.slice(1, 4).map((p: any, i: number) => {
                  const src = typeof p === "string" ? p : p?.url || p?.src;
                  if (!src) return null;
                  return <img key={i} src={src} alt="" className="h-24 w-full object-cover" />;
                })}
              </div>
            ) : null}
          </div>
        );
      })()}

      <div className="flex items-center justify-between px-4 py-2 text-xs text-mute">
        <span>{post.likes || post.likeCount || 0} likes · {post.reactionCount || 0} reactions</span>
        <span>
          {post.comments || post.commentCount || 0} comments · {post.shares || 0} shares
        </span>
      </div>

      <div className="flex items-center justify-around border-t border-line px-2 py-1">
        <FacebookReactionButton
          current={post.myReaction || (post.likedByMe ? "like" : null)}
          count={post.likes || 0}
          onReact={(r) => {
            if (onReactEmoji) onReactEmoji(post, r);
            else onLike(post);
          }}
        />
        <button
          type="button"
          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-mute hover:bg-paper"
          onClick={() => setShowComments((v) => !v)}
        >
          💬 Comment
        </button>
        <button
          type="button"
          className="rounded-lg px-3 py-1.5 text-sm font-semibold text-mute hover:bg-paper"
          onClick={() => onShare(post)}
        >
          ↗ Share
        </button>
      </div>

      {showComments ? (
        <div className="border-t border-line px-4 py-3">
          <div className="flex gap-2">
            <input
              className={inputClass + " flex-1"}
              placeholder="Write a comment…"
              value={cBody}
              onChange={(e) => setCBody(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && cBody.trim()) {
                  void onComment(post, cBody).then(() => setCBody(""));
                }
              }}
            />
            <button
              type="button"
              className={btnClass}
              onClick={() => {
                if (!cBody.trim()) return;
                void onComment(post, cBody).then(() => setCBody(""));
              }}
            >
              Reply
            </button>
          </div>
          <p className="mt-2 text-[11px] text-mute">Tip: reply to specific comments from the thread once loaded.</p>
        </div>
      ) : null}
    </article>
  );
}

export function OpenFeedCreatorPanel({ user }: { user: any }) {
  const [data, setData] = useState<any>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!user) return;
    void openFeedCreatorDashboardFn()
      .then((d) => {
        setData(d);
        setAvatarUrl(d.profile?.avatar_url || "");
        setCoverUrl(d.profile?.cover_url || "");
      })
      .catch(() => setData(null));
  }, [user?.id]);

  if (!user) {
    return (
      <div className="rounded-2xl border border-line bg-card p-4 text-sm text-mute">
        <Link to="/login/open-feed" className="font-semibold text-claret">
          Sign in
        </Link>{" "}
        to see earnings, withdrawal minimum, and post engagement.
      </div>
    );
  }

  if (!data) {
    return <div className="rounded-2xl border border-line bg-card p-4 text-sm text-mute">Loading your Open Feed dashboard…</div>;
  }

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-card p-4 shadow-sm">
      <h2 className="text-base font-bold text-ink">Your Open Feed dashboard</h2>

      {/* Cover + avatar */}
      <div className="overflow-hidden rounded-xl border border-line">
        <div
          className="h-28 bg-gradient-to-r from-claret/30 to-brass/20 bg-cover bg-center"
          style={coverUrl ? { backgroundImage: `url(${coverUrl})` } : undefined}
        />
        <div className="-mt-8 flex items-end gap-3 px-3 pb-3">
          <div className="h-16 w-16 overflow-hidden rounded-full border-4 border-white bg-claret/20">
            {avatarUrl ? <img src={avatarUrl} alt="" className="h-full w-full object-cover" /> : null}
          </div>
          <div className="pb-1">
            <p className="font-bold text-ink">{data.profile?.display_name || user.name}</p>
            <p className="text-xs text-mute">
              {data.profile?.social_followers || 0} followers · {data.profile?.social_following || 0} following
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <label className="text-xs">
          Profile picture URL
          <input className={inputClass + " mt-1"} value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://…" />
        </label>
        <label className="text-xs">
          Cover / background URL
          <input className={inputClass + " mt-1"} value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="https://…" />
        </label>
      </div>
      <button
        type="button"
        className={btnClass}
        onClick={() => {
          void updateOpenFeedProfileMediaFn({ data: { avatarUrl, coverUrl } })
            .then(() => setMsg("Profile picture and cover updated."))
            .catch((e) => setMsg(e?.message || "Update failed"));
        }}
      >
        Save profile & cover
      </button>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="rounded-xl bg-paper p-3 text-center">
          <p className="text-[10px] uppercase text-mute">Likes</p>
          <p className="text-lg font-bold text-claret">{data.engagement?.likes || 0}</p>
        </div>
        <div className="rounded-xl bg-paper p-3 text-center">
          <p className="text-[10px] uppercase text-mute">Comments</p>
          <p className="text-lg font-bold text-claret">{data.engagement?.comments || 0}</p>
        </div>
        <div className="rounded-xl bg-paper p-3 text-center">
          <p className="text-[10px] uppercase text-mute">Shares</p>
          <p className="text-lg font-bold text-claret">{data.engagement?.shares || 0}</p>
        </div>
        <div className="rounded-xl bg-paper p-3 text-center">
          <p className="text-[10px] uppercase text-mute">Views</p>
          <p className="text-lg font-bold text-claret">{data.engagement?.views || 0}</p>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-paper p-3">
        <p className="text-sm font-semibold text-ink">Earnings</p>
        <p className="mt-1 text-2xl font-bold text-claret">{money(data.earningsCents || 0)}</p>
        <p className="mt-1 text-xs text-mute">
          Minimum withdrawal: <strong>{money(data.minWithdrawCents || 0)}</strong>
          {data.withdrawEnabled ? " · Withdrawals enabled by LedgerlinePress" : " · Withdrawals controlled by admin"}
        </p>
        {data.canWithdraw ? (
          <p className="mt-2 text-xs font-semibold text-emerald-800">You can request a withdrawal from payment methods below.</p>
        ) : (
          <p className="mt-2 text-xs text-mute">Keep engaging — payouts follow rates set by LedgerlinePress.</p>
        )}
      </div>

      <div>
        <p className="text-sm font-semibold text-ink">Payment methods</p>
        <p className="text-xs text-mute">Set methods on your Open Feed login pathway dashboard or desk payment settings.</p>
        <ul className="mt-2 space-y-1 text-sm">
          {(data.paymentMethods || []).length === 0 ? (
            <li className="text-mute">No methods yet — add M-Pesa / bank for withdrawals.</li>
          ) : (
            (data.paymentMethods || []).map((m: any) => (
              <li key={m.id} className="rounded-lg border border-line px-2 py-1.5">
                {m.method} · {m.account_name || m.phone || m.account_number}
              </li>
            ))
          )}
        </ul>
        <Link to="/login/open-feed" className="mt-2 inline-block text-sm font-semibold text-claret">
          Manage account →
        </Link>
      </div>

      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}

      <div>
        <p className="mb-2 text-sm font-semibold text-ink">Recent posts engagement</p>
        <div className="max-h-48 space-y-1 overflow-y-auto text-xs">
          {(data.posts || []).map((p: any) => (
            <div key={p.id} className="flex justify-between gap-2 rounded border border-line px-2 py-1.5">
              <span className="line-clamp-1 flex-1">{p.body || "(media post)"}</span>
              <span className="shrink-0 text-mute">
                👍{p.likes} 💬{p.comments} ↗{p.shares}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function OpenFeedLayout({
  left,
  main,
  right,
}: {
  left?: ReactNode;
  main: ReactNode;
  right?: ReactNode;
}) {
  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-3 py-4 lg:grid-cols-[1fr_1.4fr_1fr]">
      <aside className="hidden space-y-4 lg:block">{left}</aside>
      <main className="min-w-0 space-y-4">{main}</main>
      <aside className="space-y-4">{right}</aside>
    </div>
  );
}
