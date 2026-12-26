/**
 * Sliding news with images: a full-width carousel of latest stories that slides
 * automatically, pauses on hover and can be steered with arrows and dots.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { storyImage, dekOf, Thumb, CategoryPill, Byline } from "@/components/home-cards";

type S = any;

export function NewsSlider({ stories }: { stories: S[] }) {
  const slides = stories.filter((s) => storyImage(s)).slice(0, 8);
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % slides.length), 5500);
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
      className="relative"
    >
      <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-neutral-900 shadow-2xl sm:aspect-[21/9]">
        {slides.map((st, idx) => (
          <div
            key={st.id}
            aria-hidden={idx !== i}
            className="absolute inset-0 transition-transform duration-700 ease-out"
            style={{ transform: `translateX(${(idx - i) * 100}%)` }}
          >
            <Link to="/story/$slug" params={{ slug: st.slug }} className="group relative block h-full w-full no-underline" tabIndex={idx === i ? 0 : -1}>
              <Thumb src={storyImage(st)} alt={st.title} priority={idx === 0} className="absolute inset-0 h-full w-full object-cover" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" aria-hidden="true" />
              <span className="absolute inset-x-0 bottom-0 p-5 text-white sm:p-10">
                <CategoryPill category={st.category} tone="white" />
                <span className="mt-3 block max-w-4xl font-serif text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl group-hover:underline decoration-white/40 underline-offset-4">
                  {st.title}
                </span>
                {dekOf(st) ? <span className="mt-3 block max-w-2xl line-clamp-2 text-sm text-white/85 sm:text-base">{dekOf(st)}</span> : null}
                <span className="mt-4 block"><Byline story={st} size={30} /></span>
              </span>
            </Link>
          </div>
        ))}

        <button
          type="button"
          aria-label="Previous story"
          onClick={() => go(i - 1)}
          className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-neutral-900 shadow-lg transition hover:bg-white"
        >
          ‹
        </button>
        <button
          type="button"
          aria-label="Next story"
          onClick={() => go(i + 1)}
          className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-xl font-bold text-neutral-900 shadow-lg transition hover:bg-white"
        >
          ›
        </button>

        <div className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1.5 backdrop-blur">
          {slides.map((st, idx) => (
            <button
              key={st.id}
              type="button"
              aria-label={`Show story ${idx + 1}`}
              onClick={() => go(idx)}
              className={"h-1.5 rounded-full transition-all " + (idx === i ? "w-6 bg-white" : "w-2 bg-white/50 hover:bg-white/80")}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
