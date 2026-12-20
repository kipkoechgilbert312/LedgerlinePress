import { useEffect, useState } from "react";

/**
 * Reading surface: an editorial type system for article bodies.
 * Scoped to .rd-body so nothing outside the article is affected.
 * Design: a serif text column at a comfortable measure, an ink drop cap that opens each story,
 * pull quotes set in claret with a single rule, and figure captions in a quiet sans.
 */
export function ReaderStyles() {
  return (
    <style>{`
      .rd-body { font-family: "Georgia", "Iowan Old Style", "Times New Roman", serif; color: #111; font-size: 19px; line-height: 1.78; letter-spacing: 0.002em; max-width: 36rem; }
      .rd-body p { margin: 0 0 1.25em; text-wrap: pretty; }
      .rd-body > *:first-child > p:first-child::first-letter,
      .rd-body > p:first-child::first-letter {
        float: left; font-size: 4.1em; line-height: 0.86; font-weight: 700; color: #8b1e2d;
        padding: 0.06em 0.12em 0 0; margin-top: 0.06em; font-family: "Georgia", serif;
      }
      .rd-body h2 { font-family: "Georgia", serif; font-size: 1.55em; line-height: 1.2; margin: 1.6em 0 0.6em; font-weight: 700; }
      .rd-body h3 { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 0.95em; letter-spacing: 0.12em; text-transform: uppercase; color: #8b1e2d; margin: 2em 0 0.7em; font-weight: 700; }
      .rd-body blockquote { margin: 2em 0; padding: 0.2em 0 0.2em 1.1em; border-left: 2px solid #8b1e2d; font-style: italic; font-size: 1.22em; line-height: 1.5; color: #222; }
      .rd-body a { color: #8b1e2d; text-decoration: underline; text-underline-offset: 3px; text-decoration-thickness: 1px; }
      .rd-body img, .rd-body figure { max-width: 100%; border-radius: 6px; margin: 1.6em 0; }
      .rd-body figcaption { font-family: system-ui, -apple-system, "Segoe UI", sans-serif; font-size: 0.78em; color: #6b6b6b; margin-top: 0.5em; }
      .rd-body ul, .rd-body ol { padding-left: 1.3em; margin: 0 0 1.25em; }
      .rd-body li { margin-bottom: 0.45em; }
      .rd-body hr { border: 0; height: 1px; background: #d9d4cc; margin: 2.2em 0; }
      @media (max-width: 640px) { .rd-body { font-size: 18px; line-height: 1.72; } }
    `}</style>
  );
}

/** A hairline that fills as the reader reads: claret, 2px, pinned to the top of the viewport. */
export function ReadingProgress() {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setPct(max > 0 ? Math.min(100, Math.max(0, (h.scrollTop / max) * 100)) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <div aria-hidden="true" className="fixed inset-x-0 top-0 z-50 h-[2px] bg-transparent">
      <div className="h-full bg-[#8b1e2d] transition-[width] duration-150" style={{ width: `${pct}%` }} />
    </div>
  );
}
