/**
 * Magazine-style engagement: breaking news, polls, emoji reactions, RSS helpers.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function flag(v: unknown) {
  return v === true || v === "t" || v === "true" || v === 1;
}
function num(v: unknown) {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

export const REACTION_TYPES = ["like", "love", "wow", "sad", "angry", "fire"] as const;

// ── Breaking news ──────────────────────────────────────────────────

/**
 * First photo of a linked story. Accepts a web address (http or https, or a
 * protocol-relative one) and an uploaded file (a /uploads/... or /api/media/...
 * path, from a phone or computer upload, or from S3).
 */
function storyThumb(raw: unknown): string {
  let v: unknown = raw;
  if (typeof v === "string") {
    try { v = JSON.parse(v); } catch { return ""; }
  }
  let first = Array.isArray(v) && typeof v[0] === "string" ? v[0].trim() : "";
  if (!first || first.length > 4000) return "";
  if (first.startsWith("//")) first = `https:${first}`;
  else if (/^(uploads|api)\//i.test(first)) first = `/${first}`;
  if (/^https?:\/\//i.test(first)) return first;
  if (first.startsWith("/") && !first.startsWith("//")) return first;
  return "";
}

export async function listBreakingNews(activeOnly = true) {
  const sql = await getSql();
  // Thumbnail comes from the story the item links to (the first photo), when there is one.
  const rows = activeOnly
    ? await sql`select b.*, a.photos as story_photos from breaking_news b left join articles a on b.href = '/story/' || a.slug where b.active = true order by b.sort_order asc, b.created_at desc limit 20`
    : await sql`select b.*, a.photos as story_photos from breaking_news b left join articles a on b.href = '/story/' || a.slug order by b.sort_order asc, b.created_at desc limit 50`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    title: text(r.title),
    href: text(r.href),
    image: storyThumb(r.story_photos),
    sortOrder: num(r.sort_order),
    active: flag(r.active),
  }));
}

export async function isBreakingEnabled() {
  try {
    const sql = await getSql();
    const rows = await sql`select breaking_news_enabled from site_settings where id = 1`;
    if (!rows[0] || rows[0].breaking_news_enabled == null) return true;
    return flag(rows[0].breaking_news_enabled);
  } catch {
    return false;
  }
}

export async function saveBreakingItem(input: {
  id?: string;
  title: string;
  href: string;
  sortOrder: number;
  active: boolean;
}) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  const title = input.title.trim().slice(0, 200);
  if (title.length < 3) throw new Error("Title too short.");
  await sql`
    insert into breaking_news (id, title, href, sort_order, active)
    values (${id}, ${title}, ${input.href.slice(0, 500)}, ${input.sortOrder}, ${Boolean(input.active)})
    on conflict (id) do update set
      title = excluded.title,
      href = excluded.href,
      sort_order = excluded.sort_order,
      active = excluded.active
  `;
  return id;
}

export async function deleteBreakingItem(id: string) {
  const sql = await getSql();
  await sql`delete from breaking_news where id = ${id}`;
}

// ── Polls ──────────────────────────────────────────────────────────

export async function listPolls(includeDraft = false) {
  const sql = await getSql();
  const rows = includeDraft
    ? await sql`select * from polls order by created_at desc limit 30`
    : await sql`select * from polls where status = 'active' order by created_at desc limit 10`;
  return Promise.all(
    rows.map(async (r: Record<string, any>) => {
      const pollId = text(r.id);
      const options = parseOptions(r.options_json);
      const counts = await sql`
        select option_id, count(*)::int as n from poll_votes where poll_id = ${pollId} group by option_id
      `;
      const countMap: Record<string, number> = {};
      for (const c of counts) countMap[text(c.option_id)] = num(c.n);
      const total = Object.values(countMap).reduce((a, b) => a + b, 0);
      return {
        id: pollId,
        question: text(r.question),
        status: text(r.status),
        endsAt: r.ends_at ? String(r.ends_at) : null,
        options: options.map((o) => ({
          ...o,
          votes: countMap[o.id] || 0,
          pct: total ? Math.round(((countMap[o.id] || 0) / total) * 100) : 0,
        })),
        totalVotes: total,
      };
    }),
  );
}

function parseOptions(raw: unknown): { id: string; label: string }[] {
  try {
    const v = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!Array.isArray(v)) return [];
    return v
      .map((o: any) => ({ id: String(o.id || crypto.randomUUID()), label: String(o.label || "").slice(0, 120) }))
      .filter((o) => o.label);
  } catch {
    return [];
  }
}

export async function savePoll(input: {
  id?: string;
  question: string;
  options: string[]; // labels
  status: string;
  endsAt?: string;
  createdBy?: string;
}) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  const question = input.question.trim().slice(0, 300);
  if (question.length < 5) throw new Error("Question too short.");
  const options = input.options
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, 8)
    .map((label) => ({ id: crypto.randomUUID().slice(0, 8), label: label.slice(0, 120) }));
  if (options.length < 2) throw new Error("Need at least 2 options.");
  const status = ["active", "closed", "draft"].includes(input.status) ? input.status : "active";
  const ends = input.endsAt ? input.endsAt : null;
  await sql`
    insert into polls (id, question, options_json, status, ends_at, created_by)
    values (${id}, ${question}, ${JSON.stringify(options)}::jsonb, ${status}, ${ends}, ${input.createdBy || null})
    on conflict (id) do update set
      question = excluded.question,
      options_json = excluded.options_json,
      status = excluded.status,
      ends_at = excluded.ends_at
  `;
  return id;
}

export async function votePoll(pollId: string, optionId: string, voterKey: string) {
  const sql = await getSql();
  const polls = await sql`select status, options_json, ends_at from polls where id = ${pollId}`;
  if (!polls[0] || text(polls[0].status) !== "active") throw new Error("Poll not open.");
  if (polls[0].ends_at && new Date(String(polls[0].ends_at)) < new Date()) throw new Error("Poll ended.");
  const options = parseOptions(polls[0].options_json);
  if (!options.some((o) => o.id === optionId)) throw new Error("Invalid option.");
  const key = voterKey.slice(0, 80) || "anon";
  await sql`
    insert into poll_votes (id, poll_id, option_id, voter_key)
    values (${crypto.randomUUID()}, ${pollId}, ${optionId}, ${key})
    on conflict (poll_id, voter_key) do update set option_id = excluded.option_id
  `;
  return listPolls(false).then((all) => all.find((p) => p.id === pollId));
}

// ── Reactions ──────────────────────────────────────────────────────

export async function getReactionCounts(articleId: string) {
  const sql = await getSql();
  const rows = await sql`
    select reaction, count(*)::int as n from article_reactions
    where article_id = ${articleId} group by reaction
  `;
  const out: Record<string, number> = {};
  for (const r of REACTION_TYPES) out[r] = 0;
  for (const row of rows) out[text(row.reaction)] = num(row.n);
  return out;
}

export async function toggleReaction(articleId: string, reaction: string, voterKey: string) {
  if (!(REACTION_TYPES as readonly string[]).includes(reaction)) throw new Error("Unknown reaction.");
  const sql = await getSql();
  const key = voterKey.slice(0, 80) || "anon";
  const existing = await sql`
    select id from article_reactions
    where article_id = ${articleId} and voter_key = ${key} and reaction = ${reaction}
  `;
  if (existing[0]) {
    await sql`delete from article_reactions where id = ${text(existing[0].id)}`;
  } else {
    await sql`
      insert into article_reactions (id, article_id, reaction, voter_key)
      values (${crypto.randomUUID()}, ${articleId}, ${reaction}, ${key})
      on conflict (article_id, voter_key, reaction) do nothing
    `;
  }
  return getReactionCounts(articleId);
}

// ── Server functions ───────────────────────────────────────────────

export const publicBreakingFn = createServerFn({ method: "GET" }).handler(async () => {
  const enabled = await isBreakingEnabled();
  if (!enabled) return { enabled: false, items: [] as Awaited<ReturnType<typeof listBreakingNews>> };
  return { enabled: true, items: await listBreakingNews(true) };
});

export const adminBreakingListFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireAdmin((context as any).userId);
    return listBreakingNews(false);
  });

export const adminSaveBreakingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id?: string; title: string; href: string; sortOrder: number; active: boolean }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await saveBreakingItem(data);
    return "Saved.";
  });

export const adminDeleteBreakingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await deleteBreakingItem(data.id);
    return "Deleted.";
  });


/** Create or update an approved story from a breaking headline so the front-page link resolves. */
export async function publishBreakingAsStory(input: {
  userId: string;
  title: string;
  dek?: string;
  body?: string;
  href?: string;
  photos?: string[];
  category?: string;
  sortOrder?: number;
  active?: boolean;
  breakingId?: string;
  /** Default true — headline stories behave like normal monetized articles */
  monetized?: boolean;
}): Promise<{ breakingId: string; storySlug: string; storyId: string }> {
  const sql = await getSql();
  const title = text(input.title).trim().slice(0, 200);
  if (title.length < 3) throw new Error("Headline is too short.");
  const dek = text(input.dek).trim().slice(0, 400);
  const body =
    text(input.body).trim().slice(0, 20000) ||
    dek ||
    title;
  const category = text(input.category).trim() || "city";
  const photos = (input.photos || []).filter(Boolean).slice(0, 6);
  const photosJson = JSON.stringify(photos);
  const monetized = input.monetized !== false;

  // Prefer linking to an existing path if it already looks like a live story URL
  let storySlug = "";
  let storyId = "";
  const given = text(input.href).trim();
  if (given.startsWith("/story/")) {
    storySlug = given.replace(/^\/story\//, "").split(/[?#]/)[0];
    const existing = await sql`select id, slug, status from articles where slug = ${storySlug} limit 1`;
    if (existing[0]) {
      storyId = text(existing[0].id);
      // Ensure approved so public page resolves
      await sql`
        update articles set
          title = ${title},
          dek = ${dek || text(existing[0].dek || "")},
          body = case when length(${body}) > 20 then ${body} else body end,
          photos = ${photosJson},
          status = 'approved',
          published_at = coalesce(published_at, now()),
          updated_at = now()
        where id = ${storyId}
      `;
    }
  }

  if (!storyId) {
    let slug = title
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 72) || "story";
    const clash = await sql`select 1 as ok from articles where slug = ${slug}`;
    if (clash.length) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
    storyId = crypto.randomUUID();
    storySlug = slug;
    const mins = Math.max(1, Math.round(body.trim().split(/\s+/).filter(Boolean).length / 220));
    await sql`
      insert into articles (
        id, author_id, title, slug, dek, body, category, status, minutes,
        photos, video_url, has_video, word_count, published_at, monetized
      )
      values (
        ${storyId}, ${input.userId}, ${title}, ${slug}, ${dek}, ${body}, ${category},
        'approved', ${mins}, ${photosJson}, '', false,
        ${body.trim().split(/\s+/).filter(Boolean).length}, now(), ${monetized}
      )
    `;
  }

  const href = `/story/${storySlug}`;
  const breakingId = input.breakingId || crypto.randomUUID();
  await sql`
    insert into breaking_news (id, title, href, sort_order, active)
    values (${breakingId}, ${title}, ${href}, ${Number(input.sortOrder) || 0}, ${input.active !== false})
    on conflict (id) do update set
      title = excluded.title,
      href = excluded.href,
      sort_order = excluded.sort_order,
      active = excluded.active
  `;
  return { breakingId, storySlug, storyId };
}

export const adminPublishBreakingStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    title: string;
    dek?: string;
    body?: string;
    href?: string;
    photos?: string[];
    category?: string;
    sortOrder?: number;
    active?: boolean;
    breakingId?: string;
    monetized?: boolean;
  }) => input)
  .handler(async ({ context, data }) => {
    const userId = (context as any)?.user?.id || (context as any)?.userId;
    if (!userId) throw new Error("Sign in required");
    // desk only
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
    const role = text(rows[0]?.role);
    if (!["admin", "super_admin", "editor"].includes(role)) {
      throw new Error("Only editors and admins can publish breaking stories.");
    }
    return publishBreakingAsStory({ ...data, userId });
  });

export const publicPollsFn = createServerFn({ method: "GET" }).handler(async () => listPolls(false));

export const adminSavePollFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id?: string; question: string; options: string[]; status: string; endsAt?: string }) => input)
  .handler(async ({ context, data }) => {
    await requireAdmin((context as any).userId);
    await savePoll({ ...data, createdBy: (context as any).userId });
    return "Poll saved.";
  });

export const votePollFn = createServerFn({ method: "POST" })
  .validator((input: { pollId: string; optionId: string; voterKey: string }) => input)
  .handler(async ({ data }) => votePoll(data.pollId, data.optionId, data.voterKey));

export const reactionCountsFn = createServerFn({ method: "GET" })
  .validator((input: { articleId: string }) => input)
  .handler(async ({ data }) => getReactionCounts(data.articleId));

export const toggleReactionFn = createServerFn({ method: "POST" })
  .validator((input: { articleId: string; reaction: string; voterKey: string }) => input)
  .handler(async ({ data }) => toggleReaction(data.articleId, data.reaction, data.voterKey));

async function requireAdmin(userId: string) {
  const sql = await getSql();
  const rows = await sql`select role from profiles where user_id = ${userId}`;
  const role = text(rows[0]?.role);
  if (role !== "admin" && role !== "super_admin") throw new Error("Admins only.");
}
