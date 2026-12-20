/**
 * Full-page author workspace — sidebar only (no public site nav / bottom bar).
 */
import { Link } from "@tanstack/react-router";
import { DashboardSignOutButton } from "@/lib/auth/gates";
import type { ReactNode } from "react";

export type StudioTab =
  | "overview"
  | "portfolio"
  | "compose"
  | "tasks"
  | "earnings"
  | "profile"
  | "payments"
  | "payouts"
  | "messages"
  | "analytics"
  | "feed";

const SIDEBAR: { id: StudioTab; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "portfolio", label: "My articles", icon: "☰" },
  { id: "feed", label: "Editorial feed", icon: "◎" },
  { id: "compose", label: "Submit news", icon: "✎" },
  { id: "analytics", label: "Analytics", icon: "▤" },
  { id: "tasks", label: "Assignments", icon: "☑" },
  { id: "messages", label: "Newsroom chat", icon: "💬" },
  { id: "earnings", label: "Earnings", icon: "◈" },
  { id: "payments", label: "Payout methods", icon: "💳" },
  { id: "payouts", label: "Payout history", icon: "↓" },
  { id: "profile", label: "Profile & verification", icon: "☺" },
];

export function AuthorStudioShell({
  active,
  onTab,
  children,
  welcomeName,
  verified,
  roleLabel = "Author",
}: {
  active: StudioTab;
  onTab: (t: StudioTab) => void;
  children: ReactNode;
  welcomeName?: string;
  verified?: boolean;
  roleLabel?: string;
}) {
  return (
    <div className="fixed inset-0 z-[80] flex bg-[#f4f6f9]">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col bg-gradient-to-b from-[#12141d] to-[#0b0d13] text-slate-200 md:flex lg:w-64">
        <div className="border-b border-white/10 px-4 py-5">
          <p className="font-serif text-[17px] font-semibold tracking-tight text-white">LedgerlinePress</p>
          <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#6b6f86]">Author workspace</p>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto px-2 py-3">
          {SIDEBAR.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              className={
                "flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm transition duration-150 " +
                (active === item.id
                  ? "bg-white/[0.08] font-semibold text-white shadow-inner shadow-black/20"
                  : "text-[#9a9db3] hover:bg-white/[0.04] hover:text-white")
              }
            >
              <span className="w-5 text-center text-xs opacity-80">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div className="border-t border-white/10 px-4 py-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/25 text-sm font-bold text-emerald-200">
              {(welcomeName || "A").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">{welcomeName || "Author"}</p>
              <p className="flex flex-wrap items-center gap-1 text-[11px] text-slate-400">
                {roleLabel}
                {verified ? (
                  <span className="rounded bg-sky-500/25 px-1.5 text-[10px] font-semibold text-sky-200">Verified</span>
                ) : (
                  <span className="rounded bg-amber-500/20 px-1.5 text-[10px] font-semibold text-amber-200">Pending</span>
                )}
              </p>
            </div>
          </div>
          <Link to="/" className="mt-3 block text-xs text-slate-400 no-underline hover:text-white">
            ← Exit to website
          </Link>
          <div className="mt-3">
            <DashboardSignOutButton className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15" />
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <div>
            <p className="text-xs text-slate-500">Welcome,</p>
            <h1 className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
              {welcomeName || "Author"}
              {verified ? (
                <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-100">
                  ✓ Verified journalist
                </span>
              ) : (
                <span className="inline-flex items-center rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-100">
                  Verification pending
                </span>
              )}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onTab("compose")}
              className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
            >
              + Submit news
            </button>
            <Link
              to="/author/compose"
              className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800 no-underline"
            >
              Compose
            </Link>
            <DashboardSignOutButton />
          </div>
        </header>

        {/* Mobile section chips only — not public site nav */}
        <div className="flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-white px-2 py-2 md:hidden">
          {SIDEBAR.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTab(item.id)}
              className={
                "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold " +
                (active === item.id ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600")
              }
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 sm:px-6 sm:py-6">{children}</div>
      </div>
    </div>
  );
}

export function StudioStat({
  label,
  value,
  icon,
  tone = "default",
}: {
  label: string;
  value: string | number;
  icon?: string;
  tone?: "default" | "green" | "blue" | "amber" | "rose";
}) {
  const tones = {
    default: "border-slate-100 bg-white",
    green: "border-emerald-100 bg-emerald-50/80",
    blue: "border-sky-100 bg-sky-50/80",
    amber: "border-amber-100 bg-amber-50/80",
    rose: "border-rose-100 bg-rose-50/80",
  };
  return (
    <div className={"rounded-2xl border p-4 shadow-sm " + tones[tone]}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {icon ? <span className="mr-1">{icon}</span> : null}
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}

export function PortfolioTabs({
  value,
  onChange,
}: {
  value: "published" | "review" | "draft" | "rejected";
  onChange: (v: "published" | "review" | "draft" | "rejected") => void;
}) {
  const items = [
    { id: "published" as const, label: "Published" },
    { id: "review" as const, label: "Under Review" },
    { id: "draft" as const, label: "Drafts" },
    { id: "rejected" as const, label: "Rejected" },
  ];
  return (
    <div className="flex flex-wrap gap-4 border-b border-slate-200 text-sm font-semibold">
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          className={
            "pb-2 " + (value === it.id ? "border-b-2 border-slate-900 text-slate-900" : "text-slate-400")
          }
          onClick={() => onChange(it.id)}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export function PortfolioRow({
  title,
  date,
  thumb,
  views,
  likes,
  comments,
  status,
  rejectionNote,
  storyId,
  canReedit,
}: {
  title: string;
  date?: string;
  thumb?: string;
  views?: number;
  likes?: number;
  comments?: number;
  status?: string;
  rejectionNote?: string;
  storyId?: string;
  canReedit?: boolean;
}) {
  return (
    <article className="flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition hover:border-slate-300">
      <PortfolioThumb title={title} src={thumb} />
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold leading-snug text-slate-900 line-clamp-2">{title}</h3>
        <p className="mt-1 text-[11px] text-slate-400">
          {date || ""}
          {status ? (
            <span className="ml-2 inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold capitalize text-slate-700 ring-1 ring-slate-200">
              {status.replace(/_/g, " ")}
            </span>
          ) : null}
        </p>
        {rejectionNote ? (
          <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1 text-[11px] text-amber-950">
            <span className="font-semibold">Rejection reason: </span>
            {rejectionNote}
          </p>
        ) : null}
        <p className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
          <span>👁 {views ?? 0}</span>
          <span>💬 {comments ?? 0}</span>
          <span>♥ {likes ?? 0}</span>
          {canReedit && storyId ? (
            <Link
              to="/author/compose"
              search={{ edit: storyId } as any}
              className="font-semibold text-emerald-700 no-underline"
            >
              Re-edit & resubmit →
            </Link>
          ) : null}
        </p>
      </div>
    </article>
  );
}

export function TaskCard({
  title,
  articles,
  commission,
  remaining,
}: {
  title: string;
  articles: number;
  commission: string;
  remaining?: string;
}) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
      {remaining ? (
        <p className="mb-2 inline-flex rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
          {remaining}
        </p>
      ) : null}
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Assignment</p>
      <h3 className="mt-0.5 text-base font-bold text-slate-900">“{title}”</h3>
      <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-600">
        <span>📄 {articles} articles</span>
        <span>💰 {commission}</span>
      </div>
    </div>
  );
}

export function ComposePromoCard() {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-slate-50 to-sky-50 px-5 py-6">
        <h2 className="text-xl font-bold text-slate-900">Efficient editorial tool</h2>
        <p className="mt-1 text-sm text-slate-600">
          Produce an article anywhere — title, body, media, then submit for desk review.
        </p>
        <Link
          to="/author/compose"
          className="mt-4 inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white no-underline"
        >
          Open compose
        </Link>
      </div>
    </div>
  );
}

export function EditorialKanban({
  pending,
  review,
  approved,
  rejected = [],
}: {
  pending: any[];
  review: any[];
  approved: any[];
  rejected?: any[];
}) {
  const cols = [
    { key: "pending", title: `Pending (${pending.length})`, items: pending, tint: "bg-rose-50 border-rose-100" },
    { key: "review", title: `In review (${review.length})`, items: review, tint: "bg-amber-50 border-amber-100" },
    { key: "approved", title: `Approved (${approved.length})`, items: approved, tint: "bg-sky-50 border-sky-100" },
    { key: "rejected", title: `Rejected (${rejected.length})`, items: rejected, tint: "bg-orange-50 border-orange-100" },
  ];
  return (
    <div className="grid gap-4 lg:grid-cols-2 xl:grid-cols-4">
      {cols.map((col) => (
        <div key={col.key} className="min-h-[12rem] rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
          <h3 className="mb-3 text-sm font-bold text-slate-800">{col.title}</h3>
          <div className="space-y-2">
            {col.items.slice(0, 12).map((s: any) => {
              const note = s.editorNote || s.editor_note || s.rejectionReason || s.review_note || "";
              const canReedit = col.key === "rejected" || col.key === "pending";
              return (
              <div key={s.id || s.slug} className={"rounded-xl border p-3 " + col.tint}>
                <p className="text-[10px] font-semibold uppercase text-slate-500">{s.category || "Story"}</p>
                <p className="mt-1 text-sm font-semibold leading-snug text-slate-900 line-clamp-2">
                  {s.title || s.slug || "Untitled"}
                </p>
                {note && col.key === "rejected" ? (
                  <p className="mt-1.5 text-[11px] text-orange-900 line-clamp-3">
                    <span className="font-semibold">Reason: </span>
                    {note}
                  </p>
                ) : null}
                <p className="mt-2 text-[11px] text-slate-500">
                  {String(s.status || col.key)}
                  {s.publishedOn || s.createdAt
                    ? ` · ${String(s.publishedOn || s.createdAt).slice(0, 16).replace("T", " ")}`
                    : ""}
                </p>
                {canReedit && s.id ? (
                  <Link
                    to="/author/compose"
                    search={{ edit: s.id } as any}
                    className="mt-2 inline-block text-[11px] font-semibold text-emerald-700 no-underline"
                  >
                    Re-edit & resubmit →
                  </Link>
                ) : null}
              </div>
            );
            })}
            {!col.items.length ? <p className="py-6 text-center text-xs text-slate-400">No items</p> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Cover thumbnail for a portfolio row. Neutral tile when the story has no image. */
export function PortfolioThumb({ title, src }: { title: string; src?: string }) {
  if (src) {
    return (
      <img
        src={src}
        alt=""
        loading="lazy"
        className="h-20 w-24 shrink-0 rounded-xl bg-slate-100 object-cover ring-1 ring-slate-200/80"
      />
    );
  }
  return (
    <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-slate-100 to-slate-50 font-serif text-xl text-slate-400 ring-1 ring-slate-200/80">
      {(title || "•").slice(0, 1).toUpperCase()}
    </div>
  );
}
