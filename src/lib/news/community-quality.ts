/**
 * Spam and duplicate signals for community updates. Pure: no database, no framework.
 * These are signals for staff, not decisions. Nothing is published or rejected on a signal alone:
 * every ordinary submission stays in review.
 */

export type QualityFlag = "repeated_links" | "repeated_characters" | "shouting" | "posting_burst" | "solicitation";

export const FLAG_LABELS: Record<QualityFlag, string> = {
  repeated_links: "several links",
  repeated_characters: "repeated characters",
  shouting: "mostly capitals",
  posting_burst: "many updates in the last hour",
  solicitation: "possible solicitation",
};

const URL_RE = /https?:\/\/\S+/gi;
const SOLICIT_RE = /\b(click here|dm me|send (me )?money|guaranteed (returns|profit)|act now|win big)\b/i;

/** Lower case, no links, no punctuation, single spaces. */
export function normalise(s: string): string {
  return s
    .toLowerCase()
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Overlapping word triples. Short texts keep their whole text as one shingle. */
export function shingles(s: string, n = 3): Set<string> {
  const words = normalise(s).split(" ").filter(Boolean);
  const out = new Set<string>();
  if (words.length < n) {
    if (words.length) out.add(words.join(" "));
    return out;
  }
  for (let i = 0; i + n <= words.length; i++) out.add(words.slice(i, i + n).join(" "));
  return out;
}

/** Jaccard similarity of word triples, from 0 (nothing shared) to 1 (identical wording). */
export function similarity(a: string, b: string): number {
  const A = shingles(a);
  const B = shingles(b);
  if (!A.size || !B.size) return 0;
  let shared = 0;
  for (const x of A) if (B.has(x)) shared++;
  return shared / (A.size + B.size - shared);
}

/** The closest earlier update at or above the threshold, or null. */
export function findDuplicate(body: string, others: { id: string; body: string }[], threshold = 0.6): string | null {
  let best: { id: string; score: number } | null = null;
  for (const o of others) {
    const score = similarity(body, o.body);
    if (score >= threshold && (!best || score > best.score)) best = { id: o.id, score };
  }
  return best ? best.id : null;
}

/** Signals a reviewer should look at before approving. */
export function spamFlags(input: { body: string; postsLastHour: number }): QualityFlag[] {
  const flags: QualityFlag[] = [];
  if ((input.body.match(URL_RE) || []).length >= 3) flags.push("repeated_links");
  if (/(.)\1{7,}/.test(input.body)) flags.push("repeated_characters");
  const letters = input.body.replace(/[^A-Za-z]/g, "");
  if (letters.length >= 30 && letters.replace(/[^A-Z]/g, "").length / letters.length > 0.7) flags.push("shouting");
  if (input.postsLastHour >= 5) flags.push("posting_burst");
  if (SOLICIT_RE.test(input.body)) flags.push("solicitation");
  return flags;
}
