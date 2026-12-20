/**
 * Transparent earnings copy — never implies guaranteed or automatic income.
 */
export function EarningsEligibilityNotice({
  className = "",
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  if (compact) {
    return (
      <p className={"text-xs text-slate-500 " + className}>
        Earnings depend on eligible activity, programme rules, and available revenue — not on
        visiting the site alone. Rates and eligibility are set by LedgerlinePress.
      </p>
    );
  }
  return (
    <div
      className={
        "rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 " + className
      }
    >
      <p className="font-semibold text-slate-900">How earnings work</p>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-600">
        <li>Only qualifying activities under active programmes can create rewards.</li>
        <li>Balances may be pending until review, fraud checks, and revenue availability.</li>
        <li>Minimum payout thresholds and schedules are administrator-configured.</li>
        <li>LedgerlinePress does not pay simply for opening pages or creating empty accounts.</li>
      </ul>
    </div>
  );
}
