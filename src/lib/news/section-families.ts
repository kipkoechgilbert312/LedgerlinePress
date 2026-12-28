/**
 * Section families (strategy section 5.4). The admin catalogue has 170 section
 * types; each belongs to one family, and each family has one rule set. A section
 * never gets a bespoke algorithm.
 *
 * Two rules matter on the page:
 *  - dedupeSections: a story already shown above (lead, mosaic, must-reads) or in
 *    an earlier section is not shown again. A section left with fewer than
 *    MIN_SECTION_ITEMS stories is hidden rather than shown half empty.
 *  - orderSections: only families marked personalise may move. Editorial sections
 *    keep their admin-set positions, so editors stay in charge.
 */

export const FAMILIES = [
  "editorial",
  "popularity",
  "freshness",
  "personal",
  "public-interest",
  "people",
  "business-career",
  "entertainment",
  "discovery",
  "general",
] as const;

export type Family = (typeof FAMILIES)[number];

export type FamilyRule = {
  /** May this family move up or down for a reader's interests? */
  personalise: boolean;
  /** Its position is fixed by the editor and never changed. */
  lockPosition: boolean;
  description: string;
};

export const FAMILY_RULES: Readonly<Record<Family, FamilyRule>> = {
  editorial: { personalise: false, lockPosition: true, description: "Editor-controlled. Relevance never overrules editorial priority." },
  popularity: { personalise: true, lockPosition: false, description: "Scoped to a category or time window and labelled as such." },
  freshness: { personalise: false, lockPosition: false, description: "Freshness first; topic relevance only breaks ties." },
  personal: { personalise: true, lockPosition: false, description: "Follows, explicit interests, reading history and unread status." },
  "public-interest": { personalise: false, lockPosition: false, description: "Editorial priority and topic relevance; major developments are never hidden." },
  people: { personalise: true, lockPosition: false, description: "Followed Hope themes and reading preferences, with discovery diversity." },
  "business-career": { personalise: true, lockPosition: false, description: "Business interests, career preferences and location where available." },
  entertainment: { personalise: true, lockPosition: false, description: "Followed entertainment categories; broad popular picks kept." },
  discovery: { personalise: true, lockPosition: false, description: "Personal recommendations mixed with a controlled share of new topics." },
  general: { personalise: false, lockPosition: false, description: "Unclassified sections keep their admin order." },
};

/** Ordered: the first matching family wins. Editorial and breaking come first. */
const KEYWORDS: readonly [Family, RegExp][] = [
  ["editorial", /editor|top stor|big stor|lead story|story of the day|spotlight|exclusive|essential reading|breaking/],
  ["popularity", /most |trending|popular|most shared|viral|discussed|reader fav|buzz/],
  ["freshness", /just in|latest|just published|developments|live now|live updates/],
  ["personal", /recommend|worth your time|you may have missed|for you/],
  ["public-interest", /need to know|in case you|developing|investigat|explainer|special report|behind the headlines|bigger picture/],
  ["people", /human|good news|inspir|hope|positive|difference|lifechanging|life-changing/],
  ["business-career", /business|opportunit|jobs?\b|career|entrepren|market|money|tender/],
  ["entertainment", /entertain|celebrity|culture|music|film|series/],
  ["discovery", /hidden|everyone is talking|discover|explore|talking about/],
];

export const MIN_SECTION_ITEMS = 2;

/** Admin rules for one section (strategy section 12). Every field is optional. */
export type SectionRule = {
  family?: Family | "";
  locked?: boolean;
  hideable?: boolean;
  personalise?: boolean | null;
  minItems?: number;
  maxItems?: number;
  protected?: boolean;
  position?: number | null;
};

export function familyOfWithRule(sec: SectionLike, rule?: SectionRule): Family {
  return rule?.family && (FAMILIES as readonly string[]).includes(rule.family) ? (rule.family as Family) : familyOf(sec);
}

export type SectionLike = { slug?: string; title?: string; stories?: { id: string; category?: string }[] };

export function familyOf(sec: SectionLike): Family {
  const text = `${sec.slug || ""} ${sec.title || ""}`.toLowerCase().replace(/[-_]+/g, " ");
  for (const [family, re] of KEYWORDS) if (re.test(text)) return family;
  return "general";
}

/**
 * Removes stories already on the page and any story repeated across sections.
 * Sections left with fewer than MIN_SECTION_ITEMS stories are dropped. Input is
 * not mutated.
 */
export function dedupeSections<T extends SectionLike>(
  sections: readonly T[],
  exclude: ReadonlySet<string>,
  rules: Readonly<Record<string, SectionRule>> = {},
): T[] {
  const seen = new Set<string>(exclude);
  const out: T[] = [];
  for (const sec of sections) {
    const rule = rules[sec.slug || ""] || {};
    const min = Math.max(1, Math.min(12, rule.minItems ?? MIN_SECTION_ITEMS));
    const kept: { id: string; category?: string }[] = [];
    for (const st of sec.stories || []) {
      if (!st?.id || seen.has(st.id)) continue;
      seen.add(st.id);
      kept.push(st);
    }
    const capped = rule.maxItems && rule.maxItems > 0 ? kept.slice(0, rule.maxItems) : kept;
    // A protected section (for example public notices) is shown even when short.
    if (capped.length >= min || (rule.protected && capped.length > 0)) out.push({ ...sec, stories: capped } as T);
  }
  return out;
}

/**
 * Reorders only the sections whose family may personalise, by how many stories
 * match the reader's followed topics. Locked positions keep their section. Ties keep
 * the admin order.
 */
export function orderSections<T extends SectionLike>(
  sections: readonly T[],
  topics: readonly string[],
  rules: Readonly<Record<string, SectionRule>> = {},
): T[] {
  if (!topics.length) return [...sections];
  const score = (sec: T) => (sec.stories || []).filter((s) => !!s.category && topics.includes(s.category)).length;
  const movable: number[] = [];
  sections.forEach((sec, i) => {
    const rule = rules[sec.slug || ""] || {};
    const fam = FAMILY_RULES[familyOfWithRule(sec, rule)];
    const personalise = rule.personalise ?? fam.personalise;
    const locked = rule.locked ?? fam.lockPosition;
    if (personalise && !locked && !rule.protected) movable.push(i);
  });
  const sortedMovable = movable
    .map((i) => ({ i, s: score(sections[i]) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => sections[x.i]);
  const out = [...sections];
  movable.forEach((slot, k) => {
    out[slot] = sortedMovable[k];
  });
  return out;
}

/** Applies an admin "position" rule: sections with a position move to that slot when it is free. */
export function applyPositions<T extends SectionLike>(sections: readonly T[], rules: Readonly<Record<string, SectionRule>>): T[] {
  const pinned = sections.filter((s) => typeof rules[s.slug || ""]?.position === "number");
  if (!pinned.length) return [...sections];
  const rest = sections.filter((s) => !pinned.includes(s));
  const out: (T | undefined)[] = new Array(sections.length).fill(undefined);
  for (const p of [...pinned].sort((a, b) => (rules[a.slug || ""].position ?? 0) - (rules[b.slug || ""].position ?? 0))) {
    const want = Math.max(0, Math.min(sections.length - 1, rules[p.slug || ""].position as number));
    let slot = want;
    while (slot < out.length && out[slot] !== undefined) slot++;
    if (slot < out.length) out[slot] = p;
  }
  let r = 0;
  for (let i = 0; i < out.length; i++) if (out[i] === undefined && r < rest.length) out[i] = rest[r++];
  return out.filter((x): x is T => x !== undefined);
}
