import { Link } from "@tanstack/react-router";
import { categoryLabel, relativeTime } from "@/lib/news/format";
import { stripMarkdownPlain } from "@/components/markdown-safe";
import type { StoryCard } from "@/lib/news/types";

/**
 * Photo URLs for a story, up to three. Accepts web addresses (http, https,
 * protocol-relative) and uploaded files (/uploads/..., /api/media/...), from
 * phone or computer uploads or from S3.
 */
export function storyPhotos(story: StoryCard | null | undefined, max = 3): string[] {
  const s = (story || {}) as any;
  const raw: unknown[] = [
    ...(Array.isArray(s.photos) ? s.photos : []),
    ...(Array.isArray(s.images) ? s.images : []),
    ...(Array.isArray(s.imageUrls) ? s.imageUrls : []),
    s.imageUrl,
    s.image_url,
    s.coverImage,
    s.cover_url,
    s.heroUrl,
    s.thumbnail,
  ];
  const out: string[] = [];
  for (const item of raw) {
    const v = typeof item === "string" ? item : (item as any)?.url || (item as any)?.src || "";
    const url = cleanUrl(String(v || ""));
    if (url && !out.includes(url)) out.push(url);
    if (out.length >= max) break;
  }
  return out;
}

function cleanUrl(input: string): string {
  let u = input.trim();
  if (!u || u.length > 4000) return "";
  if (u.startsWith("//")) u = `https:${u}`;
  else if (/^(uploads|api)\//i.test(u)) u = `/${u}`;
  if (/^https?:\/\//i.test(u)) return u;
  if (u.startsWith("/") && !u.startsWith("//")) return u;
  return "";
}

/**
 * Article row for the homepage feed. The photo count decides the layout:
 *  - no photo: headline and summary only
 *  - one photo: text on the left, the photo on the right
 *  - two photos: headline, then two photos side by side
 *  - three or more: headline, then three photos across
 */
export function StoryFeedCard({ story }: { story: StoryCard }) {
  const photos = storyPhotos(story, 3);
  const title = stripMarkdownPlain(story.title) || "Untitled";
  const dek = story.dek ? stripMarkdownPlain(story.dek) : "";
  const meta = (
    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-mute">
      <span className="font-semibold text-claret">{categoryLabel(story.category)}</span>
      {(story as any).authorName ? <span>· {(story as any).authorName}</span> : null}
      <span>· {relativeTime(story.publishedOn)}</span>
    </div>
  );

  const body =
    photos.length === 1 ? (
      <div className="flex gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="text-[16px] font-semibold leading-snug text-ink group-hover:text-claret">{title}</h3>
          {dek ? <p className="mt-1 line-clamp-2 text-sm text-mute">{dek}</p> : null}
          <div className="mt-2">{meta}</div>
        </div>
        <img
          src={photos[0]}
          alt=""
          width={112}
          height={84}
          loading="lazy"
          decoding="async"
          className="h-[84px] w-[112px] shrink-0 rounded-lg object-cover"
        />
      </div>
    ) : (
      <div>
        <h3 className="text-[16px] font-semibold leading-snug text-ink group-hover:text-claret">{title}</h3>
        {dek ? <p className="mt-1 line-clamp-2 text-sm text-mute">{dek}</p> : null}
        {photos.length >= 2 ? (
          <div className={"mt-2.5 grid gap-1.5 " + (photos.length === 2 ? "grid-cols-2" : "grid-cols-3")}>
            {photos.slice(0, photos.length >= 3 ? 3 : 2).map((src) => (
              <img
                key={src}
                src={src}
                alt=""
                width={240}
                height={160}
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] w-full rounded-md object-cover"
              />
            ))}
          </div>
        ) : null}
        <div className="mt-2">{meta}</div>
      </div>
    );

  return (
    <Link to="/story/$slug" params={{ slug: story.slug }} className="group block px-3 py-3.5 transition hover:bg-paper">
      {body}
    </Link>
  );
}
