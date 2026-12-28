import { a as getSql } from "./db-BOmPPaE0.js";
import { getHomepageEditorialSections } from "./editorial-sections.server-BkRUx7Qh.js";
import { n as detectLocation } from "./locations-BclvZbZU.js";
import { a as familyOfWithRule, i as dedupeSections, n as FAMILY_RULES } from "./section-families-iHHKel4D.js";
import { assertHomepageAdmin, loadPreviewStories } from "./homepage-preview.server--l5QJqX_.js";
import { loadHomepageRules } from "./homepage-rules.server-BonwmKw3.js";
import { a as personaById, i as PERSONAS, o as previewForPersona, r as highlights, t as diagnoseSection } from "./section-diagnostics-DCEZzSc4.js";
import { loadEventCandidates, loadJobCandidates, n as rankEvents, r as rankJobs, t as bandOf } from "./listing-ranked.server-DOhVR7xF.js";
import { a as THEMED_BANDS, n as mostReadBand, o as bandStories, t as computeCentre } from "./page-selection-DgyTfav8.js";
//#region src/lib/news/homepage-diagnostics.server.ts
/**
* Admin diagnostics from the real server-side selection (decision 2). It runs the same
* pieces the live homepage uses: the editorial loader, the section rules, the
* page-wide de-duplication, and the job and event ranking. Read-only.
*/
function modeOf(family, personalise) {
	if (personalise) return "personalized";
	if (family === "editorial") return "editorial priority";
	if (family === "popularity") return "popularity";
	if (family === "freshness") return "freshness";
	return "editorial priority";
}
async function computeHomepageDiagnostics(userId, personaId, now = Date.now()) {
	await assertHomepageAdmin(userId);
	const persona = personaById(personaId) ?? PERSONAS[0];
	const refreshedAt = new Date(now).toISOString();
	const rows = [];
	try {
		const stories = await loadPreviewStories();
		const preview = previewForPersona(persona, stories.map((s) => ({
			id: s.id,
			category: s.category,
			publishedAt: s.publishedAt
		})), now);
		const exclude = new Set(preview.mustReads);
		const sections = await getHomepageEditorialSections({ limitSections: 40 });
		const rules = await loadHomepageRules();
		const counts = /* @__PURE__ */ new Map();
		for (const sec of sections) for (const st of sec.stories || []) counts.set(st.id, (counts.get(st.id) || 0) + 1);
		const shown = new Map(dedupeSections(sections, exclude, rules).map((s) => [String(s.slug), s.stories.length]));
		for (const sec of sections) {
			const slug = String(sec.slug);
			const rule = rules[slug] || {};
			const family = familyOfWithRule(sec, rule);
			const personalise = rule.personalise ?? FAMILY_RULES[family].personalise;
			const ids = (sec.stories || []).map((s) => String(s.id));
			const repeated = ids.filter((id) => (counts.get(id) || 0) > 1).length;
			const matched = (sec.stories || []).filter((s) => persona.prefs.topics.includes(String(s.category))).length;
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
				refreshedAt
			}));
		}
	} catch {
		rows.push(diagnoseSection({
			key: "editorial-sections",
			name: "Admin editorial sections",
			eligible: 0,
			displayed: 0,
			personalizedRequested: false,
			matched: 0,
			rankingMode: "editorial priority",
			failed: true,
			refreshedAt
		}));
	}
	try {
		const jobs = await loadJobCandidates();
		const ranked = rankJobs(jobs, {
			careerInterests: persona.careerInterests ?? [],
			skills: [],
			counties: persona.prefs.locations,
			now
		});
		const band = bandOf(ranked, 6);
		rows.push(diagnoseSection({
			key: "live-jobs",
			name: "Jobs worth applying for",
			eligible: jobs.length,
			displayed: band.items.length,
			personalizedRequested: (persona.careerInterests ?? []).length > 0 || persona.prefs.locations.length > 0,
			matched: band.matchedCount,
			rankingMode: band.matchedCount > 0 ? "personalized" : "freshness",
			refreshedAt
		}));
	} catch {
		rows.push(diagnoseSection({
			key: "live-jobs",
			name: "Jobs worth applying for",
			eligible: 0,
			displayed: 0,
			personalizedRequested: false,
			matched: 0,
			rankingMode: "freshness",
			failed: true,
			refreshedAt
		}));
	}
	try {
		const events = await loadEventCandidates();
		const words = persona.interestWords ?? persona.prefs.topics;
		const ranked = rankEvents(events, {
			interestWords: words,
			counties: persona.prefs.locations,
			now
		});
		const band = bandOf(ranked, 6);
		rows.push(diagnoseSection({
			key: "live-events",
			name: "What's on this week",
			eligible: events.length,
			displayed: band.items.length,
			personalizedRequested: words.length > 0 || persona.prefs.locations.length > 0,
			matched: band.matchedCount,
			rankingMode: band.matchedCount > 0 ? "personalized" : "freshness",
			refreshedAt
		}));
	} catch {
		rows.push(diagnoseSection({
			key: "live-events",
			name: "What's on this week",
			eligible: 0,
			displayed: 0,
			personalizedRequested: false,
			matched: 0,
			rankingMode: "freshness",
			failed: true,
			refreshedAt
		}));
	}
	try {
		const slugs = (await (await getSql())`select slug from franchises where active and not archived and homepage`).map((r) => String(r.slug));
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
			refreshedAt
		}));
	} catch {
		rows.push(diagnoseSection({
			key: "franchises",
			name: "Explore our franchises",
			eligible: 0,
			displayed: 0,
			personalizedRequested: false,
			matched: 0,
			rankingMode: "editorial priority",
			failed: true,
			refreshedAt
		}));
	}
	try {
		const { listHomeRecipes } = await import("./recipes.server-CWl5Q1La.js");
		const recipes = await listHomeRecipes(8);
		rows.push(diagnoseSection({
			key: "recipes",
			name: "Recipes",
			eligible: recipes.length,
			displayed: recipes.length,
			personalizedRequested: false,
			matched: 0,
			rankingMode: "editorial priority",
			minItems: 1,
			refreshedAt
		}));
	} catch {
		rows.push(diagnoseSection({
			key: "recipes",
			name: "Recipes",
			eligible: 0,
			displayed: 0,
			personalizedRequested: false,
			matched: 0,
			rankingMode: "editorial priority",
			failed: true,
			refreshedAt
		}));
	}
	try {
		const stories = await loadPreviewStories();
		const centre = computeCentre(stories.map((st) => ({
			...st,
			publishedOn: st.publishedAt
		})), persona.prefs, /* @__PURE__ */ new Set(), [], now).centre;
		const numbersShown = mostReadBand(stories.map((st) => ({
			...st,
			publishedOn: st.publishedAt
		})), centre);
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
			refreshedAt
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
				refreshedAt
			}));
		}
	} catch {
		rows.push(diagnoseSection({
			key: "band:themed",
			name: "Themed bands",
			eligible: 0,
			displayed: 0,
			personalizedRequested: false,
			matched: 0,
			rankingMode: "editorial priority",
			failed: true,
			refreshedAt
		}));
	}
	rows.push(diagnoseSection({
		key: "career-next-step",
		name: "Your Career – Next Step",
		eligible: 1,
		displayed: 1,
		personalizedRequested: false,
		matched: 0,
		rankingMode: "editorial priority",
		minItems: 1,
		refreshedAt
	}));
	return {
		refreshedAt,
		persona: persona.label,
		rows,
		highlights: highlights(rows)
	};
}
//#endregion
export { computeHomepageDiagnostics };

//# sourceMappingURL=homepage-diagnostics.server-V5KWgyGR.js.map