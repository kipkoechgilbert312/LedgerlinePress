import { oncePerInstance } from "@/lib/once";
import { createServerFn, createServerOnlyFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";

const DDL: string[] = ["create table if not exists franchises (id text primary key, name text not null, slug text not null unique, description text not null default '', guidelines text not null default '', cover text not null default '', icon text not null default '', accent text not null default '#be123c', active boolean not null default true, submissions boolean not null default true, homepage boolean not null default true, sort int not null default 100, seo_title text not null default '', seo_description text not null default '', created_by text not null default '', created_at timestamptz not null default now(), updated_at timestamptz not null default now())", "alter table articles add column if not exists franchise_id text references franchises(id)", "alter table articles add column if not exists franchise_image text not null default ''", "alter table articles add column if not exists reviewed_at timestamptz", "create table if not exists franchise_audit (id bigserial primary key, actor text not null, action text not null, target text not null, note text not null default '', at timestamptz not null default now())", "insert into franchises (id,name,slug,description,icon,accent,sort) values ('fr-the-life-nobody-sees','The Life Nobody Sees','the-life-nobody-sees','Human stories','💗','#be185d',1),('fr-the-kenyan-reality-check','The Kenyan Reality Check','the-kenyan-reality-check','Money and everyday life','👛','#1d4ed8',2),('fr-nobody-told-me-this','Nobody Told Me This','nobody-told-me-this','Lessons and experiences','💡','#b45309',3),('fr-kenya-you-probably-dont-know','Kenya You Probably Don''t Know','kenya-you-probably-dont-know','Discoveries','🧭','#047857',4),('fr-the-great-kenyan-debate','The Great Kenyan Debate','the-great-kenyan-debate','Reader participation','💬','#6d28d9',5),('fr-the-business-nobody-notices','The Business Nobody Notices','the-business-nobody-notices','Business discoveries','🏪','#c2410c',6),('fr-if-we-could-turn-back-time','If We Could Turn Back Time','if-we-could-turn-back-time','Nostalgia','🕰️','#475569',7),('fr-the-opportunity-radar','The Opportunity Radar','the-opportunity-radar','Practical opportunities','🎯','#0f766e',8) on conflict do nothing", "alter table franchises add column if not exists archived boolean not null default false", "alter table articles add column if not exists franchise_publish_at timestamptz", "create table if not exists franchise_polls (id text primary key, question text not null, yes_label text not null, no_label text not null, active boolean not null default true, created_at timestamptz not null default now())", "create table if not exists franchise_votes (poll_id text not null references franchise_polls(id), user_id text not null, choice int not null, primary key (poll_id, user_id))", "create table if not exists franchise_rates (id int primary key, post int, view int, \"like\" int, comment int, share int, updated_at timestamptz not null default now())", "alter table franchise_rates add column if not exists show_to_authors boolean not null default true", "alter table franchise_rates add column if not exists authors_can_create boolean not null default true"];
const ensureTables = oncePerInstance(async () => {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  for (const s of DDL) await sql.query(s);
});
/** Runs a query, creating and seeding the franchise tables on first use. */
async function db() {
  const { getSql } = await import("@/lib/db");
  const sql = await getSql();
  const run = (text: string, params: unknown[] = []): Promise<any[]> => sql.query(text, params) as any;
  await ensureTables();
  await run(`update articles set status='approved', published_at=franchise_publish_at, franchise_publish_at=null where franchise_id is not null and status='draft' and franchise_publish_at <= now()`);
  return run;
}
async function who(userId: string) {
  const run = await db();
  const [p] = await run(`select role from profiles where user_id = $1`, [userId]);
  if (!p) throw new Error("Complete your profile first.");
  return { run, admin: ["admin", "super_admin"].includes(p.role), reviewer: ["admin", "super_admin", "editor"].includes(p.role) };
}
/** Admin switches: whether authors see reward rates, and whether authors may create franchise stories. */
async function policy(run: Awaited<ReturnType<typeof db>>) {
  const r = (await run(`select show_to_authors, authors_can_create from franchise_rates where id = 1`))[0] ?? {};
  return {
    showRatesToAuthors: r.show_to_authors ?? true,
    authorsCanCreate: r.authors_can_create ?? true,
  };
}
const text = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const image = (v: unknown) => (/^(https:\/\/|\/)/.test(text(v, 600)) ? text(v, 600) : "");
const slugify = (v: string) => v.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
const PUBLIC = `a.status = 'approved' and a.published_at <= now()`;
const CARD = `a.title, a.slug, a.dek, a.franchise_image as image, a.published_at, f.name as franchise, f.accent`;

export const franchiseHomeFn = createServerFn({ method: "POST" }).handler(async () => {
  const run = await db();
  const { articlesTenantClause } = await import("@/lib/tenant/scope.server");
  return {
    franchises: await run(`select name, slug, description, cover, icon, accent from franchises where active and not archived and homepage order by sort, name`),
    stories: await run(`select ${CARD} from articles a join franchises f on f.id = a.franchise_id where ${PUBLIC} ${articlesTenantClause("a")} and f.active and not f.archived and f.homepage order by a.published_at desc limit 6`),
  };
});

export const franchisePageFn = createServerFn({ method: "POST" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const run = await db();
    const [franchise] = await run(`select id, name, slug, description, cover, icon, accent, seo_title, seo_description from franchises where slug = $1 and active and not archived`, [data.slug]);
    if (!franchise) return { franchise: null, stories: [] };
    return { franchise, stories: await run(`select ${CARD} from articles a join franchises f on f.id = a.franchise_id where ${PUBLIC} and not f.archived and f.id = $1 order by a.published_at desc limit 60`, [franchise.id]) };
  });

export const franchiseDeskFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { run, admin, reviewer } = await who(context.userId);
    const franchises = await run(`select f.*, (select count(*) from articles a where a.franchise_id = f.id and a.status = 'approved')::int as published, (select count(*) from articles a where a.franchise_id = f.id and a.status = 'pending')::int as pending from franchises f order by sort, name`);
    const mine = await run(`select a.id, a.title, a.dek, a.body, a.franchise_image as image, a.franchise_id, a.status, a.editor_note from articles a where a.author_id = $1 and a.franchise_id is not null order by a.updated_at desc limit 50`, [context.userId]);
    const queue = reviewer
      ? await run(`select a.id, a.title, a.dek, a.body, a.franchise_image as image, a.created_at, a.status, f.name as franchise, (select coalesce(to_jsonb(u)->>'display_name', to_jsonb(u)->>'name', u.user_id) from profiles u where u.user_id = a.author_id) as author, p.user_id as author_id from articles a join franchises f on f.id = a.franchise_id left join profiles p on p.user_id = a.author_id where a.status <> 'draft' order by (a.status = 'pending') desc, a.updated_at desc limit 300`)
      : [];
    return { admin, reviewer, franchises: admin ? franchises : franchises.filter((f) => f.active && f.submissions && !f.archived), mine, queue };
  });

export const franchiseSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => {
    const { run, admin } = await who(context.userId);
    if (!admin) throw new Error("Only admins manage franchises.");
    const name = text(data.name, 100);
    const slug = slugify(text(data.slug, 80) || name);
    if (!name || !slug) throw new Error("Give the franchise a name.");
    const id = data.id || "fr-" + crypto.randomUUID();
    const [clash] = await run(`select id from franchises where slug = $1 and id <> $2`, [slug, id]);
    if (clash) throw new Error("Another franchise already uses that web address.");
    await run(
      `insert into franchises (id,name,slug,description,guidelines,cover,icon,accent,active,submissions,homepage,sort,seo_title,seo_description,created_by)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       on conflict (id) do update set name=$2, slug=$3, description=$4, guidelines=$5, cover=$6, icon=$7, accent=$8, active=$9, submissions=$10, homepage=$11, sort=$12, seo_title=$13, seo_description=$14, updated_at=now()`,
      [id, name, slug, text(data.description, 300), text(data.guidelines, 3000), image(data.cover), text(data.icon, 8), /^#[0-9a-f]{6}$/i.test(data.accent) ? data.accent : "#be123c", !!data.active, !!data.submissions, !!data.homepage, Math.round(Number(data.sort) || 100), text(data.seo_title, 120), text(data.seo_description, 200), context.userId],
    );
    await run(`insert into franchise_audit (actor, action, target) values ($1, 'save_franchise', $2)`, [context.userId, id]);
    return { ok: true };
  });

/**
 * Saves a franchise story for a signed-in author or staff member. Shared by the franchise desk
 * and the article composers, so every route applies the same rules.
 */
async function saveFranchiseStoryImpl(userId: string, data: any) {
    const { run, admin, reviewer } = await who(userId);
    if (!reviewer && !(await policy(run)).authorsCanCreate) {
      throw new Error("Franchise stories are closed to authors right now. Your editor can reopen them.");
    }
    const title = text(data.title, 180), dek = text(data.dek, 300), body = text(data.body, 60000);
    if (title.length < 8 || body.length < 200) throw new Error("Add a headline (8+ characters) and a story of at least 200 characters.");
    const [f] = await run(`select active, submissions, archived from franchises where id = $1`, [data.franchise_id]);
    if (!f || (!admin && !(f.active && f.submissions && !f.archived))) throw new Error("That franchise is not accepting stories. Choose another or contact an editor.");
    const when = data.intent === "schedule" ? Date.parse(data.publish_at) : NaN;
    if (data.intent === "schedule" && (!admin || !(when > Date.now()))) throw new Error("Choose a future date and time.");
    const status = data.intent === "draft" || data.intent === "schedule" ? "draft" : admin ? "approved" : "pending";
    const values = [data.franchise_id, title, dek, body, image(data.image), status, Math.max(1, Math.round(body.split(/\s+/).length / 220))];
    const { tenantIdForWrite } = await import("@/lib/tenant/scope.server");
    const tenant = tenantIdForWrite();
    let id = data.id as string;
    let slug = "";
    if (id) {
      const done = await run(
        `update articles set franchise_id=$1, title=$2, dek=$3, body=$4, franchise_image=$5, status=$6, minutes=$7, updated_at=now(), published_at = case when $6 = 'approved' then now() end
         where id=$8 and author_id=$9 and franchise_id is not null and status in ('draft','revision','rejected') returning id`,
        [...values, id, userId],
      );
      if (!done.length) throw new Error("This story can no longer be edited.");
    } else {
      const [{ n }] = await run(`select count(*)::int as n from articles where author_id = $1 and created_at > now() - interval '1 hour'`, [userId]);
      if (!admin && n >= 10) throw new Error("Too many stories in one hour. Try again later.");
      id = crypto.randomUUID();
      slug = slugify(title) + "-" + id.slice(0, 6);
      await run(
        `insert into articles (franchise_id,title,dek,body,franchise_image,status,minutes,id,author_id,slug,category,published_at,tenant_id)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'culture', case when $6 = 'approved' then now() end, $11)`,
        [...values, id, userId, slug, tenant],
      );
    }
    await run(`update articles set franchise_publish_at = $2 where id = $1`, [id, data.intent === "schedule" ? new Date(when) : null]);
    await run(`insert into franchise_audit (actor, action, target) values ($1, $2, $3)`, [userId, "story_" + status, id]);
    if (!slug) {
      const [row] = await run(`select slug from articles where id = $1`, [id]);
      slug = String(row?.slug || "");
    }
    return { id, status, slug };
}

export const franchiseStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: any) => d)
  .handler(async ({ data, context }) => saveFranchiseStory(String((context as any)?.userId || ""), data));

export const franchiseReviewFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; decision: "approved" | "revision" | "rejected"; note?: string }) => d)
  .handler(async ({ data, context }) => {
    const { run, reviewer } = await who(context.userId);
    if (!reviewer) throw new Error("Only editors and admins can review.");
    if (!["approved", "revision", "rejected"].includes(data.decision)) throw new Error("Unknown decision.");
    const note = text(data.note, 1000);
    if (data.decision === "revision" && !note) throw new Error("Tell the author what to change.");
    const done = await run(
      `update articles set status=$1, editor_note=$2, editor_id=$3, monetized = ($1 = 'approved'), reviewed_at=now(), updated_at=now(), published_at = case when $1 = 'approved' then now() end where id=$4 and franchise_id is not null and status='pending' returning id`,
      [data.decision, note, context.userId, data.id],
    );
    if (!done.length) throw new Error("This story is no longer waiting for review.");
    await run(`insert into franchise_audit (actor, action, target, note) values ($1, $2, $3, $4)`, [context.userId, "review_" + data.decision, data.id, note]);
    if (data.decision === "approved") {
      try {
        await (await import("./store.server")).payFranchisePost(data.id);
      } catch (err) {
        console.error("franchise payout failed for", data.id, err);
      }
    }
    return { ok: true };
  });

export const franchiseArchiveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; archived: boolean }) => d)
  .handler(async ({ data, context }) => {
    const { run, admin } = await who(context.userId);
    if (!admin) throw new Error("Only admins archive franchises.");
    await run(`update franchises set archived = $2, updated_at = now() where id = $1`, [data.id, !!data.archived]);
    await run(`insert into franchise_audit (actor, action, target) values ($1, $2, $3)`, [context.userId, data.archived ? "archive" : "restore", data.id]);
    return { ok: true };
  });

const POLL = `select p.id, p.question, p.yes_label, p.no_label,
  (select count(*) from franchise_votes v where v.poll_id = p.id and v.choice = 1)::int as yes,
  (select count(*) from franchise_votes v where v.poll_id = p.id and v.choice = 2)::int as no
  from franchise_polls p where p.active order by p.created_at desc limit 1`;

export const debateFn = createServerFn({ method: "POST" }).handler(async () => (await (await db())(POLL))[0] || null);

export const debateVoteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; choice: number }) => d)
  .handler(async ({ data, context }) => {
    const { run } = await who(context.userId);
    const [open] = await run(`select id from franchise_polls where id = $1 and active`, [data.id]);
    if (!open || ![1, 2].includes(data.choice)) throw new Error("This debate is closed.");
    await run(`insert into franchise_votes (poll_id, user_id, choice) values ($1, $2, $3) on conflict do nothing`, [data.id, context.userId, data.choice]);
    return (await run(POLL))[0];
  });

export const debateSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { question: string; yes: string; no: string }) => d)
  .handler(async ({ data, context }) => {
    const { run, admin } = await who(context.userId);
    if (!admin) throw new Error("Only admins start debates.");
    const q = text(data.question, 200);
    await run(`update franchise_polls set active = false where active`);
    if (q) await run(`insert into franchise_polls (id, question, yes_label, no_label) values ($1, $2, $3, $4)`, [crypto.randomUUID(), q, text(data.yes, 80) || "Yes", text(data.no, 80) || "No"]);
    return { ok: true };
  });

const KINDS = ["post", "view", "like", "comment", "share"] as const;

/** Normal and franchise rewards side by side. Unset franchise rates are double the normal rate. */
async function rateRows(run: Awaited<ReturnType<typeof db>>): Promise<{ kind: string; normal: number; franchise: number }[]> {
  const s = (await run(`select * from site_settings where id = 1`))[0] ?? {};
  const r = (await run(`select * from franchise_rates where id = 1`))[0] ?? {};
  return KINDS.map((kind) => {
    const normal = Number(s?.[`rate_${kind}_cents`] || 0);
    return { kind, normal, franchise: Math.max(normal, Number(r?.[kind] ?? normal * 2)) };
  });
}

export const franchiseRatesFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { run, admin, reviewer } = await who(context.userId);
    const p = await policy(run);
    const visible = reviewer || p.showRatesToAuthors;
    return {
      admin,
      ratesHidden: !visible,
      policy: { showRatesToAuthors: p.showRatesToAuthors, authorsCanCreate: p.authorsCanCreate },
      rows: visible ? await rateRows(run) : [],
    };
  });

export const franchiseRatesSaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: Record<string, number>) => d)
  .handler(async ({ data, context }) => {
    const { run, admin } = await who(context.userId);
    if (!admin) throw new Error("Only admins set rates.");
    const current = await rateRows(run);
    const values = current.map(({ kind, normal }) => {
      const v = Math.round(Number(data[kind]));
      if (!Number.isFinite(v) || v < normal || v > 10_000_000) throw new Error(`The franchise ${kind} rate cannot be below the normal rate.`);
      return v;
    });
    await run(
      `insert into franchise_rates (id, post, view, "like", comment, share) values (1, $1, $2, $3, $4, $5)
       on conflict (id) do update set post=$1, view=$2, "like"=$3, comment=$4, share=$5, updated_at=now()`,
      values,
    );
    await run(`insert into franchise_audit (actor, action, target, note) values ($1, 'rates', 'franchise', $2)`, [context.userId, values.join(",")]);
    return { admin, rows: await rateRows(run) };
  });

/** Every active franchise, for the "View all franchises" page. Public and not personalised. */
export const listAllFranchisesFn = createServerFn({ method: "GET" }).handler(async () => {
  const run = await db();
  return run(
    `select name, slug, description, cover, icon, accent from franchises where active and not archived order by sort, name`,
  );
});

/** Franchises the signed-in person may write for: every active one for staff, submission-open ones for authors. */
export const franchiseOptionsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { run, admin, reviewer } = await who(String((context as any)?.userId || ""));
    if (!reviewer && !(await policy(run)).authorsCanCreate) return [];
    const rows = await run(
      `select id, name, slug, icon, accent, description, guidelines, submissions from franchises where active and not archived order by sort, name`,
    );
    return rows
      .filter((f: any) => admin || f.submissions)
      .map((f: any) => ({ id: f.id, name: f.name, slug: f.slug, icon: f.icon || "", accent: f.accent || "#be123c", description: f.description || "", guidelines: f.guidelines || "" }));
  });

/**
 * The signed-in author's franchise performance: the current reward rates, every franchise
 * story with its reads, likes, comments, shares and earnings, and the totals by franchise.
 * Only the caller's own stories are returned.
 */
export const authorFranchiseStatsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = String((context as any)?.userId || "");
    if (!userId) throw new Error("Sign in required.");
    const { run, reviewer } = await who(userId);
    const p = await policy(run);
    const rates = reviewer || p.showRatesToAuthors ? await rateRows(run) : [];
    const rows: any[] = await run(
      `select a.id, a.title, a.slug, a.status, a.published_at, a.created_at, f.id as franchise_id, f.name as franchise, f.accent,
        coalesce(a.views, 0)::int as views,
        coalesce(a.shares, 0)::int as shares,
        (select count(*)::int from likes l where l.article_id = a.id) as likes,
        (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
        coalesce((select sum(e.amount_cents) from earnings e where e.article_id = a.id and e.user_id = $1), 0)::int as earned_cents
      from articles a join franchises f on f.id = a.franchise_id
      where a.author_id = $1
      order by coalesce(a.published_at, a.created_at) desc
      limit 300`,
      [userId],
    );

    const stories = rows.map((r) => ({
      id: String(r.id),
      title: String(r.title || ""),
      slug: String(r.slug || ""),
      status: String(r.status || ""),
      publishedAt: r.published_at ? new Date(r.published_at).toISOString() : "",
      franchiseId: String(r.franchise_id || ""),
      franchise: String(r.franchise || ""),
      accent: String(r.accent || "#be123c"),
      views: Number(r.views) || 0,
      shares: Number(r.shares) || 0,
      likes: Number(r.likes) || 0,
      comments: Number(r.comments) || 0,
      earnedCents: Number(r.earned_cents) || 0,
    }));

    const sum = (list: typeof stories, pick: (s: (typeof stories)[number]) => number) => list.reduce((t, s) => t + pick(s), 0);
    const byFranchise = [...new Map(stories.map((s) => [s.franchiseId, s.franchise])).entries()].map(([franchiseId, name]) => {
      const mine = stories.filter((s) => s.franchiseId === franchiseId);
      return {
        franchiseId,
        franchise: name,
        accent: mine[0]?.accent || "#be123c",
        stories: mine.length,
        published: mine.filter((s) => s.status === "approved").length,
        views: sum(mine, (s) => s.views),
        likes: sum(mine, (s) => s.likes),
        earnedCents: sum(mine, (s) => s.earnedCents),
      };
    }).sort((a, b) => b.views - a.views);

    return {
      rates,
      policy: { showRatesToAuthors: p.showRatesToAuthors, authorsCanCreate: p.authorsCanCreate },
      totals: {
        stories: stories.length,
        published: stories.filter((s) => s.status === "approved").length,
        inReview: stories.filter((s) => ["pending", "revision"].includes(s.status)).length,
        views: sum(stories, (s) => s.views),
        likes: sum(stories, (s) => s.likes),
        comments: sum(stories, (s) => s.comments),
        shares: sum(stories, (s) => s.shares),
        earnedCents: sum(stories, (s) => s.earnedCents),
      },
      byFranchise,
      stories,
    };
  });

/** What the signed-in person may see of franchises: used to hide disabled features on author pages. */
export const franchisePolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const { run, reviewer } = await who(String((context as any)?.userId || ""));
    const p = await policy(run);
    return { showRatesToAuthors: reviewer || p.showRatesToAuthors, authorsCanCreate: reviewer || p.authorsCanCreate, isStaff: reviewer };
  });

/** Admins switch the author-facing options on or off. Turning one off hides it from authors at once. */
export const franchisePolicySaveFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { showRatesToAuthors: boolean; authorsCanCreate: boolean }) => d)
  .handler(async ({ data, context }) => {
    const { run, admin } = await who(String((context as any)?.userId || ""));
    if (!admin) throw new Error("Only admins change these settings.");
    const show = data.showRatesToAuthors !== false;
    const create = data.authorsCanCreate !== false;
    await run(
      `insert into franchise_rates (id, show_to_authors, authors_can_create) values (1, $1, $2)
       on conflict (id) do update set show_to_authors = excluded.show_to_authors, authors_can_create = excluded.authors_can_create, updated_at = now()`,
      [show, create],
    );
    return { showRatesToAuthors: show, authorsCanCreate: create };
  });

export const saveFranchiseStory = createServerOnlyFn(saveFranchiseStoryImpl);
