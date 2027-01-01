/**
 * Author topic selection (max N, locked for topic_edit_days).
 * Article sources, editor preferences.
 */
import { getSql } from "@/lib/db";
import { DEFAULT_CATEGORIES } from "@/lib/news/categories";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}

export async function getTopicEditorSettings() {
  const sql = await getSql();
  const rows = await sql`
    select sources_enabled, max_author_topics, topic_edit_days, allowed_categories,
           enabled_editors, default_editor, tags_enabled
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  let allowed: string[] = [];
  let editors: string[] = ["markdown", "richtext", "block"];
  try {
    allowed = JSON.parse(String(r.allowed_categories || "[]"));
  } catch {
    allowed = [];
  }
  if (!Array.isArray(allowed) || !allowed.length) {
    // Admin has not set a list: use the built-in site categories (never a short hardcoded list).
    allowed = DEFAULT_CATEGORIES.map((c) => c.slug);
  }
  // Topics the admin enables in the navigation are selectable too.
  try {
    const navRows = await sql`select href from site_nav_links where enabled = true and location in ('topics','category')`;
    for (const n of navRows as any[]) {
      const slug = String(n.href || "").split("/").filter(Boolean).pop() || "";
      if (slug && !allowed.includes(slug)) allowed.push(slug);
    }
  } catch {
    /* table missing: built-in list only */
  }
  // Custom topics added from the desk (People → My topics) are selectable too.
  try {
    const custom = await sql`select slug from admin_topics where active = true`;
    for (const c of custom as any[]) {
      const slug = String(c.slug || "");
      if (slug && !allowed.includes(slug)) allowed.push(slug);
    }
  } catch {
    /* table missing on this install: built-in list only */
  }
  try {
    editors = JSON.parse(String(r.enabled_editors || "[]"));
  } catch {
    editors = ["markdown", "richtext", "block"];
  }
  if (!editors.length) editors = ["markdown"];
  return {
    sourcesEnabled: r.sources_enabled === undefined || r.sources_enabled === null ? true : flag(r.sources_enabled),
    maxAuthorTopics: Math.max(1, Math.min(12, num(r.max_author_topics) || 4)),
    topicEditDays: Math.max(1, num(r.topic_edit_days) || 30),
    allowedCategories: allowed,
    enabledEditors: editors,
    defaultEditor: text(r.default_editor) || editors[0] || "markdown",
    tagsEnabled: r.tags_enabled === undefined || r.tags_enabled === null ? true : flag(r.tags_enabled),
  };
}

export async function getAuthorTopics(userId: string) {
  const sql = await getSql();
  const settings = await getTopicEditorSettings();
  const rows = await sql`
    select author_topics, author_topics_updated_at, preferred_editor, role from profiles where user_id = ${userId}
  `;
  const role = text(rows[0]?.role).toLowerCase();
  const isStaff = ["admin", "super_admin", "editor"].includes(role);
  let topics: string[] = [];
  try {
    topics = JSON.parse(String(rows[0]?.author_topics || "[]"));
  } catch {
    topics = [];
  }
  const updatedAt = rows[0]?.author_topics_updated_at
    ? new Date(String(rows[0].author_topics_updated_at)).getTime()
    : 0;
  const lockMs = settings.topicEditDays * 86400000;
  // Admin / editor / super_admin: no topic count limit and no lock period
  const canEdit = isStaff ? true : !updatedAt || Date.now() - updatedAt >= lockMs;
  const nextEditAt = isStaff ? null : updatedAt ? new Date(updatedAt + lockMs).toISOString() : null;
  return {
    topics,
    canEdit,
    nextEditAt,
    preferredEditor: text(rows[0]?.preferred_editor) || settings.defaultEditor,
    settings: isStaff
      ? { ...settings, maxAuthorTopics: 99, topicEditDays: 0 }
      : settings,
    isStaff,
  };
}

export async function setAuthorTopics(userId: string, topics: string[]) {
  const settings = await getTopicEditorSettings();
  const current = await getAuthorTopics(userId);
  const isStaff = Boolean((current as any).isStaff);
  if (!current.canEdit && !isStaff) {
    throw new Error(
      `You can change topics again after ${current.nextEditAt ? String(current.nextEditAt).slice(0, 10) : "the lock period"}.`,
    );
  }
  const unique = [...new Set(topics.map((t) => t.trim().toLowerCase()).filter(Boolean))];
  // Only authors are limited — admin and editor may select any number of topics
  if (!isStaff && unique.length > settings.maxAuthorTopics) {
    throw new Error(`Choose at most ${settings.maxAuthorTopics} topics.`);
  }
  if (!isStaff && settings.allowedCategories.length) {
    for (const t of unique) {
      if (!settings.allowedCategories.map((c) => c.toLowerCase()).includes(t)) {
        throw new Error(`Topic "${t}" is not enabled by LedgerlinePress.`);
      }
    }
  }
  const sql = await getSql();
  await sql`
    update profiles set
      author_topics = ${JSON.stringify(unique)}::jsonb,
      author_topics_updated_at = now()
    where user_id = ${userId}
  `;
  return { topics: unique };
}

export async function setPreferredEditor(userId: string, editor: string) {
  const settings = await getTopicEditorSettings();
  if (!settings.enabledEditors.includes(editor)) {
    throw new Error("That editor is not enabled.");
  }
  const sql = await getSql();
  await sql`update profiles set preferred_editor = ${editor} where user_id = ${userId}`;
  return { editor };
}

export const topicEditorSettingsFn = createServerFn({ method: "GET" }).handler(async () =>
  getTopicEditorSettings(),
);

export const myAuthorTopicsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => getAuthorTopics((context as any).userId));

export const setAuthorTopicsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { topics: string[] }) => input)
  .handler(async ({ context, data }) => setAuthorTopics((context as any).userId, data.topics || []));

export const setPreferredEditorFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { editor: string }) => input)
  .handler(async ({ context, data }) => setPreferredEditor((context as any).userId, data.editor));
