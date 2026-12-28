/**
 * Per-section diagnostics for the admin preview (decision 2). Pure: it turns the
 * counts from the server's real selection into one row per section. The server
 * computes the counts; the browser only filters and displays them.
 */

export type SectionStatus = "active" | "hidden" | "disabled" | "unavailable" | "failed";
export type ContentSource = "personalized" | "editorial" | "popular" | "latest" | "general";
export type RankingMode = "personalized" | "editorial priority" | "freshness" | "popularity";
export type FallbackReason = "none" | "no matches" | "insufficient content" | "source failure";

export type SectionDiagnostic = {
  key: string;
  name: string;
  status: SectionStatus;
  eligible: number;
  displayed: number;
  source: ContentSource;
  rankingMode: RankingMode;
  fallbackUsed: boolean;
  fallbackReason: FallbackReason;
  /** Stories this section shares with another section (before de-duplication). */
  repeated: number;
  zeroResult: boolean;
  lastRefreshed: string;
};

export type DiagnosticInput = {
  key: string;
  name: string;
  /** Eligible = matched the section's rules before the page-wide de-duplication. */
  eligible: number;
  /** Displayed = actually rendered for this visitor. */
  displayed: number;
  personalizedRequested: boolean;
  matched: number;
  rankingMode: RankingMode;
  hidden?: boolean;
  disabled?: boolean;
  failed?: boolean;
  /** The section has stories, but fewer than its minimum, so it does not appear. */
  belowMinimum?: boolean;
  minItems?: number;
  protectedSection?: boolean;
  repeated?: number;
  refreshedAt: string;
};

export function diagnoseSection(i: DiagnosticInput): SectionDiagnostic {
  const min = i.minItems ?? 2;
  let status: SectionStatus = "active";
  if (i.failed) status = "failed";
  else if (i.disabled) status = "disabled";
  else if (i.hidden) status = "hidden";
  else if (i.eligible === 0 || i.belowMinimum) status = "unavailable";

  let reason: FallbackReason = "none";
  if (status === "failed") reason = "source failure";
  else if (i.eligible === 0) reason = "no matches";
  else if (i.belowMinimum || (i.displayed < min && !i.protectedSection && i.displayed === 0)) reason = "insufficient content";
  else if (i.personalizedRequested && i.matched === 0 && i.displayed > 0) reason = "no matches";

  const fallbackUsed = reason === "no matches" && status === "active" && i.displayed > 0 ? true : reason === "source failure" || reason === "insufficient content";

  const personalized = i.personalizedRequested && i.matched > 0;
  const source: ContentSource = status === "failed" || i.displayed === 0
    ? "general"
    : personalized
      ? "personalized"
      : i.rankingMode === "editorial priority" ? "editorial" : i.rankingMode === "popularity" ? "popular" : i.rankingMode === "freshness" ? "latest" : "general";

  return {
    key: i.key,
    name: i.name,
    status,
    eligible: i.eligible,
    displayed: i.displayed,
    source,
    rankingMode: i.rankingMode,
    fallbackUsed,
    fallbackReason: reason,
    repeated: i.repeated ?? 0,
    zeroResult: i.displayed === 0,
    lastRefreshed: i.refreshedAt,
  };
}

/** Highlights for the admin: zero results, repeated content, and failed sections. */
export function highlights(rows: readonly SectionDiagnostic[]): { zeroResult: string[]; repeated: string[]; failed: string[] } {
  return {
    zeroResult: rows.filter((r) => r.zeroResult && r.status === "active").map((r) => r.name),
    repeated: rows.filter((r) => r.repeated > 0).map((r) => r.name),
    failed: rows.filter((r) => r.status === "failed").map((r) => r.name),
  };
}

/** Rows that match a visitor-type-independent status filter ("all" keeps everything). */
export function filterRows(rows: readonly SectionDiagnostic[], status: SectionStatus | "all"): SectionDiagnostic[] {
  return status === "all" ? [...rows] : rows.filter((r) => r.status === status);
}
