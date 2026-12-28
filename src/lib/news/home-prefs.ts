/**
 * Homepage personalisation preferences (strategy sections 6, 8, 11 and 12).
 *
 * Stored in the existing `follows` table, so no schema change is needed:
 *   category     -> followed topics                    (also written by follow buttons)
 *   franchise    -> followed franchises
 *   service_pin  -> pinned services (key = nav href)
 *   home_hide    -> homepage sections the reader hid
 *   home_pref    -> feed balance ("feed_balance:<value>")
 *   home_location-> counties chosen for local news
 *   interest     -> interests ("<group>:<value>", see interests.ts)
 *   topic_mute   -> topics the reader muted
 *   home_order   -> lower-page section order ("<NN>:<section key>")
 *   rec_hide     -> stories marked "Not interested"       (feedback)
 *   rec_more     -> topics marked "More like this"        (feedback)
 *   rec_less     -> topics marked "Less like this"        (feedback)
 *
 * Pure: converts between rows and preferences and validates input. Only the
 * authenticated owner ever reads or writes these rows.
 */

import { FEED_BALANCES, type FeedBalance } from "./home-rank.ts";
import { HIDEABLE_SECTION_KEYS, ORDERABLE_SECTION_KEYS } from "./home-sections.ts";
import { MAX_LOCATIONS, isLocationSlug } from "./locations.ts";
import { MAX_INTERESTS, isInterestKey } from "./interests.ts";
import { isEmployment, isExperience } from "./job-signals.ts";

export type HomePrefs = {
  topics: string[];
  franchises: string[];
  pins: string[];
  /** Hidden homepage sections (keys from home-sections). */
  hidden: string[];
  feedBalance: FeedBalance;
  /** Stories marked "Not interested". Feedback: never replaced by the preferences form. */
  hiddenStories: string[];
  /** Counties chosen for local news (up to MAX_LOCATIONS). */
  locations: string[];
  /** Interests chosen from the catalogue ("group:value"). */
  interests: string[];
  /** Topics the reader muted: never shown in personal blocks. */
  mutedTopics: string[];
  /** Lower-page section order (keys from ORDERABLE_SECTION_KEYS). Empty = default order. */
  sectionOrder: string[];
  /** Job preferences: "employment:<type>" and "experience:<level>" (see job-signals.ts). */
  jobPrefs: string[];
  /** Feedback: topics to show more of. */
  moreLike: string[];
  /** Feedback: topics to show less of. */
  lessLike: string[];
};

export const EMPTY_HOME_PREFS: HomePrefs = {
  topics: [],
  franchises: [],
  pins: [],
  hidden: [],
  feedBalance: "balanced",
  hiddenStories: [],
  locations: [],
  interests: [],
  mutedTopics: [],
  sectionOrder: [],
  jobPrefs: [],
  moreLike: [],
  lessLike: [],
};

/** Rows the preferences form replaces on save. */
export const PREF_FOLLOW_TYPES = [
  "category",
  "franchise",
  "service_pin",
  "home_hide",
  "home_pref",
  "home_location",
  "interest",
  "topic_mute",
  "home_order",
  "job_pref",
] as const;
/** Feedback rows: changed by the controls on the page, not by the form. */
export const FEEDBACK_FOLLOW_TYPES = ["rec_hide", "rec_more", "rec_less"] as const;
/** Every homepage row. Reset clears all of them. */
export const ALL_HOME_FOLLOW_TYPES = [...PREF_FOLLOW_TYPES, ...FEEDBACK_FOLLOW_TYPES] as const;

export const MAX_HIDDEN_STORIES = 500;
export const MAX_FEEDBACK_TOPICS = 30;
const MAX_ITEMS = 60;
const MAX_KEY = 80;
const KEY_RE = /^[a-z0-9][a-z0-9_\-.:]{0,79}$/i;
const HREF_RE = /^\/[a-z0-9_\-./]{0,79}$/i;
const STORY_ID_RE = /^[A-Za-z0-9][A-Za-z0-9_\-.:]{0,79}$/;
const BALANCE_PREFIX = "feed_balance:";
/** Admin editorial sections are hidden by key "ed:<section slug>". */
const EDITORIAL_HIDE_RE = /^ed:[a-z0-9][a-z0-9_\-]{0,70}$/;
export function isHideKey(k: string): boolean {
  return HIDEABLE_SECTION_KEYS.includes(k) || EDITORIAL_HIDE_RE.test(k);
}

export function isStoryId(v: unknown): v is string {
  return typeof v === "string" && STORY_ID_RE.test(v);
}

export type PrefRow = { follow_type: string; follow_key: string };

function orderKey(pos: number, section: string): string {
  return `${String(pos).padStart(2, "0")}:${section}`;
}

/** Turns stored rows into preferences. Unknown or invalid rows are ignored. */
export function prefsFromRows(rows: readonly PrefRow[]): HomePrefs {
  const out: HomePrefs = {
    ...EMPTY_HOME_PREFS,
    topics: [],
    franchises: [],
    pins: [],
    hidden: [],
    hiddenStories: [],
    locations: [],
    interests: [],
    mutedTopics: [],
    sectionOrder: [],
    jobPrefs: [],
    moreLike: [],
    lessLike: [],
  };
  const orderRows: { pos: number; section: string }[] = [];
  for (const r of rows) {
    const key = String(r.follow_key || "");
    switch (r.follow_type) {
      case "category":
        if (out.topics.length < MAX_ITEMS && KEY_RE.test(key)) out.topics.push(key);
        break;
      case "franchise":
        if (out.franchises.length < MAX_ITEMS && KEY_RE.test(key)) out.franchises.push(key);
        break;
      case "service_pin":
        if (out.pins.length < MAX_ITEMS && HREF_RE.test(key)) out.pins.push(key);
        break;
      case "home_hide":
        if (isHideKey(key) && !out.hidden.includes(key)) out.hidden.push(key);
        break;
      case "home_pref":
        if (key.startsWith(BALANCE_PREFIX)) {
          const v = key.slice(BALANCE_PREFIX.length);
          if ((FEED_BALANCES as readonly string[]).includes(v)) out.feedBalance = v as FeedBalance;
        }
        break;
      case "home_location":
        if (out.locations.length < MAX_LOCATIONS && isLocationSlug(key) && !out.locations.includes(key)) out.locations.push(key);
        break;
      case "interest":
        if (out.interests.length < MAX_INTERESTS && isInterestKey(key) && !out.interests.includes(key)) out.interests.push(key);
        break;
      case "topic_mute":
        if (out.mutedTopics.length < MAX_ITEMS && KEY_RE.test(key)) out.mutedTopics.push(key);
        break;
      case "home_order": {
        const i = key.indexOf(":");
        const pos = Number(key.slice(0, i));
        const section = key.slice(i + 1);
        if (i > 0 && Number.isFinite(pos) && ORDERABLE_SECTION_KEYS.includes(section)) orderRows.push({ pos, section });
        break;
      }
      case "job_pref": {
        const ok = (key.startsWith("employment:") && isEmployment(key.slice(11))) || (key.startsWith("experience:") && isExperience(key.slice(11)));
        if (ok && out.jobPrefs.length < 8 && !out.jobPrefs.includes(key)) out.jobPrefs.push(key);
        break;
      }
      case "rec_hide":
        if (out.hiddenStories.length < MAX_HIDDEN_STORIES && isStoryId(key)) out.hiddenStories.push(key);
        break;
      case "rec_more":
        if (out.moreLike.length < MAX_FEEDBACK_TOPICS && KEY_RE.test(key)) out.moreLike.push(key);
        break;
      case "rec_less":
        if (out.lessLike.length < MAX_FEEDBACK_TOPICS && KEY_RE.test(key)) out.lessLike.push(key);
        break;
      default:
        break;
    }
  }
  // A muted topic is never also a followed topic, and "less like" never beats "more like".
  out.topics = out.topics.filter((t) => !out.mutedTopics.includes(t));
  out.lessLike = out.lessLike.filter((t) => !out.moreLike.includes(t));
  out.sectionOrder = orderRows
    .sort((a, b) => a.pos - b.pos)
    .map((x) => x.section)
    .filter((s, i, arr) => arr.indexOf(s) === i);
  return out;
}

/** Turns preferences into the rows that store them (form-controlled rows only). */
export function rowsFromPrefs(p: HomePrefs): { follow_type: string; follow_key: string }[] {
  const rows: { follow_type: string; follow_key: string }[] = [];
  for (const k of p.topics) rows.push({ follow_type: "category", follow_key: k });
  for (const k of p.franchises) rows.push({ follow_type: "franchise", follow_key: k });
  for (const k of p.pins) rows.push({ follow_type: "service_pin", follow_key: k });
  for (const k of p.hidden) rows.push({ follow_type: "home_hide", follow_key: k });
  for (const k of p.locations) rows.push({ follow_type: "home_location", follow_key: k });
  for (const k of p.interests) rows.push({ follow_type: "interest", follow_key: k });
  for (const k of p.mutedTopics) rows.push({ follow_type: "topic_mute", follow_key: k });
  for (const k of p.jobPrefs) rows.push({ follow_type: "job_pref", follow_key: k });
  p.sectionOrder.forEach((section, i) => rows.push({ follow_type: "home_order", follow_key: orderKey(i, section) }));
  rows.push({ follow_type: "home_pref", follow_key: `${BALANCE_PREFIX}${p.feedBalance}` });
  return rows;
}

function cleanList(v: unknown, allow: (k: string) => boolean, max = MAX_ITEMS): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const raw of v) {
    if (typeof raw !== "string") continue;
    const k = raw.trim().slice(0, MAX_KEY);
    if (!k || !allow(k)) continue;
    if (!out.includes(k)) out.push(k);
    if (out.length >= max) break;
  }
  return out;
}

/**
 * Validates untrusted input from the browser. Anything malformed is dropped, so a bad
 * request can never write unexpected rows. Feedback (hidden stories, more/less like
 * this) is never accepted here: it changes only through the feedback controls.
 */
export function sanitizePrefs(input: unknown): HomePrefs {
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const balance = (FEED_BALANCES as readonly string[]).includes(String(o.feedBalance))
    ? (o.feedBalance as FeedBalance)
    : "balanced";
  const mutedTopics = cleanList(o.mutedTopics, (k) => KEY_RE.test(k));
  const topics = cleanList(o.topics, (k) => KEY_RE.test(k)).filter((t) => !mutedTopics.includes(t));
  return {
    topics,
    franchises: cleanList(o.franchises, (k) => KEY_RE.test(k)),
    pins: cleanList(o.pins, (k) => HREF_RE.test(k)),
    hidden: cleanList(o.hidden, (k) => isHideKey(k)),
    feedBalance: balance,
    hiddenStories: [],
    locations: cleanList(o.locations, (k) => isLocationSlug(k), MAX_LOCATIONS),
    interests: cleanList(o.interests, (k) => isInterestKey(k), MAX_INTERESTS),
    mutedTopics,
    jobPrefs: cleanList(o.jobPrefs, (k) => (k.startsWith("employment:") && isEmployment(k.slice(11))) || (k.startsWith("experience:") && isExperience(k.slice(11))), 8),
    sectionOrder: cleanList(o.sectionOrder, (k) => ORDERABLE_SECTION_KEYS.includes(k), ORDERABLE_SECTION_KEYS.length),
    moreLike: [],
    lessLike: [],
  };
}
