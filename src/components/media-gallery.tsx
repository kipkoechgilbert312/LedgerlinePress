import { useState } from "react";

export type GalleryImage = { url: string; alt?: string };

/**
 * Displays one or many real images — never raw markdown.
 * 1 → hero card; 2–4 → grid; 5+ → grid + lightbox navigation.
 */
export function MediaGallery({
  images,
  className = "",
}: {
  images: GalleryImage[] | string[] | null | undefined;
  className?: string;
}) {
  const list: GalleryImage[] = (images || [])
    .map((x) => (typeof x === "string" ? { url: x, alt: "" } : x))
    .filter((x) => x.url && !x.url.startsWith("data:") && x.url.length > 4);
  const [open, setOpen] = useState<number | null>(null);

  if (!list.length) return null;

  if (list.length === 1) {
    return (
      <div className={"overflow-hidden rounded-xl border border-slate-200 bg-slate-50 " + className}>
        <button type="button" className="block w-full" onClick={() => setOpen(0)}>
          <img
            src={list[0].url}
            alt={list[0].alt || ""}
            className="max-h-[28rem] w-full object-cover"
            loading="lazy"
          />
        </button>
        {open !== null ? <Lightbox images={list} index={open} onClose={() => setOpen(null)} onNav={setOpen} /> : null}
      </div>
    );
  }

  const grid =
    list.length === 2
      ? "grid-cols-2"
      : list.length === 3
        ? "grid-cols-2 sm:grid-cols-3"
        : "grid-cols-2";

  return (
    <div className={className}>
      <div className={"grid gap-1 overflow-hidden rounded-xl border border-slate-200 " + grid}>
        {list.slice(0, 4).map((img, i) => (
          <button
            key={img.url + i}
            type="button"
            className={"relative overflow-hidden bg-slate-100 " + (list.length === 3 && i === 0 ? "sm:row-span-2" : "")}
            onClick={() => setOpen(i)}
          >
            <img
              src={img.url}
              alt={img.alt || ""}
              className="h-40 w-full object-cover sm:h-48"
              loading="lazy"
            />
            {i === 3 && list.length > 4 ? (
              <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-lg font-semibold text-white">
                +{list.length - 4}
              </span>
            ) : null}
          </button>
        ))}
      </div>
      {open !== null ? <Lightbox images={list} index={open} onClose={() => setOpen(null)} onNav={setOpen} /> : null}
    </div>
  );
}

function Lightbox({
  images,
  index,
  onClose,
  onNav,
}: {
  images: GalleryImage[];
  index: number;
  onClose: () => void;
  onNav: (i: number) => void;
}) {
  const img = images[index];
  if (!img) return null;
  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <button
        type="button"
        className="absolute right-4 top-4 rounded-full bg-white/10 px-3 py-1 text-sm text-white"
        onClick={onClose}
      >
        Close
      </button>
      {images.length > 1 ? (
        <>
          <button
            type="button"
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-white"
            onClick={(e) => {
              e.stopPropagation();
              onNav((index - 1 + images.length) % images.length);
            }}
          >
            ‹
          </button>
          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 px-3 py-2 text-white"
            onClick={(e) => {
              e.stopPropagation();
              onNav((index + 1) % images.length);
            }}
          >
            ›
          </button>
        </>
      ) : null}
      <img loading="lazy" decoding="async"
        src={img.url}
        alt={img.alt || ""}
        className="max-h-[90vh] max-w-full object-contain"
        onClick={(e) => e.stopPropagation()}
      />
    </div>
  );
}
