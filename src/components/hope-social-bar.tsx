import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle, Share2 } from "lucide-react";
import { toggleHopeLikeFn, shareHopeStoryFn } from "@/lib/news/hope-stories-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

/** Like, comment and share for a Hope story: the same three actions articles offer, with their counts. */
export function HopeSocialBar({ story }: { story: { id: string; title: string; likes: number; comments: number; shares: number } }) {
  const { user } = useCurrentUserState();
  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(story.likes);
  const [shares, setShares] = useState(story.shares);
  const [note, setNote] = useState("");

  async function like() {
    if (!user) { setNote("Sign in to like"); return; }
    const prev = liked;
    setLiked(!prev);
    setLikes((n) => n + (prev ? -1 : 1));
    try {
      const r: any = await toggleHopeLikeFn({ data: { storyId: story.id } });
      setLiked(!!r?.liked);
    } catch {
      setLiked(prev);
      setLikes((n) => n + (prev ? 1 : -1));
    }
  }

  async function share() {
    const url = `${window.location.origin}/hope/${story.id}`;
    const nav: any = typeof navigator !== "undefined" ? navigator : null;
    if (nav?.share) {
      try { await nav.share({ title: story.title, url }); } catch { /* cancelled */ }
    } else {
      await nav?.clipboard?.writeText(url).catch(() => undefined);
      setNote("Link copied");
    }
    if (user) {
      shareHopeStoryFn({ data: { storyId: story.id } }).then(() => setShares((n) => n + 1)).catch(() => undefined);
    }
  }

  const pill = "flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[13px] font-semibold text-[#2a1518] transition hover:bg-rose-50";
  return (
    <div className="flex flex-wrap items-center gap-1">
      <button type="button" aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"} onClick={like} className={pill}>
        <Heart className={"h-4 w-4 " + (liked ? "fill-rose-700 text-rose-700" : "")} />
        <span className="tabular-nums">{likes}</span>
      </button>
      <Link to="/hope/$id" params={{ id: story.id }} hash="comments" aria-label="Comments" className={pill + " no-underline"}>
        <MessageCircle className="h-4 w-4" />
        <span className="tabular-nums">{story.comments}</span>
      </Link>
      <button type="button" aria-label="Share" onClick={share} className={pill}>
        <Share2 className="h-4 w-4" />
        <span className="tabular-nums">{shares}</span>
      </button>
      {note ? <span role="status" className="ml-1 text-xs text-rose-800">{note}</span> : null}
    </div>
  );
}
