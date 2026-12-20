import { useEffect } from "react";
import { reportSystemErrorFn } from "@/lib/news/api-functions";

/**
 * Captures window errors + unhandled promise rejections across the whole site
 * and sends them to site_error_logs with stack → source file mapping on the server.
 */
/** Browser/extension noise and transient network blips that are not site bugs. */
const IGNORED_ERRORS =
  /ResizeObserver loop|Script error\.?$|Failed to fetch|NetworkError|Load failed|AbortError|The operation was aborted|timeout|cancelled|chrome-extension|moz-extension|Non-Error promise rejection|Failed to fetch dynamically imported module|Importing a module script failed/i;
const MAX_REPORTS_PER_PAGE = 5;

export function SystemErrorCapture() {
  useEffect(() => {
    const seen = new Set<string>();
    let sent = 0;
    const report = (payload: {
      message: string;
      stack?: string;
      source?: string;
      path?: string;
    }) => {
      // Refreshing must never flood the error log: skip noise, dedupe, cap per page load.
      if (IGNORED_ERRORS.test(payload.message || "")) return;
      const key = `${payload.source}|${payload.message}`.slice(0, 300);
      if (seen.has(key) || sent >= MAX_REPORTS_PER_PAGE) return;
      seen.add(key);
      sent += 1;
      void reportSystemErrorFn({
        data: {
          level: "error",
          source: payload.source || "window",
          message: payload.message,
          stack: payload.stack || "",
          path: payload.path || (typeof window !== "undefined" ? window.location.pathname : ""),
          env: "client",
        },
      }).catch(() => {
        /* never break the page */
      });
    };

    const onError = (event: ErrorEvent) => {
      report({
        message: event.message || "Unknown error",
        stack: event.error?.stack || `${event.filename}:${event.lineno}:${event.colno}`,
        source: "window.onerror",
        path: typeof window !== "undefined" ? window.location.pathname : "",
      });
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const message =
        reason?.message || (typeof reason === "string" ? reason : "Unhandled promise rejection");
      const stack = reason?.stack || "";
      report({
        message: String(message),
        stack: String(stack),
        source: "unhandledrejection",
      });
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return null;
}
