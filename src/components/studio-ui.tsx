import { useEffect, useState, type ReactNode } from "react";

/** Shared layout pieces for the admin desk and author studio. Keep these consistent across panels. */

export function StudioPageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200/70 pb-5">
      <div className="min-w-0">
        {eyebrow ? (
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-700">{eyebrow}</p>
        ) : null}
        <h2 className="mt-1 font-serif text-[28px] font-semibold leading-tight tracking-tight text-slate-900">{title}</h2>
        {description ? <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-500">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}

export function StudioPanel({
  title,
  description,
  action,
  children,
  className = "",
}: {
  title?: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={"rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] " + className}>
      {title || action ? (
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            {title ? <h3 className="text-[15px] font-semibold text-slate-900">{title}</h3> : null}
            {description ? <p className="mt-0.5 text-xs text-slate-500">{description}</p> : null}
          </div>
          {action}
        </div>
      ) : null}
      {children}
    </section>
  );
}

const TONES: Record<string, string> = {
  default: "from-slate-50 to-white text-slate-900 ring-slate-200/80",
  indigo: "from-indigo-50 to-white text-indigo-950 ring-indigo-100",
  green: "from-emerald-50 to-white text-emerald-950 ring-emerald-100",
  amber: "from-amber-50 to-white text-amber-950 ring-amber-100",
  rose: "from-rose-50 to-white text-rose-950 ring-rose-100",
};

export function StudioStatTile({
  label,
  value,
  hint,
  tone = "default",
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  tone?: keyof typeof TONES;
  icon?: ReactNode;
}) {
  return (
    <div className={"rounded-2xl bg-gradient-to-br p-4 ring-1 " + TONES[tone]}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">{label}</p>
        {icon ? <span className="text-base opacity-70">{icon}</span> : null}
      </div>
      <p className="mt-2 font-serif text-2xl font-semibold tracking-tight">{value}</p>
      {hint ? <p className="mt-1 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export function StudioEmpty({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/60 px-6 py-10 text-center">
      <p className="font-semibold text-slate-800">{title}</p>
      {body ? <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{body}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function StudioError({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
      <span>{message}</span>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="rounded-lg border border-rose-300 bg-white px-3 py-1.5 text-xs font-semibold text-rose-800">
          Try again
        </button>
      ) : null}
    </div>
  );
}

/* ── Desk error reporting ──────────────────────────────────────────────────
 * Every failed desk request reports through reportDeskError. Visible failures
 * appear in <DeskErrorBanner/>; quiet ones (browser storage) only log.
 */
export const DESK_ERROR_EVENT = "ll-desk-error";

export function reportDeskError(area: string, error: unknown, quiet = false) {
  const message = error instanceof Error ? error.message : String(error ?? "Unknown error");
  console.error(`[desk] ${area}:`, error);
  if (quiet || typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(DESK_ERROR_EVENT, { detail: { id: `${Date.now()}-${Math.random()}`, area, message: message.slice(0, 240) } }),
  );
}

export function DeskErrorBanner() {
  const [items, setItems] = useState<{ id: string; area: string; message: string }[]>([]);
  useEffect(() => {
    const onError = (e: Event) => {
      const d = (e as CustomEvent).detail;
      setItems((prev) => [d, ...prev.filter((x) => x.area !== d.area)].slice(0, 4));
    };
    window.addEventListener(DESK_ERROR_EVENT, onError);
    return () => window.removeEventListener(DESK_ERROR_EVENT, onError);
  }, []);
  if (!items.length) return null;
  return (
    <div className="mb-5 space-y-2">
      {items.map((it) => (
        <div key={it.id} className="flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-900">
          <p className="min-w-0">
            <span className="font-semibold">Couldn’t load {it.area}.</span>{" "}
            <span className="break-words text-rose-800/90">{it.message}</span>
          </p>
          <button
            type="button"
            onClick={() => setItems((prev) => prev.filter((x) => x.id !== it.id))}
            className="shrink-0 rounded-lg border border-rose-300 bg-white px-2.5 py-1 text-xs font-semibold text-rose-800"
          >
            Dismiss
          </button>
        </div>
      ))}
    </div>
  );
}

/** Always returns an array. Use for any server result that a panel will map, filter, or count. */
export function asList<T = any>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}
