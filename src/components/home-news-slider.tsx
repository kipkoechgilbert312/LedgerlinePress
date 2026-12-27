/**
 * Sliding news with pictures: a full-width carousel of the latest stories.
 * It slides automatically, pauses on hover or focus, swipes on touch screens,
 * and is steered with the arrows and the dots. The controls sit in their own bar
 * at the bottom, so no headline or summary is covered by them.
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { storyImage, dekOf, Thumb, CategoryPill, Byline } from "@/components/home-cards";
import { stripMarkdownPlain } from "@/components/markdown-safe";

type S = any;

export function NewsSlider({ stories }: { stories: S[] }) {
  const slides = stories.filter((s) => storyImage(s)).slice(0, 8);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % slides.length), 6000);
    return () => window.clearInterval(t);
  }, [slides.length, paused]);

  if (slides.length < 2) return null;
  const go = (n: number) => setI(((n % slides.length) + slides.length) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Latest news with pictures"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onTouchStart={(e) => {
        touchX.current = e.touches[0]?.clientX ?? null;
      }}
      onTouchEnd={(e) => {
        const start = touchX.current;
        touchX.current = null;
        const end = e.changedTouches[0]?.clientX;
        if (start == null || end == null) return;
        if (end - start > 50) go(i - 1);
        else if (start - end > 50) go(i + 1);
      }}
      className="relative"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-900 shadow-2xl sm:aspect-[16/9] xl:aspect-[21/9]">
        {slides.map((st, idx) => {
          const title = stripMarkdownPlain(st.title) || "Untitled";
          const dek = dekOf(st);
          return (
            <div
              key={st.id}
              aria-hidden={idx !== i}
              className="absolute inset-0 transition-transform duration-700 ease-out"
              style={{ transform: `translateX(${(idx - i) * 100}%)` }}
            >
              <Link
                to="/story/$slug"
                params={{ slug: st.slug }}
                className="group relative block h-full w-full no-underline"
                tabIndex={idx === i ? 0 : -1}
              >
                <Thumb src={storyImage(st)} alt="" priority={idx === 0} className="absolute inset-0 h-full w-full object-cover transition-transform duration-[6000ms] ease-out group-hover:scale-105" />
                <span className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/10" aria-hidden="true" />
                <span className="absolute inset-x-0 bottom-0 px-5 pb-20 pt-10 text-white sm:px-10 sm:pb-24">
                  <CategoryPill category={st.category} tone="white" />
                  <span className="mt-3 line-clamp-3 block max-w-4xl font-serif text-[28px] font-bold leading-[1.1] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-4xl lg:text-5xl xl:text-6xl group-hover:underline decoration-white/50 underline-offset-4">
                    {title}
                  </span>
                  {dek ? (
                    <span className="mt-3 block max-w-2xl line-clamp-2 text-sm text-white/90 sm:text-base">{dek}</span>
                  ) : null}
                  <span className="mt-4 block">
                    <Byline story={st} size={30} light />
                  </span>
                </span>
              </Link>
            </div>
          );
        })}

        {/* Control bar: arrows and dots, never over the text. */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 bg-black/55 px-4 py-3 backdrop-blur-sm sm:px-6">
          <span className="text-xs font-semibold tabular-nums text-white/80">
            {i + 1} / {slides.length}
          </span>
          <div className="flex items-center gap-2">
            {slides.map((st, idx) => (
              <button
                key={st.id}
                type="button"
                aria-label={`Show story ${idx + 1}`}
                onClick={() => go(idx)}
                className={"h-2 rounded-full transition-all " + (idx === i ? "w-7 bg-white" : "w-2 bg-white/45 hover:bg-white/80")}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous story"
              onClick={() => go(i - 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-bold text-neutral-900 shadow transition hover:bg-neutral-200"
            >
              ‹
            </button>
            <button
              type="button"
              aria-label="Next story"
              onClick={() => go(i + 1)}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-bold text-neutral-900 shadow transition hover:bg-neutral-200"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
