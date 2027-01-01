import type { ReactNode } from "react";

export const inputClass =
  "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none";
export const areaClass =
  "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none";
export const btnClass =
  "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50";
export const btnLine =
  "inline-flex h-11 items-center justify-center border border-ink bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50";

export function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-semibold text-ink">{label}</span>
      {children}
    </label>
  );
}

export function Notice({ error, note, children }: { error?: string; note?: string; children?: ReactNode }) {
  const text = error || note || children;
  if (!text) return null;
  return (
    <p className={error ? "text-sm font-semibold text-claret" : "text-sm font-semibold text-ink"} role="status">
      {text}
    </p>
  );
}
