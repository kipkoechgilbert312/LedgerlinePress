import { useState } from "react";
import { openFeedLikeFn, openFeedShareFn } from "@/lib/news/open-feed-creator-function";
import { reactOpenFeedEmojiFn } from "@/lib/news/open-feed-engage-function";
import { ShareButtons } from "@/components/share-buttons";

/** Emoji the server accepts for posts. Kept to the common four so the bar stays compact. */
export const COMMUNITY_REACTIONS = ["👍", "❤️", "🔥", "👏"];

type Props = {
  postId: string;
  title: string;
  url: string;
  likes: number;
  comments: number;
  shares: number;
  views: number;
  reactions: number;
  viewerLiked: boolean;
  signedIn: boolean;
  compact?: boolean;
  commentsHref?: string;
};

/** Like, react, comment, share and views for a community update. Same handlers the Open Feed uses. */
export function CommunityEngagementBar(p: Props) {
  const [liked, setLiked] = useState(p.viewerLiked);
  const [likes, setLikes] = useState(p.likes);
  const [shares, setShares] = useState(p.shares);
  const [reacted, setReacted] = useState<string[]>([]);
  const [reactions, setReactions] = useState(p.reactions);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  const needSignIn = () => setNote("Sign in to do that.");

  async function toggleLike() {
    if (!p.signedIn) return needSignIn();
    if (busy) return;
    setBusy(true);
    setNote("");
    try {
      const r: any = await openFeedLikeFn({ data: { postId: p.postId } });
      const now = r?.liked === true;
      if (now !== liked) setLikes((n) => Math.max(0, n + (now ? 1 : -1)));
      setLiked(now);
    } catch (e: any) {
      setNote(e?.message || "Could not update your like.");
    } finally {
      setBusy(false);
    }
  }

  async function react(emoji: string) {
    if (!p.signedIn) return needSignIn();
    try {
      const r: any = await reactOpenFeedEmojiFn({ data: { targetType: "post", targetId: p.postId, emoji } });
      const on = r?.active === true;
      setReacted((prev) => (on ? [...prev, emoji] : prev.filter((x) => x !== emoji)));
      setReactions((n) => Math.max(0, n + (on ? 1 : -1)));
    } catch (e: any) {
      setNote(e?.message || "Could not add that reaction.");
    }
  }

  async function countShare() {
    // Only signed-in shares are counted on the post. Anonymous shares are still logged for analytics.
    if (!p.signedIn) return;
    try {
      await openFeedShareFn({ data: { postId: p.postId } });
      setShares((n) => n + 1);
    } catch {
      /* the share itself still works */
    }
  }

  const pill = "inline-flex min-h-[36px] items-center gap-1 rounded-full px-3 text-xs font-semibold transition";
  return (
    <div className="space-y-2" data-compact={p.compact ? "1" : "0"}>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={toggleLike} aria-pressed={liked} disabled={busy}
          className={pill + (liked ? " bg-[#176BFF] text-white" : " border border-slate-200 text-[#12366A] hover:border-[#176BFF]")}>
          <span aria-hidden>{liked ? "♥" : "♡"}</span> {likes.toLocaleString()} {likes === 1 ? "like" : "likes"}
        </button>
        <span className="flex flex-wrap gap-1" role="group" aria-label="React">
          {COMMUNITY_REACTIONS.map((e) => (
            <button key={e} type="button" onClick={() => react(e)} aria-pressed={reacted.includes(e)}
              className={"min-h-[36px] min-w-[36px] rounded-full text-base transition " + (reacted.includes(e) ? "bg-[#EEF4FF] ring-1 ring-[#176BFF]/40" : "hover:bg-slate-100")}>
              {e}
            </button>
          ))}
        </span>
        {p.commentsHref ? (
          <a href={p.commentsHref} className={pill + " border border-slate-200 text-[#12366A] hover:border-[#176BFF]"}>
            {p.comments.toLocaleString()} {p.comments === 1 ? "comment" : "comments"}
          </a>
        ) : (
          <span className={pill + " text-[#12366A]"}>{p.comments.toLocaleString()} comments</span>
        )}
        <span className={pill + " text-slate-500"}>{shares.toLocaleString()} shares</span>
        <span className={pill + " text-slate-500"}>{p.views.toLocaleString()} views</span>
        <span className={pill + " text-slate-500"}>{reactions.toLocaleString()} reactions</span>
      </div>
      <div className="flex flex-wrap items-center gap-2" onClickCapture={() => void countShare()}>
        <ShareButtons entityType="post" entityId={p.postId} url={p.url} title={p.title} />
      </div>
      {note ? <p className="text-xs text-rose-700" role="status">{note}</p> : null}
    </div>
  );
}
