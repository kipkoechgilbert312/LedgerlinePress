/**
 * Themed homepage bands: one definition shared by the homepage and the admin
 * diagnostics (so both use the same categories and thresholds). A band appears only
 * when it has at least `minItems` stories (the rule the homepage already used).
 * Pure: no React, no network.
 */

export type ThemedBand = {
  key: string;
  label: string;
  /** Categories that feed the band. `null` means every story on the page. */
  categories: readonly string[] | null;
  minItems: number;
  /** How many stories the band shows when it appears. */
  take: number;
};

export const THEMED_BANDS = {
  live: { key: "live", label: "Live now", categories: null, minItems: 4, take: 10 },
  numbers: { key: "numbers", label: "By the numbers", categories: null, minItems: 4, take: 4 },
  local: { key: "local", label: "Local board", categories: ["city", "local", "counties"], minItems: 3, take: 8 },
  entertainment: { key: "entertainment", label: "Entertainment reel", categories: ["entertainment", "culture"], minItems: 3, take: 10 },
  business: { key: "business", label: "Business stack", categories: ["business", "markets"], minItems: 2, take: 6 },
  politics: { key: "politics", label: "Elections and politics", categories: ["politics", "elections", "world"], minItems: 2, take: 4 },
  digest: { key: "digest", label: "The desk", categories: null, minItems: 4, take: 6 },
  opinion: { key: "opinion", label: "Opinion", categories: ["opinion"], minItems: 2, take: 5 },
  hope: { key: "hope", label: "Hope Stories", categories: ["hope"], minItems: 2, take: 6 },
} as const satisfies Record<string, ThemedBand>;

export type ThemedKey = keyof typeof THEMED_BANDS;

/** Stories that feed a band, in the order given. Categories are compared case-insensitively. */
export function bandStories<T extends { category?: string | null }>(stories: readonly T[], band: ThemedBand): T[] {
  if (!band.categories) return [...stories];
  const set = new Set(band.categories.map((c) => c.toLowerCase()));
  return stories.filter((s) => set.has(String(s.category || "").toLowerCase()));
}

/** Whether the band appears for this set of stories. */
export function bandAppears<T extends { category?: string | null }>(stories: readonly T[], band: ThemedBand): boolean {
  return bandStories(stories, band).length >= band.minItems;
}
