/**
 * Shared building blocks for role-specific dashboards.
 * Each role (author, reporter, hope, staff) gets its own page —
 * this kit only shares UI patterns, not the same screen.
 */
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { DashCard, DashStat } from "@/components/dashboard-shell";
import { btnClass } from "@/components/ui";

export function moneyFmt(cents: number, currency = "KES") {
  const n = Number(cents) || 0;
  return `${(n / 100).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

/** Activity / monitoring strip every role dashboard can use */
export function RoleActivityGrid({
  items,
}: {
  items: { label: string; value: string | number; hint?: string }[];
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {(items ?? []).map((it) => (
        <DashStat key={it.label} label={it.label} value={it.value} hint={it.hint} />
      ))}
    </div>
  );
}

/** Earnings section — only meaningful content when LedgerlinePress admin has enabled payouts for this role */
export function RoleEarningsPanel({
  enabled,
  currency = "KES",
  balanceCents = 0,
  ledger = [] as { id?: string; kind?: string; amount?: number; createdOn?: string; title?: string }[],
  emptyHint = "Earnings for this role are controlled by LedgerlinePress admin. When enabled, credits appear here.",
  children,
}: {
  enabled: boolean;
  currency?: string;
  balanceCents?: number;
  ledger?: { id?: string; kind?: string; amount?: number; createdOn?: string; title?: string }[];
  emptyHint?: string;
  children?: ReactNode;
}) {
  if (!enabled) {
    return (
      <DashCard
        title="Earnings"
        description="LedgerlinePress has not enabled earnings for your role yet. You can still publish and track activity."
      >
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          {emptyHint}
        </p>
      </DashCard>
    );
  }

  return (
    <DashCard title="Earnings" description="Credits under rates set by LedgerlinePress. Changing rates does not rewrite past lines.">
      <p className="text-2xl font-semibold text-ink">{moneyFmt(balanceCents, currency)}</p>
      <p className="text-xs text-mute">Available balance</p>
      {children}
      {(ledger?.length ?? 0) > 0 ? (
        <ul className="mt-4 divide-y divide-line text-sm">
          {(ledger ?? []).slice(0, 20).map((row, i) => (
            <li key={row.id || i} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                <span className="font-medium">{row.kind || "credit"}</span>
                {row.title ? <span className="text-mute"> · {row.title}</span> : null}
                {row.createdOn ? <span className="block text-[11px] text-mute">{row.createdOn}</span> : null}
              </span>
              <span className="font-semibold">{moneyFmt(Number(row.amount) || 0, currency)}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-mute">No credits yet — keep contributing.</p>
      )}
    </DashCard>
  );
}

/** Enhancement / growth checklist unique per role */
export function RoleEnhancements({
  title = "Grow your work",
  items,
}: {
  title?: string;
  items: { label: string; done?: boolean; href?: string; hint?: string }[];
}) {
  return (
    <DashCard title={title} description="Track what improves reach, quality, and payouts when admin enables them.">
      <ul className="space-y-2">
        {(items ?? []).map((it) => (
          <li
            key={it.label}
            className="flex flex-wrap items-start justify-between gap-2 rounded-xl border border-line bg-paper/80 px-3 py-2.5 text-sm"
          >
            <span>
              <span className={it.done ? "text-green-700" : "text-ink"}>
                {it.done ? "✓ " : "○ "}
                {it.label}
              </span>
              {it.hint ? <span className="mt-0.5 block text-[11px] text-mute">{it.hint}</span> : null}
            </span>
            {it.href ? (
              <Link to={it.href} className="text-xs font-semibold text-claret hover:underline">
                Open →
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    </DashCard>
  );
}

export function RoleQuickActions({
  actions,
}: {
  actions: { label: string; href: string; primary?: boolean }[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {(actions ?? []).map((a) => (
        <Link
          key={a.href + a.label}
          to={a.href}
          className={
            btnClass +
            " text-sm " +
            (a.primary ? "bg-claret text-white" : "")
          }
        >
          {a.label}
        </Link>
      ))}
    </div>
  );
}
