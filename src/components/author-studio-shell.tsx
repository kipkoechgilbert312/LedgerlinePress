/**
 * Full-page author workspace — sidebar only (no public site nav / bottom bar).
 */
import { Link } from "@tanstack/react-router";
import { StudioShell } from "@/components/studio-shell";
import { DashStat } from "@/components/dashboard-shell";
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
}: {
  active: StudioTab;
  onTab: (t: StudioTab) => void;
  children: ReactNode;
  welcomeName?: string;
  verified?: boolean;
  roleLabel?: string;
}) {
  return (
    <StudioShell
      nav={SIDEBAR}
      subtitle="Author Studio"
      shortName="AU"
      fallbackName="Author"
      verifiedLabel="Verified journalist"
      statusLabel="Verification pending"
      actionLabel="+ Submit news"
      onAction={() => onTab("compose")}
      active={active}
      onTab={onTab}
      welcomeName={welcomeName}
      verified={verified}
    >
      {children}
    </StudioShell>
  );
}

export function StudioStat({
  label,
  value,
}: {
  label: string;
  value: string | number;
  icon?: string;
  tone?: "default" | "green" | "blue" | "amber" | "rose";
}) {
  return <DashStat label={label} value={value} />;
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
    <article className="flex gap-3 border-b border-slate-100 py-3">
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold leading-snug text-slate-900 line-clamp-2">{title}</h3>
        <p className="mt-1 text-[11px] text-slate-400">
          {date || ""}
          {status ? ` · ${status}` : ""}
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
      {thumb ? (
        <img src={thumb} alt="" className="h-14 w-20 rounded-lg object-cover" loading="lazy" />
      ) : (
        <div className="h-14 w-20 rounded-lg bg-slate-100" />
      )}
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
