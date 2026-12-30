/**
 * Admin rules for homepage sections (strategy section 12). Reading the rules is public
 * (they change what visitors see, not private data). Writing them is admin-only.
 */
import { getSql } from "@/lib/db";
import { FAMILIES, type SectionRule } from "./section-families.ts";
import { assertHomepageAdmin } from "./homepage-preview.server.ts";

const KEY_RE = /^[a-z0-9][a-z0-9_\-:]{0,79}$/;

export async function loadHomepageRules(): Promise<Record<string, SectionRule>> {
  const sql = await getSql();
  const rows = await sql`
    select section_key, family, locked, hideable, personalise, min_items, max_items, protected, position
    from homepage_section_rules
  `;
  const out: Record<string, SectionRule> = {};
  for (const r of rows as Record<string, unknown>[]) {
    out[String(r.section_key)] = {
      family: (FAMILIES as readonly string[]).includes(String(r.family)) ? (String(r.family) as SectionRule["family"]) : "",
      locked: !!r.locked,
      hideable: r.hideable !== false,
      personalise: r.personalise === null || r.personalise === undefined ? null : !!r.personalise,
      minItems: Number(r.min_items) || 2,
      maxItems: Number(r.max_items) || 0,
      protected: !!r.protected,
      position: r.position === null || r.position === undefined ? null : Number(r.position),
    };
  }
  return out;
}

/** Validates and saves one section's rule. Unknown values are rejected, not guessed. */
export async function saveHomepageRule(userId: string, input: unknown): Promise<void> {
  await assertHomepageAdmin(userId);
  const o = (input && typeof input === "object" ? input : {}) as Record<string, unknown>;
  const key = String(o.sectionKey || "");
  if (!KEY_RE.test(key)) throw new Error("That section key is not valid.");
  const family = String(o.family || "");
  if (family && !(FAMILIES as readonly string[]).includes(family)) throw new Error("That section family does not exist.");
  const minItems = Math.round(Number(o.minItems ?? 2));
  const maxItems = Math.round(Number(o.maxItems ?? 0));
  if (!(minItems >= 1 && minItems <= 12)) throw new Error("Minimum stories must be between 1 and 12.");
  if (!(maxItems >= 0 && maxItems <= 40)) throw new Error("Maximum stories must be between 0 and 40.");
  const position = o.position === null || o.position === undefined || o.position === "" ? null : Math.round(Number(o.position));
  if (position !== null && !(position >= 0 && position <= 39)) throw new Error("Position must be between 0 and 39.");
  const personalise = o.personalise === null || o.personalise === undefined ? null : !!o.personalise;
  const sql = await getSql();
  await snapshotRules(userId);
  await sql`
    insert into homepage_section_rules (section_key, family, locked, hideable, personalise, min_items, max_items, protected, position, updated_at)
    values (${key}, ${family}, ${!!o.locked}, ${o.hideable !== false}, ${personalise}, ${minItems}, ${maxItems}, ${!!o.protected}, ${position}, now())
    on conflict (section_key) do update set
      family = excluded.family, locked = excluded.locked, hideable = excluded.hideable,
      personalise = excluded.personalise, min_items = excluded.min_items, max_items = excluded.max_items,
      protected = excluded.protected, position = excluded.position, updated_at = now()
  `;
}

/** Removes every rule, so every section returns to its default behaviour. */
export async function restoreDefaultHomepage(userId: string): Promise<void> {
  await assertHomepageAdmin(userId);
  const sql = await getSql();
  await snapshotRules(userId);
  await sql`delete from homepage_section_rules`;
}

/** Keep the rules as they were, so any change can be undone. Never blocks a save. */
async function snapshotRules(userId: string) {
  try {
    const sql = await getSql();
    await sql`insert into homepage_rule_versions (id, rules, saved_by)
      select ${crypto.randomUUID()}, coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb), ${userId} from homepage_section_rules r`;
  } catch (e) {
    console.error("homepage rules snapshot failed", e);
  }
}

export async function listRuleVersions(userId: string) {
  await assertHomepageAdmin(userId);
  const sql = await getSql();
  return sql`select id, created_at::text as "createdAt", jsonb_array_length(rules) as sections
    from homepage_rule_versions order by created_at desc limit 20`;
}

export async function rollbackRules(userId: string, versionId: string) {
  await assertHomepageAdmin(userId);
  const sql = await getSql();
  const found = await sql`select id from homepage_rule_versions where id = ${versionId}`;
  if (!found[0]) throw new Error("That version no longer exists.");
  await snapshotRules(userId);
  // One statement, so a failure cannot leave the homepage with half its rules.
  await sql`
    with old as (
      select (jsonb_populate_recordset(null::homepage_section_rules, rules)).*
      from homepage_rule_versions where id = ${versionId}
    ), removed as (
      delete from homepage_section_rules where section_key not in (select section_key from old)
    )
    insert into homepage_section_rules select * from old
    on conflict (section_key) do update set
      family = excluded.family, locked = excluded.locked, hideable = excluded.hideable,
      personalise = excluded.personalise, min_items = excluded.min_items, max_items = excluded.max_items,
      protected = excluded.protected, position = excluded.position, updated_at = now()`;
}
