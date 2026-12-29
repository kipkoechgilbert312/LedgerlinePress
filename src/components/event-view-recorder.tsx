/**
 * Records one genuine view of an event page. It counts only when the page has stayed
 * visible for a few seconds and the visitor has accepted analytics cookies. The device
 * token is random and is never linked to a person. Renders nothing.
 */
import { useEffect } from "react";
import { recordEventViewFn } from "@/lib/news/events-discovery-function";

const TOKEN_KEY = "ll-eh-viewer";
const DWELL_MS = 4000;

function deviceToken(): string | null {
  try {
    let t = window.localStorage.getItem(TOKEN_KEY);
    if (!t || !/^[A-Za-z0-9_-]{16,80}$/.test(t)) {
      t = (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/[^A-Za-z0-9_-]/g, "");
      window.localStorage.setItem(TOKEN_KEY, t);
    }
    return t;
  } catch {
    return null;
  }
}

export function EventViewRecorder({ eventId }: { eventId: string }) {
  useEffect(() => {
    let consent: string | null = null;
    try {
      consent = window.localStorage.getItem("ll-cookie-consent");
    } catch {
      consent = null;
    }
    if (consent !== "all") return; // analytics only with consent
    const token = deviceToken();
    if (!token) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const start = () => {
      if (timer || document.visibilityState !== "visible") return;
      timer = setTimeout(() => {
        void recordEventViewFn({ data: { eventId, token } }).catch(() => null);
      }, DWELL_MS);
    };
    const stop = () => {
      if (timer) clearTimeout(timer);
      timer = null;
    };
    const onVis = () => (document.visibilityState === "visible" ? start() : stop());
    start();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [eventId]);
  return null;
}
