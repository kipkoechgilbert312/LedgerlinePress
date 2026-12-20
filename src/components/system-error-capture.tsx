import { useEffect } from "react";
import { reportSystemErrorFn } from "@/lib/news/api-functions";

/**
 * Captures window errors + unhandled promise rejections across the whole site
 * and sends them to site_error_logs with stack → source file mapping on the server.
 */
export function SystemErrorCapture() {
  useEffect(() => {
    const report = (payload: {
      message: string;
      stack?: string;
      source?: string;
      path?: string;
    }) => {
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
