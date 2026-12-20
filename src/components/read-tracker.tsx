import { useEffect, useRef } from "react";
import { startReadSessionFn, readHeartbeatFn } from "@/lib/news/read-tracking-function";

const BEAT_MS = 15_000;

/**
 * Reports visible, focused reading time and scroll depth. The server decides
 * what counts; the client never sets the duration.
 */
export function ReadTracker({ articleId }: { articleId: string }) {
  const sessionRef = useRef<string>("");
  const scrollRef = useRef(0);

  useEffect(() => {
    let timer: number | undefined;
    let stopped = false;
    const visitorKey =
      localStorage.getItem("ll-vid") ||
      (() => {
        const id = crypto.randomUUID();
        localStorage.setItem("ll-vid", id);
        return id;
      })();

    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? Math.round((window.scrollY / max) * 100) : 100;
      scrollRef.current = Math.max(scrollRef.current, Math.min(100, pct));
    };

    const beat = () => {
      if (!sessionRef.current || stopped) return;
      void readHeartbeatFn({
        data: {
          sessionId: sessionRef.current,
          visitorKey,
          visible: document.visibilityState === "visible",
          focused: document.hasFocus(),
          scrollPct: scrollRef.current,
        },
      }).catch(() => undefined);
    };

    void startReadSessionFn({ data: { articleId, visitorKey } })
      .then((r: any) => {
        if (stopped || !r?.ok) return;
        sessionRef.current = r.sessionId;
        timer = window.setInterval(beat, BEAT_MS);
      })
      .catch(() => undefined);

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", beat);
    window.addEventListener("pagehide", beat);
    return () => {
      stopped = true;
      if (timer) window.clearInterval(timer);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", beat);
      window.removeEventListener("pagehide", beat);
    };
  }, [articleId]);

  return null;
}
