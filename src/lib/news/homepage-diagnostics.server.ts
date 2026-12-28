/**
 * Admin diagnostics from the real server-side selection (decision 2). It runs the same
 * pieces the live homepage uses: the editorial loader, the section rules, the
 * page-wide de-duplication, and the job and event ranking. Read-only.
 */
import { getHomepageEditorialSections } from "./editorial-sections.server.ts";
import { loadHomepageRules } from "./homepage-rules.server.ts";
import { assertHomepageAdmin, loadPreviewStories } from "./homepage-preview.server.ts";
import { PERSONAS, personaById, previewForPersona, type Persona } from "./home-personas.ts";
import { dedupeSections, FAMILY_RULES, familyOfWithRule, type SectionRule } from "./section-families.ts";
import { diagnoseSection, highlights, type RankingMode, type SectionDiagnostic } from "./section-diagnostics.ts";
import { bandOf, rankEvents, rankJobs } from "./listing-rank.ts";
import { loadEventCandidates, loadJobCandidates } from "./listing-ranked.server.ts";
import { getSql } from "@/lib/db";
import { THEMED_BANDS, bandStories } from "./themed-bands.ts";
import { computeCentre, mostReadBand } from "./page-selection.ts";
import { detectLocation } from "./locations.ts";

function modeOf(family: string, personalise: boolean): RankingMode {
  if (personalise) return "personalized";
  if (family === "editorial") return "editorial priority";
  if (family === "popularity") return "popularity";
  if (family === "freshness") return "freshness";
  return "editorial priority";
}

export async function computeHomepageDiagnostics(userId: string, personaId: string, now = Date.now()): Promise<{ refreshedAt: string; persona: string; rows: SectionDiagnostic[]; highlights: ReturnType<typeof highlights> }> {
  await assertHomepageAdmin(userId);
  const persona: Persona = personaById(personaId) ?? PERSONAS[0];
  const refreshedAt = new Date(now).toISOString();
  const rows: SectionDiagnostic[] = [];

  // Admin editorial sections: the same loader and rules the page uses.
  try {
    const stories = await loadPreviewStories();
    const preview = previewForPersona(persona, stories.map((s) => ({ id: s.id, category: s.category, publishedAt: s.publishedAt })), now);
    const exclude = new Set(preview.mustReads);
    const sections: any[] = (await getHomepageEditorialSections({ limitSections: 40 })) as any[];
    const rules: Record<string, SectionRule> = await loadHomepageRules();
    const counts = new Map<string, number>();
    for (const sec of sections) for (const st of sec.stories || []) counts.set(st.id, (counts.get(st.id) || 0) + 1);
    const shown = new Map(dedupeSections(sections, exclude, rules).map((s) => [String(s.slug), s.stories.length] as const));
    for (const sec of sections) {
      const slug = String(sec.slug);
      const rule = rules[slug] || {};
      const family = familyOfWithRule(sec, rule);
      const personalise = rule.personalise ?? FAMILY_RULES[family].personalise;
      const ids: string[] = (sec.stories || []).map((s: any) => String(s.id));
      const repeated = ids.filter((id) => (counts.get(id) || 0) > 1).length;
      const matched = (sec.stories || []).filter((s: any) => persona.prefs.topics.includes(String(s.category))).length;
      rows.push(diagnoseSection({
        key: slug,
        name: String(sec.title || slug),
        eligible: ids.length,
        displayed: shown.get(slug) ?? 0,
        personalizedRequested: !!personalise && persona.signedIn,
        matched,
        rankingMode: modeOf(family, !!personalise && persona.signedIn),
        hidden: false,
        disabled: false,
        minItems: rule.minItems ?? 2,
        protectedSection: !!rule.protected,
        repeated,
        refreshedAt,
      }));
    }
  } catch {
    rows.push(diagnoseSection({ key: "editorial-sections", name: "Admin editorial sections", eligible: 0, displayed: 0, personalizedRequested: false, matched: 0, rankingMode: "editorial priority", failed: true, refreshedAt }));
  }

  // Jobs: the same ranking the band uses, for this visitor.
  try {
    const jobs = await loadJobCandidates();
    const ranked = rankJobs(jobs, { careerInterests: persona.careerInterests ?? [], skills: [], counties: persona.prefs.locations, now });
    const band = bandOf(ranked, 6);
    rows.push(diagnoseSection({ key: "live-jobs", name: "Jobs worth applying for", eligible: jobs.length, displayed: band.items.length, personalizedRequested: (persona.careerInterests ?? []).length > 0 || persona.prefs.locations.length > 0, matched: band.matchedCount, rankingMode: band.matchedCount > 0 ? "personalized" : "freshness", refreshedAt }));
  } catch {
    rows.push(diagnoseSection({ key: "live-jobs", name: "Jobs worth applying for", eligible: 0, displayed: 0, personalizedRequested: false, matched: 0, rankingMode: "freshness", failed: true, refreshedAt }));
  }

  // Events: the same ranking the band uses, for this visitor.
  try {
    const events = await loadEventCandidates();
    const words = persona.interestWords ?? persona.prefs.topics;
    const ranked = rankEvents(events, { interestWords: words, counties: persona.prefs.locations, now });
    const band = bandOf(ranked, 6);
    rows.push(diagnoseSection({ key: "live-events", name: "What's on this week", eligible: events.length, displayed: band.items.length, personalizedRequested: words.length > 0 || persona.prefs.locations.length > 0, matched: band.matchedCount, rankingMode: band.matchedCount > 0 ? "personalized" : "freshness", refreshedAt }));
  } catch {
    rows.push(diagnoseSection({ key: "live-events", name: "What's on this week", eligible: 0, displayed: 0, personalizedRequested: false, matched: 0, rankingMode: "freshness", failed: true, refreshedAt }));
  }

  // Franchise rail: the franchises the homepage rail shows, and how many this visitor follows.
  try {
    const sql = await getSql();
    const found = await sql`select slug from franchises where active and not archived and homepage`;
    const slugs = found.map((r: Record<string, unknown>) => String(r.slug));
    const followed = persona.prefs.franchises.filter((f) => slugs.includes(f)).length;
    rows.push(diagnoseSection({
      key: "franchises",
      name: "Explore our franchises",
      eligible: slugs.length,
      displayed: slugs.length,
      personalizedRequested: persona.prefs.franchises.length > 0,
      matched: followed,
      rankingMode: followed > 0 ? "personalized" : "editorial priority",
      minItems: 1,
      refreshedAt,
    }));
  } catch {
    rows.push(diagnoseSection({ key: "franchises", name: "Explore our franchises", eligible: 0, displayed: 0, personalizedRequested: false, matched: 0, rankingMode: "editorial priority", failed: true, refreshedAt }));
  }

  // Recipes strip: the same loader the strip uses.
  try {
    const { listHomeRecipes } = await import("./recipes.server.ts");
    const recipes = await listHomeRecipes(8);
    rows.push(diagnoseSection({ key: "recipes", name: "Recipes", eligible: recipes.length, displayed: recipes.length, personalizedRequested: false, matched: 0, rankingMode: "editorial priority", minItems: 1, refreshedAt }));
  } catch {
    rows.push(diagnoseSection({ key: "recipes", name: "Recipes", eligible: 0, displayed: 0, personalizedRequested: false, matched: 0, rankingMode: "editorial priority", failed: true, refreshedAt }));
  }

  // Themed bands: the same categories, minimums and counts the homepage uses (themed-bands.ts).
  try {
    const stories = await loadPreviewStories();
    // "By the numbers" uses the page's own selection (lead, mosaic and must-reads first), so it matches the live page.
    const centre = computeCentre(stories.map((st) => ({ ...st, publishedOn: st.publishedAt })), persona.prefs, new Set(), [], now).centre;
    const numbersShown = mostReadBand(stories.map((st) => ({ ...st, publishedOn: st.publishedAt })), centre);
    const numbersRepeats = numbersShown.filter((st) => centre.has(st.id)).length;
    const numbersEligible = stories.filter((st) => !centre.has(st.id)).length;
    rows.push(diagnoseSection({
      key: "band:numbers",
      name: THEMED_BANDS.numbers.label,
      eligible: Math.min(8, numbersEligible),
      displayed: numbersShown.length >= THEMED_BANDS.numbers.minItems ? numbersShown.length : 0,
      personalizedRequested: false,
      matched: 0,
      rankingMode: "popularity",
      belowMinimum: numbersShown.length > 0 && numbersShown.length < THEMED_BANDS.numbers.minItems,
      minItems: THEMED_BANDS.numbers.minItems,
      repeated: numbersRepeats,
      refreshedAt,
    }));
    for (const band of Object.values(THEMED_BANDS)) {
      if (band.key === "numbers") continue;
      const eligibleList = bandStories(stories, band);
      const eligible = eligibleList.length;
      const appears = eligible >= band.minItems;
      const displayed = appears ? Math.min(eligible, band.take) : 0;
      const locationRule = band.key === "local" && persona.prefs.locations.length > 0;
      rows.push(diagnoseSection({
        key: `band:${band.key}`,
        name: band.label,
        eligible,
        displayed,
        personalizedRequested: locationRule,
        matched: locationRule ? eligibleList.filter((x) => persona.prefs.locations.includes(detectLocation(x.title, "", x.category) ?? "")).length : 0,
        rankingMode: "editorial priority",
        belowMinimum: !appears && eligible > 0,
        minItems: band.minItems,
        refreshedAt,
      }));
    }
  } catch {
    rows.push(diagnoseSection({ key: "band:themed", name: "Themed bands", eligible: 0, displayed: 0, personalizedRequested: false, matched: 0, rankingMode: "editorial priority", failed: true, refreshedAt }));
  }

  // The Next Step card always has one prompt for any visitor (see career-state.ts).
  rows.push(diagnoseSection({ key: "career-next-step", name: "Your Career – Next Step", eligible: 1, displayed: 1, personalizedRequested: false, matched: 0, rankingMode: "editorial priority", minItems: 1, refreshedAt }));

  return { refreshedAt, persona: persona.label, rows, highlights: highlights(rows) };
}
