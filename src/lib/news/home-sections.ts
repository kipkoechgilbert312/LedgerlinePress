/**
 * Homepage section registry (strategy sections 4, 12 and 15).
 *
 * `hideable` is the editorial lock: breaking news, the lead story and sponsored
 * placements are never hideable, so a reader cannot remove them.
 */

export type HomeSectionDef = {
  key: string;
  label: string;
  hideable: boolean;
};

export const HOME_SECTIONS: readonly HomeSectionDef[] = [
  { key: "breaking", label: "Breaking news and lead story", hideable: false },
  { key: "sponsored", label: "Sponsored and featured placements", hideable: false },
  { key: "franchises", label: "Explore our franchises", hideable: true },
  { key: "platform-modules", label: "Careers, Jobs, BizConnect and Tech", hideable: true },
  { key: "themed-bands", label: "Themed bands (live, numbers, local, entertainment, business, politics, opinion, hope)", hideable: true },
  { key: "contributions", label: "Your contributions (only you can see this)", hideable: true },
  { key: "career-next-step", label: "Your Career – Next Step", hideable: true },
  { key: "live-jobs", label: "Live jobs", hideable: true },
  { key: "live-events", label: "Live events", hideable: true },
  { key: "recipes", label: "Recipes", hideable: true },
  { key: "for-you", label: "For You across LedgerlinePress", hideable: true },
  { key: "editorial-sections", label: "Editorial sections", hideable: true },
  { key: "icymi", label: "In Case You Missed It", hideable: true },
];

export const HIDEABLE_SECTION_KEYS: readonly string[] = HOME_SECTIONS.filter((s) => s.hideable).map((s) => s.key);

/**
 * Lower-page blocks the reader can move up or down (strategy section 6: "move up/down").
 * The editorial lead and the sticky top layers are not reorderable.
 */
/** Labels for the lower-page blocks the reader can reorder. */
export const ORDERABLE_LABELS: Readonly<Record<string, string>> = {
  "platform-modules": "Careers, Jobs, BizConnect and Tech",
  "live-jobs": "Live jobs",
  "live-events": "Live events",
  "themed-bands": "Themed bands",
  recipes: "Recipes",
  "for-you": "For You across LedgerlinePress",
  "editorial-sections": "Editorial sections",
  icymi: "In Case You Missed It",
};

export const ORDERABLE_SECTION_KEYS: readonly string[] = [
  "platform-modules",
  "live-jobs",
  "live-events",
  "themed-bands",
  "recipes",
  "for-you",
  "editorial-sections",
  "icymi",
];
