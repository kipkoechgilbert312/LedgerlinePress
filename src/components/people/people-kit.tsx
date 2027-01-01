import type { ReactNode } from "react";

/** Shared look for every People screen, matching the desk's admin cards. */

export const ROLE_LABELS: Record<string, string> = {
  subscriber: "Reader",
  author: "Author",
  employer: "Employer",
  editor: "Editor",
  admin: "Admin",
  super_admin: "Super admin",
  accountant: "Accountant",
  support: "Customer care",
  technical: "Technical",
  marketer: "Marketer",
  career_adviser: "Career adviser",
  football_analyst: "Football analyst",
  columnist: "Columnist",
  specialist: "Specialist",
  recipe_chef: "Recipe chef",
  community_reporter: "Community reporter",
  hope_contributor: "Hope contributor",
  heartbridge: "HeartBridge",
  soko_seller: "Seller",
  open_feed: "Open feed",
  savings: "Savings",
  seeker: "Job seeker",
  business: "Business",
};

export function roleLabel(role: string): string {
  if (!role) return "Member";
  return ROLE_LABELS[role] || role.replace(/_/g, " ");
}

export function errorText(e: unknown): string {
  return e instanceof Error ? e.message : String(e || "Something went wrong.");
}

export function fmtDate(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" });
}

export function fmtDateTime(iso?: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleString(undefined, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function initials(name: string): string {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "?";
}

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold tracking-tight text-[#181c32]">{title}</h2>
        {description ? <p className="mt-1 max-w-3xl text-sm leading-relaxed text-[#7e8299]">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function Card({
  title,
  subtitle,
  actions,
  children,
  padded = true,
  className = "",
}: {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
  padded?: boolean;
  className?: string;
}) {
  return (
    <section className={"overflow-hidden rounded-xl border border-[#eff2f5] bg-white shadow-sm " + className}>
      {title || actions ? (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eff2f5] px-5 py-4">
          <div className="min-w-0">
            {title ? <h3 className="text-base font-bold text-[#181c32]">{title}</h3> : null}
            {subtitle ? <p className="mt-0.5 text-xs text-[#7e8299]">{subtitle}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </header>
      ) : null}
      <div className={padded ? "p-5" : ""}>{children}</div>
    </section>
  );
}

const TONES: Record<string, string> = {
  primary: "bg-[#7f1733]/10 text-[#7f1733]",
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-700",
  info: "bg-sky-50 text-sky-700",
  danger: "bg-red-50 text-red-700",
  neutral: "bg-[#f5f8fa] text-[#5e6278]",
};

export function Pill({ tone = "neutral", children }: { tone?: keyof typeof TONES; children: ReactNode }) {
  return (
    <span className={"inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold " + TONES[tone]}>
      {children}
    </span>
  );
}

export function StatTile({
  label,
  value,
  hint,
  tone = "primary",
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: keyof typeof TONES;
}) {
  return (
    <div className="rounded-xl border border-[#eff2f5] bg-white p-5 shadow-sm">
      <div className="text-xs font-semibold uppercase tracking-wide text-[#a1a5b7]">{label}</div>
      <div className="mt-2 flex items-end justify-between gap-3">
        <div className="text-2xl font-bold tracking-tight text-[#181c32]">{value}</div>
        <span className={"h-2.5 w-2.5 rounded-full " + (tone === "neutral" ? "bg-[#a1a5b7]" : "bg-[#7f1733]")} />
      </div>
      {hint ? <div className="mt-1 text-xs text-[#7e8299]">{hint}</div> : null}
    </div>
  );
}

export function Tabs({
  value,
  onChange,
  items,
}: {
  value: string;
  onChange: (id: string) => void;
  items: { id: string; label: string; count?: number }[];
}) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-[#eff2f5]">
      {items.map((it) => {
        const active = it.id === value;
        return (
          <button
            key={it.id}
            type="button"
            onClick={() => onChange(it.id)}
            className={
              "-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold transition-colors " +
              (active ? "border-[#7f1733] text-[#7f1733]" : "border-transparent text-[#7e8299] hover:text-[#181c32]")
            }
          >
            {it.label}
            {typeof it.count === "number" ? (
              <span
                className={
                  "rounded-full px-2 py-0.5 text-xs " + (active ? "bg-[#7f1733] text-white" : "bg-[#f5f8fa] text-[#5e6278]")
                }
              >
                {it.count.toLocaleString()}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export function Empty({ title, text }: { title: string; text?: string }) {
  return (
    <div className="px-6 py-12 text-center">
      <p className="text-sm font-semibold text-[#181c32]">{title}</p>
      {text ? <p className="mx-auto mt-1 max-w-md text-sm text-[#7e8299]">{text}</p> : null}
    </div>
  );
}

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return (
    <span
      className="flex shrink-0 items-center justify-center rounded-full bg-[#7f1733]/10 font-bold text-[#7f1733]"
      style={{ width: size, height: size, fontSize: Math.max(11, Math.round(size / 3)) }}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  );
}

export function Notice({ tone, children }: { tone: "ok" | "err"; children: ReactNode }) {
  return (
    <div
      role={tone === "err" ? "alert" : "status"}
      className={
        "rounded-lg border px-4 py-3 text-sm " +
        (tone === "err" ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700")
      }
    >
      {children}
    </div>
  );
}

export const tableHead = "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-[#a1a5b7]";
export const tableCell = "px-4 py-3 align-middle text-sm text-[#3f4254]";
export const subtleBtn =
  "inline-flex h-8 items-center justify-center rounded-md border border-[#eff2f5] bg-white px-3 text-xs font-semibold text-[#181c32] hover:border-[#7f1733] hover:text-[#7f1733] disabled:opacity-50";
export const primaryBtn =
  "inline-flex h-10 items-center justify-center rounded-md bg-[#7f1733] px-4 text-sm font-semibold text-white hover:bg-[#661229] disabled:opacity-50";
export const fieldInput =
  "h-10 w-full rounded-md border border-[#dbdfe9] bg-white px-3 text-sm text-[#181c32] outline-none focus:border-[#7f1733]";
export const fieldArea =
  "w-full rounded-md border border-[#dbdfe9] bg-white px-3 py-2 text-sm leading-relaxed text-[#181c32] outline-none focus:border-[#7f1733]";
export const fieldLabel = "mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#7e8299]";
