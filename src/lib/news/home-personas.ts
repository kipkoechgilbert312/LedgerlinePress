/**
 * Homepage personas for admin preview (strategy sections 7 and 12). A persona is a
 * fixed, made-up visitor used to check the page. Previews run in memory and never
 * change a real reader's preferences or the shared homepage.
 */
import { EMPTY_RANK_PREFS, pickForBlock, rankItems, type RankItem, type RankPrefs } from "./home-rank.ts";

export const PERSONA_IDS = [
  "first-time-anonymous",
  "returning-anonymous",
  "reader-no-follows",
  "reader-many-follows",
  "author",
  "employer",
  "organiser",
  "new-inactive",
] as const;

export type PersonaId = (typeof PERSONA_IDS)[number];

export type Persona = {
  id: PersonaId;
  label: string;
  description: string;
  signedIn: boolean;
  /** Career interests (catalogue values) used to order jobs for this visitor. */
  careerInterests?: string[];
  /** Words from followed topics and interests, used to order events. */
  interestWords?: string[];
  /** Authors see their private contributions module. Only the owner ever sees it. */
  showsContributions: boolean;
  prefs: RankPrefs;
};

export const PERSONAS: readonly Persona[] = [
  {
    id: "first-time-anonymous",
    label: "First-time visitor",
    description: "No account, no history. Editorial picks, broad discovery and every service reachable.",
    signedIn: false,
    showsContributions: false,
    prefs: { ...EMPTY_RANK_PREFS },
  },
  {
    id: "returning-anonymous",
    label: "Returning visitor (not signed in)",
    description: "Has been here before but is not signed in. Personalisation is limited to the public page.",
    signedIn: false,
    showsContributions: false,
    prefs: { ...EMPTY_RANK_PREFS, activity: ["news"] },
  },
  {
    id: "reader-no-follows",
    label: "Signed-in reader, no follows",
    description: "Signed in but has chosen nothing yet. Must still see a full, useful page.",
    signedIn: true,
    showsContributions: false,
    prefs: { ...EMPTY_RANK_PREFS },
  },
  {
    id: "reader-many-follows",
    label: "Reader who follows many topics",
    description: "Many follows. Must get a varied feed, not one topic repeated.",
    signedIn: true,
    showsContributions: false,
    prefs: { ...EMPTY_RANK_PREFS, topics: ["business", "sport", "politics", "entertainment", "technology"], activity: ["business"] },
    careerInterests: ["ict", "finance-accounting"],
    interestWords: ["technology", "business"],
  },
  {
    id: "author",
    label: "Author",
    description: "Reader signals plus a private contributions summary.",
    signedIn: true,
    showsContributions: true,
    prefs: { ...EMPTY_RANK_PREFS, topics: ["news"] },
  },
  {
    id: "employer",
    label: "Employer",
    description: "Public services stay visible; career and business content may rise.",
    signedIn: true,
    showsContributions: false,
    prefs: { ...EMPTY_RANK_PREFS, topics: ["business", "careers"] },
  },
  {
    id: "organiser",
    label: "Event organiser",
    description: "Local and event content may rise; journalism stays available.",
    signedIn: true,
    showsContributions: false,
    prefs: { ...EMPTY_RANK_PREFS, topics: ["local"], locations: ["nairobi"] },
    interestWords: ["local"],
  },
  {
    id: "new-inactive",
    label: "New or inactive user",
    description: "Sparse data. No empty personal sections may appear.",
    signedIn: true,
    showsContributions: false,
    prefs: { ...EMPTY_RANK_PREFS },
  },
];

export function personaById(id: string): Persona | undefined {
  return PERSONAS.find((p) => p.id === id);
}

export type PersonaPreview = {
  /** Story ids for the left-rail trending block, in order. */
  trending: string[];
  /** Story ids for the must-reads block, in order. */
  mustReads: string[];
  /** Story ids for the "In Case You Missed It" block, in order. */
  missed: string[];
  /** True when every block has at least one story. */
  complete: boolean;
};

/**
 * Previews what a persona would see from the given stories. The same rules as the
 * live page apply: breaking first, page-wide de-duplication, diversity caps, and
 * relaxed caps rather than an empty block.
 */
export function previewForPersona(persona: Persona, items: readonly RankItem[], now = Date.now()): PersonaPreview {
  const ranked = rankItems(items, persona.prefs, now);
  const used = new Set<string>();
  const trending = pickForBlock(ranked, { count: 6, used: new Set<string>() }).map((i) => i.id);
  const mustReads = pickForBlock(ranked, { count: 6, used }).map((i) => i.id);
  const missed = pickForBlock(ranked, { count: 12, used }).map((i) => i.id);
  const complete = trending.length > 0 && mustReads.length > 0 && missed.length > 0;
  return { trending, mustReads, missed, complete };
}
