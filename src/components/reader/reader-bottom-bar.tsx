import { Heart, MessageCircle, Share2 } from "lucide-react";

function compact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}K`;
  return String(n);
}

/**
 * The reader's action dock. It stays at the bottom of the screen while reading:
 * a comment field that opens the discussion, then like, comments and shares with their counts.
 */
export function ReaderBottomBar({
  liked, likeCount, commentCount, shareCount, onLike, onComment, onShare,
}: {
  liked: boolean;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  onLike: () => void;
  onComment: () => void;
  onShare: () => void;
}) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] pt-2">
      <div className="mx-auto flex max-w-2xl items-center gap-2 rounded-full border border-black/10 bg-white/90 p-1.5 shadow-[0_8px_30px_rgba(0,0,0,0.12)] backdrop-blur-md">
        <button
          type="button"
          onClick={onComment}
          className="flex-1 truncate rounded-full bg-[#f3f1ee] px-4 py-2.5 text-left text-sm text-[#6b6b6b] hover:bg-[#ebe8e3]"
        >
          Write a comment…
        </button>
        <button type="button" onClick={onLike} aria-pressed={liked} aria-label={liked ? "Unlike" : "Like"}
          className="flex min-w-[3.25rem] flex-col items-center rounded-full px-2 py-1 text-[#111] hover:bg-[#f3f1ee]">
          <Heart className={"h-5 w-5 " + (liked ? "fill-[#8b1e2d] text-[#8b1e2d]" : "")} />
          <span className="text-[11px] font-semibold tabular-nums">{compact(likeCount)}</span>
        </button>
        <button type="button" onClick={onComment} aria-label="Comments"
          className="flex min-w-[3.25rem] flex-col items-center rounded-full px-2 py-1 text-[#111] hover:bg-[#f3f1ee]">
          <MessageCircle className="h-5 w-5" />
          <span className="text-[11px] font-semibold tabular-nums">{compact(commentCount)}</span>
        </button>
        <button type="button" onClick={onShare} aria-label="Share"
          className="flex min-w-[3.25rem] flex-col items-center rounded-full px-2 py-1 text-[#111] hover:bg-[#f3f1ee]">
          <Share2 className="h-5 w-5" />
          <span className="text-[11px] font-semibold tabular-nums">{compact(shareCount)}</span>
        </button>
      </div>
    </div>
  );
}
