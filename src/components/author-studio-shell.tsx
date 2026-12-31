/**
 * Full-page author workspace — sidebar only (no public site nav / bottom bar).
 */
import { Link } from "@tanstack/react-router";
import { useFranchisePolicy } from "@/components/franchise-policy";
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
  | "franchise"
  | "feed";

const SIDEBAR: { id: StudioTab; label: string; icon: string }[] = [
  { id: "overview", label: "Dashboard", icon: "▦" },
  { id: "portfolio", label: "My articles", icon: "☰" },
  { id: "feed", label: "Editorial feed", icon: "◎" },
  { id: "compose", label: "Submit news", icon: "✎" },
  { id: "analytics", label: "Analytics", icon: "▤" },
  { id: "franchise", label: "Franchise performance", icon: "◆" },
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
  const fp = useFranchisePolicy();
  const franchiseVisible = fp.loaded && (fp.showRates || fp.canCreate);
  return (
    <StudioShell
      nav={SIDEBAR.filter((item) => item.id !== "franchise" || franchiseVisible)}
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
  counts,
}: {
  value: "published" | "review" | "draft" | "rejected";
  onChange: (v: "published" | "review" | "draft" | "rejected") => void;
  counts?: Partial<Record<"published" | "review" | "draft" | "rejected", number>>;
}) {
  const items = [
    { id: "published" as const, label: "Published" },
    { id: "review" as const, label: "Under Review" },
    { id: "draft" as const, label: "Drafts" },
    { id: "rejected" as const, label: "Rejected" },
  ];
  return (
    <div className="flex flex-wrap gap-1 rounded-xl border border-slate-200 bg-slate-50/80 p-1 text-sm font-semibold">
      {items.map((it) => {
        const n = counts?.[it.id];
        const active = value === it.id;
        return (
          <button
            key={it.id}
            type="button"
            className={
              "rounded-lg px-3 py-2 transition " +
              (active
                ? "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                : "text-slate-500 hover:text-slate-800")
            }
            onClick={() => onChange(it.id)}
          >
            {it.label}
            {typeof n === "number" ? (
              <span
                className={
                  "ml-1.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 text-[11px] " +
                  (active ? "bg-slate-900 text-white" : "bg-slate-200 text-slate-700")
                }
              >
                {n}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

function statusBadge(status?: string) {
  const st = String(status || "").toLowerCase();
  if (st === "published" || st === "approved" || st === "live")
    return "bg-emerald-50 text-emerald-800 ring-emerald-200";
  if (st === "pending" || st === "review" || st === "submitted" || st === "under_review")
    return "bg-amber-50 text-amber-900 ring-amber-200";
  if (st === "revision") return "bg-sky-50 text-sky-900 ring-sky-200";
  if (st === "rejected" || st === "declined" || st === "soft_rejected")
    return "bg-rose-50 text-rose-900 ring-rose-200";
  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function statusLabel(status?: string) {
  const st = String(status || "").toLowerCase();
  if (st === "approved" || st === "published" || st === "live") return "Published";
  if (st === "pending" || st === "review" || st === "submitted" || st === "under_review") return "Under review";
  if (st === "revision") return "Revision requested";
  if (st === "rejected" || st === "declined") return "Rejected";
  if (st === "soft_rejected") return "Needs changes";
  if (st === "draft" || st === "local" || !st) return "Draft";
  return status || "Draft";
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
  locked,
  earnedLabel,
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
  locked?: boolean;
  earnedLabel?: string;
}) {
  return (
    <article className="flex gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-sm transition hover:border-slate-200">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start gap-2">
          <h3 className="text-sm font-bold leading-snug text-slate-900 line-clamp-2">{title}</h3>
          <span
            className={
              "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 " +
              statusBadge(status)
            }
          >
            {statusLabel(status)}
          </span>
          {locked ? (
            <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-600 ring-1 ring-slate-200">
              Locked
            </span>
          ) : null}
        </div>
        <p className="mt-1 text-[11px] text-slate-400">{date || ""}</p>
        {rejectionNote ? (
          <p className="mt-1.5 rounded-md bg-amber-50 px-2 py-1 text-[11px] text-amber-950">
            <span className="font-semibold">
              {String(status || "").toLowerCase() === "revision" ? "Editor note: " : "Rejection reason: "}
            </span>
            {rejectionNote}
          </p>
        ) : null}
        <p className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
          <span>👁 {Number(views ?? 0).toLocaleString()}</span>
          <span>💬 {Number(comments ?? 0).toLocaleString()}</span>
          <span>♥ {Number(likes ?? 0).toLocaleString()}</span>
          {earnedLabel ? <span className="font-semibold text-emerald-700">◈ {earnedLabel}</span> : null}
          {canReedit && storyId && !locked ? (
            <Link
              to="/author/compose"
              search={{ edit: storyId } as any}
              className="font-semibold text-emerald-700 no-underline"
            >
              {String(status || "").toLowerCase() === "revision" ||
              String(status || "").toLowerCase() === "soft_rejected"
                ? "Revise & resubmit →"
                : "Edit →"}
            </Link>
          ) : null}
          {locked ? <span className="text-slate-400">Not editable</span> : null}
        </p>
      </div>
      {thumb ? (
        <img src={thumb} alt="" className="h-16 w-24 rounded-lg object-cover" loading="lazy" />
      ) : (
        <div className="h-16 w-24 rounded-lg bg-gradient-to-br from-slate-100 to-slate-50" />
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
  const fp = useFranchisePolicy();
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="bg-gradient-to-br from-slate-50 to-sky-50 px-5 py-6">
        <h2 className="text-xl font-bold text-slate-900">Efficient editorial tool</h2>
        <p className="mt-1 text-sm text-slate-600">
          Produce an article anywhere — title, body, media, then submit for desk review.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link
            to="/author/compose"
            className="inline-flex rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white no-underline"
          >
            Open compose
          </Link>
          {fp.loaded && fp.canCreate ? (
            <Link
              to="/author/compose"
              search={{ format: "franchise" }}
              className="inline-flex rounded-full bg-rose-700 px-5 py-2.5 text-sm font-semibold text-white no-underline"
            >
              ◆ Franchise story
            </Link>
          ) : null}
          <Link
            to="/author/compose"
            search={{ format: "recipe" }}
            className="inline-flex rounded-full bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white no-underline"
          >
            🍳 Add recipe
          </Link>
        </div>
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
