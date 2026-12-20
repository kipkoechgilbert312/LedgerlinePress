import type { ErrorComponentProps } from "@tanstack/react-router";
import { useEffect } from "react";
import { TriangleAlert } from "lucide-react";

const FALLBACK_MESSAGE = "An unexpected error occurred. Try reloading the page.";

function errorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return FALLBACK_MESSAGE;
}

/** Errors a plain reload fixes (stale JS after an update, dropped connection). */
const RECOVERABLE =
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Failed to fetch|Load failed|NetworkError|ChunkLoadError/i;

export function AppErrorComponent({ error }: ErrorComponentProps) {
  useEffect(() => {
    if (!RECOVERABLE.test(errorMessage(error))) return;
    try {
      const last = Number(sessionStorage.getItem("ll-error-reload-at") || 0);
      if (Date.now() - last < 30_000) return; // never reload in a loop
      sessionStorage.setItem("ll-error-reload-at", String(Date.now()));
    } catch {
      return;
    }
    window.location.reload();
  }, [error]);
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-paper px-6 text-center text-ink">
      <span className="text-claret" aria-hidden="true">
        <TriangleAlert className="size-10" strokeWidth={1.75} />
      </span>
      <h1 className="font-serif text-3xl">Something went wrong</h1>
      <p className="max-w-md text-sm break-words text-mute">{errorMessage(error)}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-3">
        <a href="/" className="rounded-full bg-claret px-4 py-2 text-sm font-semibold text-white">
          Front page
        </a>
        <button
          type="button"
          className="rounded-full border border-line px-4 py-2 text-sm font-semibold"
          onClick={() => window.location.reload()}
        >
          Reload
        </button>
      </div>
    </main>
  );
}
