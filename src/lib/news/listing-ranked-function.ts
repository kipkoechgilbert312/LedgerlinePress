/**
 * Server functions for the ranked job and event bands and the Next Step card. Listings
 * are POST (no shared cache stores a reader's selection). The career card and roles
 * are authenticated and owner-only.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { KENYA_COUNTIES, locationSlug } from "./locations.ts";
import { INTEREST_CATALOGUE, interestLabel } from "./interests.ts";

const COUNTY_SLUGS = new Set(KENYA_COUNTIES.map(locationSlug));
const clean = (v: unknown, max: number, allow?: (s: string) => boolean): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === "string" && x.length <= 80 && (!allow || allow(x))).slice(0, max) : [];
const CAREER_VALUES = new Set(INTEREST_CATALOGUE.career.map((c) => c.value));

/** Visitor's own selections, validated. Used only to order listings, never stored. */
function listingInput(d: unknown) {
  const o = (d && typeof d === "object" ? d : {}) as Record<string, unknown>;
  return {
    careerInterests: clean(o.careerInterests, 10, (s) => CAREER_VALUES.has(s)),
    skills: clean(o.skills, 20).map((x) => x.slice(0, 60)),
    employment: clean(o.employment, 4, (s) => ["full_time", "part_time", "contract", "volunteer"].includes(s)),
    experience: clean(o.experience, 3, (s) => ["entry", "mid", "senior"].includes(s)),
    counties: clean(o.counties, 3, (s) => COUNTY_SLUGS.has(s)),
    interestWords: clean(o.interestWords, 20).map((w) => w.slice(0, 60)),
    limit: Math.min(12, Math.max(1, Math.round(Number(o.limit) || 6))),
  };
}

export const listRankedJobsFn = createServerFn({ method: "POST" })
  .validator((d: unknown) => listingInput(d))
  .handler(async ({ data }) => (await import("./listing-ranked.server")).rankedJobsFor(data, data.limit));

export const listRankedEventsFn = createServerFn({ method: "POST" })
  .validator((d: unknown) => listingInput(d))
  .handler(async ({ data }) => (await import("./listing-ranked.server")).rankedEventsFor(data, data.limit));

export const getCareerNextStepFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { asSeeker?: boolean } | undefined) => d)
  .handler(async ({ context, data }) => {
    const mod = await import("./listing-ranked.server");
    const { loadHomePrefs } = await import("./home-prefs.server");
    const prefs = await loadHomePrefs(context.userId);
    const careers = prefs.interests.filter((i) => i.startsWith("career:")).map((i) => i.slice(7));
    return mod.loadCareerFacts(context.userId, careers, data?.asSeeker === true);
  });

/** The signed-in reader's own job signals, used only to order the jobs band for them. */
export const getMyJobSignalsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./listing-ranked.server")).loadMyJobSignals(context.userId));

export const getMySpaceRolesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => (await import("./listing-ranked.server")).loadRoles(context.userId));

/** Re-exported for the client: labels for career interests shown on the card. */
export { interestLabel };
