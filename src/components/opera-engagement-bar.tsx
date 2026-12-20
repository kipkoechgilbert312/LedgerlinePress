/**
 * Opera News–style engagement row: Comment · React · Share
 */
import { Link } from "@tanstack/react-router";

export function OperaEngagementBar({
  commentsCount,
  likesCount,
  dislikesCount,
  sharesCount,
  liked,
  onLike,
  onDislike,
  onShareFacebook,
  onShareX,
  onShareCopy,
}: {
  commentsCount: number;
  likesCount: number;
  dislikesCount?: number;
  sharesCount: number;
  liked?: boolean;
  onLike: () => void;
  onDislike?: () => void;
  onShareFacebook: () => void;
  onShareX: () => void;
  onShareCopy: () => void;
}) {
  return (
    <div className="border-y border-slate-200 py-4">
      <div className="grid grid-cols-3 gap-2 text-center text-sm font-semibold text-slate-800">
        <a href="#comments" className="rounded-lg py-2 hover:bg-slate-50 no-underline text-inherit">
          Comment
        </a>
        <span className="rounded-lg py-2">React</span>
        <span className="rounded-lg py-2">Share</span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 items-start">
        <div className="flex justify-center">
          <a
            href="#comments"
            className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm text-slate-700 no-underline"
          >
            <span aria-hidden>✎</span> Type you…
          </a>
        </div>
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={onLike}
            className={
              "inline-flex h-11 w-11 items-center justify-center rounded-full text-lg " +
              (liked ? "bg-rose-100 text-rose-600" : "bg-slate-100 text-slate-700")
            }
            aria-label="Like"
          >
            👍
          </button>
          <button
            type="button"
            onClick={onDislike}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-lg text-slate-700"
            aria-label="Dislike"
          >
            👎
          </button>
        </div>
        <div className="flex justify-center gap-2">
          <button
            type="button"
            onClick={onShareFacebook}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#1877f2] text-sm font-bold text-white"
            aria-label="Share on Facebook"
          >
            f
          </button>
          <button
            type="button"
            onClick={onShareX}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-black text-sm font-bold text-white"
            aria-label="Share on X"
          >
            𝕏
          </button>
          <button
            type="button"
            onClick={onShareCopy}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-rose-500 text-sm font-bold text-white"
            aria-label="Copy link"
          >
            🔗
          </button>
        </div>
      </div>
      <p className="mt-3 flex flex-wrap justify-between gap-2 px-1 text-xs text-slate-500">
        <span>{commentsCount} Comments</span>
        <span>
          {likesCount} · {dislikesCount ?? 0}
        </span>
        <span>{sharesCount} share{sharesCount === 1 ? "" : "s"}</span>
      </p>
    </div>
  );
}

export function OperaReadNext({
  items,
}: {
  items: { slug: string; title: string; image?: string; author?: string; comments?: number; likes?: number }[];
}) {
  if (!items?.length) return null;
  return (
    <section className="mx-auto mt-10 max-w-3xl px-0">
      <h2 className="mb-4 text-lg font-bold text-slate-900">Read Next</h2>
      <ul className="space-y-4">
        {items.slice(0, 8).map((s) => (
          <li key={s.slug}>
            <Link to="/story/$slug" params={{ slug: s.slug }} className="flex gap-3 no-underline">
              {s.image ? (
                <img src={s.image} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" loading="lazy" />
              ) : (
                <div className="h-16 w-16 shrink-0 rounded-lg bg-slate-100" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-[15px] font-bold leading-snug text-slate-900 line-clamp-2">{s.title}</p>
                <p className="mt-1 flex flex-wrap gap-3 text-xs text-slate-500">
                  {s.author ? <span>{s.author}</span> : null}
                  <span>💬 {s.comments ?? 0}</span>
                  <span>👍 {s.likes ?? 0}</span>
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
