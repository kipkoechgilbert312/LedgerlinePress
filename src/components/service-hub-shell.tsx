/**
 * Professional shell for product hubs: StudyHub, EventsHub, career services, etc.
 */
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";

export function ServiceHubShell({
  kicker,
  title,
  tagline,
  description,
  actions,
  children,
  tone = "claret",
}: {
  kicker?: string;
  title: string;
  tagline?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  tone?: "claret" | "teal" | "navy" | "brass";
}) {
  const gradient =
    tone === "teal"
      ? "from-teal-900 via-teal-800 to-teal-700"
      : tone === "navy"
        ? "from-slate-900 via-slate-800 to-indigo-900"
        : tone === "brass"
          ? "from-amber-900 via-amber-800 to-orange-800"
          : "from-[#3d0a18] via-[#7f1733] to-[#a61e42]";

  return (
    <div className="min-h-[70vh] bg-[#f5f8fa]">
      <header className={`bg-gradient-to-br ${gradient} text-white`}>
        <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
          {kicker ? (
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{kicker}</p>
          ) : null}
          <h1 className="mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl">{title}</h1>
          {tagline ? <p className="mt-2 text-lg text-white/90">{tagline}</p> : null}
          {description ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/75">{description}</p> : null}
          {actions ? <div className="mt-6 flex flex-wrap gap-2">{actions}</div> : null}
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-4 py-8">{children}</div>
    </div>
  );
}

export function HubCard({
  title,
  blurb,
  href,
  meta,
}: {
  title: string;
  blurb?: string;
  href: string;
  meta?: string;
}) {
  return (
    <Link
      to={href as any}
      className="group flex flex-col rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm transition hover:border-claret/40 hover:shadow-md"
    >
      <h2 className="font-serif text-lg text-ink group-hover:text-claret">{title}</h2>
      {blurb ? <p className="mt-2 flex-1 text-sm text-mute">{blurb}</p> : null}
      {meta ? <p className="mt-3 text-[11px] font-semibold uppercase tracking-wide text-claret">{meta}</p> : null}
    </Link>
  );
}

export function HubStatRow({
  items,
}: {
  items: { label: string; value: string }[];
}) {
  return (
    <div className="mb-8 grid gap-3 sm:grid-cols-3">
      {items.map((it) => (
        <div key={it.label} className="rounded-xl border border-[#eff2f5] bg-white px-4 py-3 text-center shadow-sm">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[#a1a5b7]">{it.label}</p>
          <p className="mt-1 text-xl font-bold text-[#7f1733]">{it.value}</p>
        </div>
      ))}
    </div>
  );
}
