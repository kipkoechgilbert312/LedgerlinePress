import { useState } from "react";
import type { Gallery } from "@/lib/news/varient-parity";

export function GalleryView({ gallery }: { gallery: Gallery }) {
  const [active, setActive] = useState(0);
  const items = gallery.items || [];
  const current = items[active];

  return (
    <div className="my-8">
      <div className="mb-4">
        <p className="text-xs font-bold uppercase tracking-widest text-claret">Gallery</p>
        <h1 className="mt-1 font-serif text-3xl font-semibold">{gallery.title}</h1>
        {gallery.description ? <p className="mt-2 text-sm text-mute">{gallery.description}</p> : null}
      </div>
      {current ? (
        <div className="overflow-hidden rounded-xl border border-line bg-black/5">
          <img loading="lazy" decoding="async"
            src={current.imageUrl}
            alt={current.altText || current.caption || gallery.title}
            className="max-h-[70vh] w-full object-contain"
          />
          {current.caption ? (
            <p className="border-t border-line bg-card px-4 py-2 text-sm text-mute">{current.caption}</p>
          ) : null}
        </div>
      ) : (
        <p className="text-sm text-mute">No images in this album yet.</p>
      )}
      {items.length > 1 ? (
        <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
          {items.map((it, i) => (
            <button
              key={it.id}
              type="button"
              onClick={() => setActive(i)}
              className={`h-16 w-20 shrink-0 overflow-hidden rounded border-2 ${
                i === active ? "border-claret" : "border-transparent opacity-70"
              }`}
            >
              <img src={it.imageUrl} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      ) : null}
      <p className="mt-2 text-xs text-mute">
        {items.length} photo{items.length === 1 ? "" : "s"}
        {items.length > 1 ? ` · ${active + 1} of ${items.length}` : ""}
      </p>
    </div>
  );
}
