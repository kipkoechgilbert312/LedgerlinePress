import { a as getSql } from "./db-dGiGG_k4.js";
import { t as FAMILIES } from "./section-families-iHHKel4D.js";
import { assertHomepageAdmin } from "./homepage-preview.server-DVtNJtl5.js";
//#region src/lib/news/homepage-rules.server.ts
/**
* Admin rules for homepage sections (strategy section 12). Reading the rules is public
* (they change what visitors see, not private data). Writing them is admin-only.
*/
var KEY_RE = /^[a-z0-9][a-z0-9_\-:]{0,79}$/;
async function loadHomepageRules() {
	const rows = await (await getSql())`
    select section_key, family, locked, hideable, personalise, min_items, max_items, protected, position
    from homepage_section_rules
  `;
	const out = {};
	for (const r of rows) out[String(r.section_key)] = {
		family: FAMILIES.includes(String(r.family)) ? String(r.family) : "",
		locked: !!r.locked,
		hideable: r.hideable !== false,
		personalise: r.personalise === null || r.personalise === void 0 ? null : !!r.personalise,
		minItems: Number(r.min_items) || 2,
		maxItems: Number(r.max_items) || 0,
		protected: !!r.protected,
		position: r.position === null || r.position === void 0 ? null : Number(r.position)
	};
	return out;
}
/** Validates and saves one section's rule. Unknown values are rejected, not guessed. */
async function saveHomepageRule(userId, input) {
	await assertHomepageAdmin(userId);
	const o = input && typeof input === "object" ? input : {};
	const key = String(o.sectionKey || "");
	if (!KEY_RE.test(key)) throw new Error("That section key is not valid.");
	const family = String(o.family || "");
	if (family && !FAMILIES.includes(family)) throw new Error("That section family does not exist.");
	const minItems = Math.round(Number(o.minItems ?? 2));
	const maxItems = Math.round(Number(o.maxItems ?? 0));
	if (!(minItems >= 1 && minItems <= 12)) throw new Error("Minimum stories must be between 1 and 12.");
	if (!(maxItems >= 0 && maxItems <= 40)) throw new Error("Maximum stories must be between 0 and 40.");
	const position = o.position === null || o.position === void 0 || o.position === "" ? null : Math.round(Number(o.position));
	if (position !== null && !(position >= 0 && position <= 39)) throw new Error("Position must be between 0 and 39.");
	const personalise = o.personalise === null || o.personalise === void 0 ? null : !!o.personalise;
	await (await getSql())`
    insert into homepage_section_rules (section_key, family, locked, hideable, personalise, min_items, max_items, protected, position, updated_at)
    values (${key}, ${family}, ${!!o.locked}, ${o.hideable !== false}, ${personalise}, ${minItems}, ${maxItems}, ${!!o.protected}, ${position}, now())
    on conflict (section_key) do update set
      family = excluded.family, locked = excluded.locked, hideable = excluded.hideable,
      personalise = excluded.personalise, min_items = excluded.min_items, max_items = excluded.max_items,
      protected = excluded.protected, position = excluded.position, updated_at = now()
  `;
}
/** Removes every rule, so every section returns to its default behaviour. */
async function restoreDefaultHomepage(userId) {
	await assertHomepageAdmin(userId);
	await (await getSql())`delete from homepage_section_rules`;
}
//#endregion
export { loadHomepageRules, restoreDefaultHomepage, saveHomepageRule };

//# sourceMappingURL=homepage-rules.server-B4nJW5Yl.js.map