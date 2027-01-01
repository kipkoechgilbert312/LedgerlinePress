/**
 * Varient parity features: quizzes, events, galleries, audio, widgets,
 * nav builder, badges, email blacklist, author applications, pay-per-post,
 * bulk CSV import, AI writer scaffold, Google News feed, i18n helpers.
 */
import { getSql } from "@/lib/db";
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { requireRole } from "@/lib/auth/staff-guard.server";

const DESK = ["admin", "super_admin", "editor"];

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
function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120) || "item";
}

// ── Quizzes ────────────────────────────────────────────────────────

export type QuizQuestion = {
  id: string;
  text: string;
  options: { id: string; label: string; correct?: boolean; scores?: Record<string, number> }[];
  explanation?: string;
};

export type QuizResult = {
  id: string;
  title: string;
  description: string;
  minScore?: number;
  maxScore?: number;
  trait?: string;
};

export type Quiz = {
  id: string;
  title: string;
  slug: string;
  description: string;
  quizType: "trivia" | "personality";
  questions: QuizQuestion[];
  results: QuizResult[];
  coverImage: string;
  status: string;
  authorId: string;
  views: number;
  plays: number;
  publishedAt: string;
};

function mapQuiz(r: Record<string, any>): Quiz {
  let questions: QuizQuestion[] = [];
  let results: QuizResult[] = [];
  try {
    questions = typeof r.questions_json === "string" ? JSON.parse(r.questions_json) : (r.questions_json as QuizQuestion[]) || [];
  } catch {
    questions = [];
  }
  try {
    results = typeof r.results_json === "string" ? JSON.parse(r.results_json) : (r.results_json as QuizResult[]) || [];
  } catch {
    results = [];
  }
  return {
    id: text(r.id),
    title: text(r.title),
    slug: text(r.slug),
    description: text(r.description),
    quizType: text(r.quiz_type) === "personality" ? "personality" : "trivia",
    questions,
    results,
    coverImage: text(r.cover_image),
    status: text(r.status),
    authorId: text(r.author_id),
    views: num(r.views),
    plays: num(r.plays),
    publishedAt: text(r.published_at),
  };
}

export async function listQuizzes(publishedOnly = true) {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql`select * from quizzes where status = 'published' order by published_at desc nulls last limit 50`
    : await sql`select * from quizzes order by created_at desc limit 100`;
  return rows.map((r: Record<string, any>) => mapQuiz(r));
}

export async function getQuizBySlug(slug: string) {
  const sql = await getSql();
  const rows = await sql`select * from quizzes where slug = ${slug} limit 1`;
  if (!rows[0]) return null;
  return mapQuiz(rows[0] as Record<string, any>);
}

export async function saveQuiz(input: {
  id?: string;
  title: string;
  slug?: string;
  description: string;
  quizType: "trivia" | "personality";
  questions: QuizQuestion[];
  results: QuizResult[];
  coverImage?: string;
  status: string;
  authorId?: string;
}) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  const title = input.title.trim().slice(0, 200);
  if (title.length < 3) throw new Error("Quiz title too short.");
  let slug = (input.slug || slugify(title)).slice(0, 120);
  const existing = await sql`select id from quizzes where slug = ${slug} and id <> ${id} limit 1`;
  if (existing[0]) slug = `${slug}-${id.slice(0, 6)}`;
  const publishedAt = input.status === "published" ? new Date().toISOString() : null;
  await sql`
    insert into quizzes (id, title, slug, description, quiz_type, questions_json, results_json, cover_image, status, author_id, published_at)
    values (
      ${id}, ${title}, ${slug}, ${input.description.slice(0, 2000)}, ${input.quizType},
      ${JSON.stringify(input.questions || [])}::jsonb,
      ${JSON.stringify(input.results || [])}::jsonb,
      ${(input.coverImage || "").slice(0, 500)}, ${input.status}, ${input.authorId || null},
      ${publishedAt}
    )
    on conflict (id) do update set
      title = excluded.title,
      slug = excluded.slug,
      description = excluded.description,
      quiz_type = excluded.quiz_type,
      questions_json = excluded.questions_json,
      results_json = excluded.results_json,
      cover_image = excluded.cover_image,
      status = excluded.status,
      published_at = coalesce(quizzes.published_at, excluded.published_at)
  `;
  return { id, slug };
}

export async function submitQuizAttempt(input: {
  quizId: string;
  voterKey: string;
  answers: Record<string, string>;
}) {
  const quiz = await (async () => {
    const sql = await getSql();
    const rows = await sql`select * from quizzes where id = ${input.quizId} limit 1`;
    return rows[0] ? mapQuiz(rows[0] as Record<string, any>) : null;
  })();
  if (!quiz || quiz.status !== "published") throw new Error("Quiz not found.");

  let score = 0;
  let resultId = "";

  if (quiz.quizType === "trivia") {
    for (const q of quiz.questions) {
      const chosen = input.answers[q.id];
      const correct = q.options.find((o) => o.correct);
      if (correct && chosen === correct.id) score += 1;
    }
    const total = quiz.questions.length || 1;
    const pct = Math.round((score / total) * 100);
    const match = quiz.results.find(
      (r) => (r.minScore ?? 0) <= pct && pct <= (r.maxScore ?? 100),
    );
    resultId = match?.id || "";
  } else {
    const traitScores: Record<string, number> = {};
    for (const q of quiz.questions) {
      const chosen = input.answers[q.id];
      const opt = q.options.find((o) => o.id === chosen);
      if (opt?.scores) {
        for (const [trait, n] of Object.entries(opt.scores)) {
          traitScores[trait] = (traitScores[trait] || 0) + Number(n || 0);
        }
      }
    }
    let best = "";
    let bestN = -Infinity;
    for (const [t, n] of Object.entries(traitScores)) {
      if (n > bestN) {
        bestN = n;
        best = t;
      }
    }
    score = bestN;
    const match = quiz.results.find((r) => r.trait === best) || quiz.results[0];
    resultId = match?.id || "";
  }

  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into quiz_attempts (id, quiz_id, voter_key, answers_json, score, result_id)
    values (${id}, ${input.quizId}, ${input.voterKey.slice(0, 120)}, ${JSON.stringify(input.answers)}::jsonb, ${score}, ${resultId})
  `;
  await sql`update quizzes set plays = plays + 1 where id = ${input.quizId}`;

  const result = quiz.results.find((r) => r.id === resultId) || null;
  return { score, resultId, result, totalQuestions: quiz.questions.length };
}

// ── Events ─────────────────────────────────────────────────────────

export type EventItem = {
  id: string;
  title: string;
  slug: string;
  description: string;
  body: string;
  coverImage: string;
  locationName: string;
  locationAddress: string;
  latitude: number | null;
  longitude: number | null;
  startsAt: string;
  endsAt: string;
  registrationUrl: string;
  registrationLabel: string;
  isOnline: boolean;
  status: string;
  authorId: string;
  publishedAt: string;
};

function mapEvent(r: Record<string, any>): EventItem {
  return {
    id: text(r.id),
    title: text(r.title),
    slug: text(r.slug),
    description: text(r.description),
    body: text(r.body),
    coverImage: text(r.cover_image),
    locationName: text(r.location_name),
    locationAddress: text(r.location_address),
    latitude: r.latitude != null ? num(r.latitude) : null,
    longitude: r.longitude != null ? num(r.longitude) : null,
    startsAt: text(r.starts_at),
    endsAt: text(r.ends_at),
    registrationUrl: text(r.registration_url),
    registrationLabel: text(r.registration_label) || "Register",
    isOnline: flag(r.is_online),
    status: text(r.status),
    authorId: text(r.author_id),
    publishedAt: text(r.published_at),
  };
}

export async function listEvents(publishedOnly = true) {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql`select * from events where status = 'published' order by starts_at asc limit 50`
    : await sql`select * from events order by starts_at desc limit 100`;
  return rows.map((r: Record<string, any>) => mapEvent(r));
}

export async function getEventBySlug(slug: string) {
  const sql = await getSql();
  const rows = await sql`select * from events where slug = ${slug} limit 1`;
  if (!rows[0]) return null;
  return mapEvent(rows[0] as Record<string, any>);
}

export async function saveEvent(input: Partial<EventItem> & { title: string; startsAt: string }) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  const title = input.title.trim().slice(0, 200);
  if (title.length < 3) throw new Error("Event title too short.");
  let slug = (input.slug || slugify(title)).slice(0, 120);
  const clash = await sql`select id from events where slug = ${slug} and id <> ${id} limit 1`;
  if (clash[0]) slug = `${slug}-${id.slice(0, 6)}`;
  const publishedAt = input.status === "published" ? new Date().toISOString() : null;
  await sql`
    insert into events (
      id, title, slug, description, body, cover_image, location_name, location_address,
      latitude, longitude, starts_at, ends_at, registration_url, registration_label,
      is_online, status, author_id, published_at
    ) values (
      ${id}, ${title}, ${slug}, ${(input.description || "").slice(0, 2000)}, ${(input.body || "").slice(0, 50000)},
      ${(input.coverImage || "").slice(0, 500)}, ${(input.locationName || "").slice(0, 200)},
      ${(input.locationAddress || "").slice(0, 400)},
      ${input.latitude ?? null}, ${input.longitude ?? null},
      ${input.startsAt}, ${input.endsAt || null},
      ${(input.registrationUrl || "").slice(0, 500)}, ${(input.registrationLabel || "Register").slice(0, 80)},
      ${Boolean(input.isOnline)}, ${input.status || "draft"}, ${input.authorId || null}, ${publishedAt}
    )
    on conflict (id) do update set
      title = excluded.title, slug = excluded.slug, description = excluded.description,
      body = excluded.body, cover_image = excluded.cover_image,
      location_name = excluded.location_name, location_address = excluded.location_address,
      latitude = excluded.latitude, longitude = excluded.longitude,
      starts_at = excluded.starts_at, ends_at = excluded.ends_at,
      registration_url = excluded.registration_url, registration_label = excluded.registration_label,
      is_online = excluded.is_online, status = excluded.status,
      published_at = coalesce(events.published_at, excluded.published_at)
  `;
  return { id, slug };
}

// ── Galleries ──────────────────────────────────────────────────────

export type GalleryItem = {
  id: string;
  imageUrl: string;
  caption: string;
  altText: string;
  sortOrder: number;
};

export type Gallery = {
  id: string;
  title: string;
  slug: string;
  description: string;
  coverImage: string;
  status: string;
  authorId: string;
  publishedAt: string;
  items: GalleryItem[];
};

export async function listGalleries(publishedOnly = true) {
  const sql = await getSql();
  const rows = publishedOnly
    ? await sql`select * from galleries where status = 'published' order by published_at desc nulls last limit 50`
    : await sql`select * from galleries order by created_at desc limit 100`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    title: text(r.title),
    slug: text(r.slug),
    description: text(r.description),
    coverImage: text(r.cover_image),
    status: text(r.status),
    authorId: text(r.author_id),
    publishedAt: text(r.published_at),
    items: [] as GalleryItem[],
  }));
}

export async function getGalleryBySlug(slug: string): Promise<Gallery | null> {
  const sql = await getSql();
  const rows = await sql`select * from galleries where slug = ${slug} limit 1`;
  if (!rows[0]) return null;
  const g = rows[0] as Record<string, any>;
  const items = await sql`
    select * from gallery_items where gallery_id = ${text(g.id)} order by sort_order asc, created_at asc
  `;
  return {
    id: text(g.id),
    title: text(g.title),
    slug: text(g.slug),
    description: text(g.description),
    coverImage: text(g.cover_image),
    status: text(g.status),
    authorId: text(g.author_id),
    publishedAt: text(g.published_at),
    items: items.map((it: Record<string, any>) => ({
      id: text(it.id),
      imageUrl: text(it.image_url),
      caption: text(it.caption),
      altText: text(it.alt_text),
      sortOrder: num(it.sort_order),
    })),
  };
}

export async function saveGallery(input: {
  id?: string;
  title: string;
  slug?: string;
  description?: string;
  coverImage?: string;
  status?: string;
  authorId?: string;
  items?: { id?: string; imageUrl: string; caption?: string; altText?: string; sortOrder?: number }[];
}) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  const title = input.title.trim().slice(0, 200);
  if (title.length < 2) throw new Error("Gallery title too short.");
  let slug = (input.slug || slugify(title)).slice(0, 120);
  const clash = await sql`select id from galleries where slug = ${slug} and id <> ${id} limit 1`;
  if (clash[0]) slug = `${slug}-${id.slice(0, 6)}`;
  const publishedAt = input.status === "published" ? new Date().toISOString() : null;
  await sql`
    insert into galleries (id, title, slug, description, cover_image, status, author_id, published_at)
    values (
      ${id}, ${title}, ${slug}, ${(input.description || "").slice(0, 2000)},
      ${(input.coverImage || "").slice(0, 500)}, ${input.status || "draft"},
      ${input.authorId || null}, ${publishedAt}
    )
    on conflict (id) do update set
      title = excluded.title, slug = excluded.slug, description = excluded.description,
      cover_image = excluded.cover_image, status = excluded.status,
      published_at = coalesce(galleries.published_at, excluded.published_at)
  `;
  if (input.items) {
    await sql`delete from gallery_items where gallery_id = ${id}`;
    let order = 0;
    for (const it of input.items) {
      if (!it.imageUrl?.trim()) continue;
      await sql`
        insert into gallery_items (id, gallery_id, image_url, caption, alt_text, sort_order)
        values (
          ${it.id || crypto.randomUUID()}, ${id}, ${it.imageUrl.slice(0, 500)},
          ${(it.caption || "").slice(0, 500)}, ${(it.altText || "").slice(0, 200)}, ${it.sortOrder ?? order}
        )
      `;
      order += 1;
    }
  }
  return { id, slug };
}

// ── Widgets ────────────────────────────────────────────────────────

export type SiteWidget = {
  id: string;
  title: string;
  widgetType: string;
  htmlContent: string;
  config: Record<string, any>;
  placement: string;
  sortOrder: number;
  active: boolean;
};

export async function listWidgets(placement?: string) {
  const sql = await getSql();
  const rows = placement
    ? await sql`select * from site_widgets where active = true and placement = ${placement} order by sort_order asc`
    : await sql`select * from site_widgets order by placement, sort_order asc`;
  return rows.map((r: Record<string, any>) => {
    let config: Record<string, any> = {};
    try {
      config = typeof r.config_json === "string" ? JSON.parse(r.config_json) : (r.config_json as Record<string, any>) || {};
    } catch {
      config = {};
    }
    return {
      id: text(r.id),
      title: text(r.title),
      widgetType: text(r.widget_type),
      htmlContent: text(r.html_content),
      config,
      placement: text(r.placement),
      sortOrder: num(r.sort_order),
      active: flag(r.active),
    } satisfies SiteWidget;
  });
}

export async function saveWidget(input: Partial<SiteWidget> & { title?: string }) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  await sql`
    insert into site_widgets (id, title, widget_type, html_content, config_json, placement, sort_order, active)
    values (
      ${id}, ${(input.title || "").slice(0, 120)}, ${input.widgetType || "html"},
      ${input.htmlContent || ""}, ${JSON.stringify(input.config || {})}::jsonb,
      ${input.placement || "sidebar"}, ${input.sortOrder ?? 0}, ${input.active !== false}
    )
    on conflict (id) do update set
      title = excluded.title, widget_type = excluded.widget_type,
      html_content = excluded.html_content, config_json = excluded.config_json,
      placement = excluded.placement, sort_order = excluded.sort_order, active = excluded.active
  `;
  return id;
}

export async function deleteWidget(id: string) {
  const sql = await getSql();
  await sql`delete from site_widgets where id = ${id}`;
}

// ── Navigation ─────────────────────────────────────────────────────

export type NavItem = {
  id: string;
  label: string;
  href: string;
  parentId: string;
  sortOrder: number;
  openNewTab: boolean;
  isMega: boolean;
  megaHtml: string;
  active: boolean;
};

export async function listNavItems() {
  const sql = await getSql();
  const rows = await sql`select * from nav_items where active = true order by sort_order asc`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    label: text(r.label),
    href: text(r.href),
    parentId: text(r.parent_id),
    sortOrder: num(r.sort_order),
    openNewTab: flag(r.open_new_tab),
    isMega: flag(r.is_mega),
    megaHtml: text(r.mega_html),
    active: flag(r.active),
  })) satisfies NavItem[];
}

export async function saveNavItem(input: Partial<NavItem> & { label: string }) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  await sql`
    insert into nav_items (id, label, href, parent_id, sort_order, open_new_tab, is_mega, mega_html, active)
    values (
      ${id}, ${input.label.slice(0, 80)}, ${(input.href || "").slice(0, 500)},
      ${input.parentId || null}, ${input.sortOrder ?? 0},
      ${Boolean(input.openNewTab)}, ${Boolean(input.isMega)},
      ${input.megaHtml || ""}, ${input.active !== false}
    )
    on conflict (id) do update set
      label = excluded.label, href = excluded.href, parent_id = excluded.parent_id,
      sort_order = excluded.sort_order, open_new_tab = excluded.open_new_tab,
      is_mega = excluded.is_mega, mega_html = excluded.mega_html, active = excluded.active
  `;
  return id;
}

export async function deleteNavItem(id: string) {
  const sql = await getSql();
  await sql`delete from nav_items where id = ${id}`;
}

// ── Badges ─────────────────────────────────────────────────────────

export async function listBadges() {
  const sql = await getSql();
  const rows = await sql`select * from badges where active = true order by name`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    name: text(r.name),
    description: text(r.description),
    icon: text(r.icon),
    color: text(r.color),
    roleMatch: text(r.role_match),
    planMatch: text(r.plan_match),
    active: flag(r.active),
  }));
}

export async function saveBadge(input: {
  id?: string;
  name: string;
  description?: string;
  icon?: string;
  color?: string;
  roleMatch?: string;
  planMatch?: string;
  active?: boolean;
}) {
  const sql = await getSql();
  const id = input.id || crypto.randomUUID();
  await sql`
    insert into badges (id, name, description, icon, color, role_match, plan_match, active)
    values (
      ${id}, ${input.name.slice(0, 80)}, ${(input.description || "").slice(0, 300)},
      ${(input.icon || "★").slice(0, 16)}, ${(input.color || "#8B0000").slice(0, 20)},
      ${(input.roleMatch || "").slice(0, 40)}, ${(input.planMatch || "").slice(0, 40)},
      ${input.active !== false}
    )
    on conflict (id) do update set
      name = excluded.name, description = excluded.description, icon = excluded.icon,
      color = excluded.color, role_match = excluded.role_match, plan_match = excluded.plan_match,
      active = excluded.active
  `;
  return id;
}

export async function awardBadge(userId: string, badgeId: string) {
  const sql = await getSql();
  await sql`
    insert into user_badges (user_id, badge_id) values (${userId}, ${badgeId})
    on conflict do nothing
  `;
}

export async function userBadges(userId: string) {
  const sql = await getSql();
  const rows = await sql`
    select b.* from user_badges ub
    join badges b on b.id = ub.badge_id
    where ub.user_id = ${userId} and b.active = true
  `;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    name: text(r.name),
    icon: text(r.icon),
    color: text(r.color),
  }));
}

// ── Email blacklist ────────────────────────────────────────────────

export async function listEmailBlacklist() {
  const sql = await getSql();
  const rows = await sql`select * from email_blacklist order by created_at desc limit 500`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    emailOrDomain: text(r.email_or_domain),
    reason: text(r.reason),
    createdAt: text(r.created_at),
  }));
}

export async function addEmailBlacklist(emailOrDomain: string, reason = "", createdBy?: string) {
  const sql = await getSql();
  const val = emailOrDomain.trim().toLowerCase().slice(0, 200);
  if (!val) throw new Error("Email or domain required.");
  const id = crypto.randomUUID();
  await sql`
    insert into email_blacklist (id, email_or_domain, reason, created_by)
    values (${id}, ${val}, ${reason.slice(0, 300)}, ${createdBy || null})
    on conflict (email_or_domain) do update set reason = excluded.reason
  `;
  return id;
}

export async function removeEmailBlacklist(id: string) {
  const sql = await getSql();
  await sql`delete from email_blacklist where id = ${id}`;
}

export async function isEmailBlacklisted(email: string) {
  const sql = await getSql();
  const e = email.trim().toLowerCase();
  const domain = e.includes("@") ? e.split("@")[1] : "";
  const rows = await sql`
    select id from email_blacklist
    where email_or_domain = ${e} or email_or_domain = ${domain}
    limit 1
  `;
  return Boolean(rows[0]);
}

// ── Author applications ────────────────────────────────────────────

export async function submitAuthorApplication(input: {
  userId: string;
  displayName: string;
  bio: string;
  samplesUrl?: string;
  topics?: string;
}) {
  const sql = await getSql();
  const pending = await sql`
    select id from author_applications
    where user_id = ${input.userId} and status in ('pending','soft_rejected')
    limit 1
  `;
  if (pending[0]) throw new Error("You already have an open application.");
  const id = crypto.randomUUID();
  await sql`
    insert into author_applications (id, user_id, display_name, bio, samples_url, topics, status)
    values (
      ${id}, ${input.userId}, ${input.displayName.slice(0, 120)},
      ${input.bio.slice(0, 2000)}, ${(input.samplesUrl || "").slice(0, 500)},
      ${(input.topics || "").slice(0, 300)}, 'pending'
    )
  `;
  return id;
}

export async function listAuthorApplications(status?: string) {
  const sql = await getSql();
  const rows = status
    ? await sql`select * from author_applications where status = ${status} order by created_at desc limit 100`
    : await sql`select * from author_applications order by created_at desc limit 100`;
  return rows.map((r: Record<string, any>) => ({
    id: text(r.id),
    userId: text(r.user_id),
    displayName: text(r.display_name),
    bio: text(r.bio),
    samplesUrl: text(r.samples_url),
    topics: text(r.topics),
    status: text(r.status),
    adminNote: text(r.admin_note),
    reviewedBy: text(r.reviewed_by),
    reviewedAt: text(r.reviewed_at),
    createdAt: text(r.created_at),
  }));
}

export async function reviewAuthorApplication(input: {
  id: string;
  status: "approved" | "rejected" | "soft_rejected";
  adminNote?: string;
  reviewedBy?: string;
}) {
  const sql = await getSql();
  const rows = await sql`select * from author_applications where id = ${input.id} limit 1`;
  if (!rows[0]) throw new Error("Application not found.");
  const app = rows[0] as Record<string, any>;
  await sql`
    update author_applications set
      status = ${input.status},
      admin_note = ${(input.adminNote || "").slice(0, 1000)},
      reviewed_by = ${input.reviewedBy || null},
      reviewed_at = now(),
      updated_at = now()
    where id = ${input.id}
  `;
  if (input.status === "approved") {
    const userId = text(app.user_id);
    try {
      await sql`update profiles set role = 'author' where user_id = ${userId} and role in ('subscriber','member','user')`;
    } catch {
      try {
        await sql`update profiles set role = 'author' where id = ${userId}`;
      } catch {
        /* role column / id shape may vary */
      }
    }
  }
  return true;
}

// ── Pay-per-post ───────────────────────────────────────────────────

export async function hasPurchasedPost(userId: string, articleId: string) {
  const sql = await getSql();
  const rows = await sql`
    select id from post_purchases
    where user_id = ${userId} and article_id = ${articleId} and status = 'completed'
    limit 1
  `;
  return Boolean(rows[0]);
}

export async function recordPostPurchase(input: {
  articleId: string;
  userId: string;
  amount: number;
  currency?: string;
  provider?: string;
  providerRef?: string;
}) {
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into post_purchases (id, article_id, user_id, amount, currency, provider, provider_ref, status)
    values (
      ${id}, ${input.articleId}, ${input.userId}, ${input.amount},
      ${input.currency || "KES"}, ${input.provider || "manual"},
      ${input.providerRef || ""}, 'completed'
    )
    on conflict (article_id, user_id) do update set status = 'completed', amount = excluded.amount
  `;
  return id;
}

// ── Bulk CSV import ────────────────────────────────────────────────

export async function bulkImportArticles(
  csvText: string,
  createdBy?: string,
): Promise<{ jobId: string; success: number; errors: string[] }> {
  const sql = await getSql();
  const lines = splitCsvRows(csvText).filter((l) => l.trim());
  if (!createdBy) throw new Error("Sign in required.");
  if (lines.length < 2) throw new Error("CSV needs a header row and at least one data row.");
  const header = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));
  const idx = (name: string) => header.indexOf(name);
  const titleI = idx("title");
  const bodyI = idx("body");
  const categoryI = idx("category");
  const dekI = idx("dek");
  const tagsI = idx("tags");
  if (titleI < 0 || bodyI < 0) throw new Error("CSV must include title and body columns.");

  const errors: string[] = [];
  let success = 0;
  const jobId = crypto.randomUUID();

  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvLine(lines[i]);
    const title = (cols[titleI] || "").trim();
    const body = (cols[bodyI] || "").trim();
    if (!title || !body) {
      errors.push(`Row ${i + 1}: missing title or body`);
      continue;
    }
    try {
      const id = crypto.randomUUID();
      const slug = `${slugify(title)}-${id.slice(0, 6)}`;
      const category = categoryI >= 0 ? (cols[categoryI] || "world").trim().slice(0, 80) : "world";
      const dek = dekI >= 0 ? (cols[dekI] || "").trim().slice(0, 500) : "";
      const tagsRaw = tagsI >= 0 ? (cols[tagsI] || "") : "";
      const tags = tagsRaw
        .split(/[|;]/)
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 20);
      await sql`
        insert into articles (
          id, author_id, title, slug, dek, body, category, status, tags, created_at
        ) values (
          ${id}, ${createdBy}, ${title.slice(0, 200)}, ${slug}, ${dek}, ${body.slice(0, 200000)},
          ${category}, 'draft', ${JSON.stringify(tags)}, now()
        )
      `;
      success += 1;
    } catch (e) {
      errors.push(`Row ${i + 1}: ${e instanceof Error ? e.message : "failed"}`);
    }
  }

  await sql`
    insert into bulk_import_jobs (id, filename, total_rows, success_count, error_count, errors_json, created_by)
    values (
      ${jobId}, 'upload.csv', ${lines.length - 1}, ${success}, ${errors.length},
      ${JSON.stringify(errors.slice(0, 50))}::jsonb, ${createdBy || null}
    )
  `;
  return { jobId, success, errors: errors.slice(0, 20) };
}

function splitCsvRows(input: string): string[] {
  const rows: string[] = [];
  let cur = "";
  let quoted = false;
  for (const c of input.replace(/\r/g, "")) {
    if (c === '"') quoted = !quoted;
    if (c === "\n" && !quoted) {
      rows.push(cur);
      cur = "";
    } else cur += c;
  }
  rows.push(cur);
  return rows;
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (inQ && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else inQ = !inQ;
    } else if (c === "," && !inQ) {
      out.push(cur);
      cur = "";
    } else cur += c;
  }
  out.push(cur);
  return out;
}

// ── AI writer scaffold ─────────────────────────────────────────────

export async function generateAiDraft(input: {
  prompt: string;
  mode?: "draft" | "rewrite" | "expand" | "headline";
  provider?: string;
  apiKey?: string;
  model?: string;
}): Promise<{ text: string; provider: string }> {
  const sql = await getSql();
  let settings: Record<string, any> = {};
  try {
    const rows = await sql`select ai_openai_key, ai_gemini_key, ai_provider, ai_model from site_settings where id = 1`;
    settings = (rows[0] as Record<string, any>) || {};
  } catch {
    /* settings may not have columns yet */
  }
  const provider = (input.provider || text(settings.ai_provider) || "openai").toLowerCase();
  const openaiKey = input.apiKey || text(settings.ai_openai_key) || process.env.OPENAI_API_KEY || "";
  const geminiKey = text(settings.ai_gemini_key) || process.env.GEMINI_API_KEY || "";
  const model = input.model || text(settings.ai_model) || "gpt-4o-mini";
  const mode = input.mode || "draft";
  const system =
    mode === "rewrite"
      ? "Rewrite the following news content for clarity and neutrality. Keep facts. Return markdown only."
      : mode === "expand"
        ? "Expand the following outline into a full news article in markdown."
        : mode === "headline"
          ? "Suggest 5 concise news headlines. Return as a markdown list."
          : "You are a professional news editor. Write a clear, neutral article in markdown based on the prompt.";

  if (provider === "gemini" && geminiKey) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: `${system}\n\n${input.prompt.slice(0, 8000)}` }] }],
      }),
    });
    if (!res.ok) throw new Error(`Gemini error ${res.status}`);
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const textOut = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return { text: textOut, provider: "gemini" };
  }

  if (!openaiKey) {
    throw new Error("No AI API key configured. Set OpenAI or Gemini key in LedgerlinePress → Settings → AI Writer.");
  }

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${openaiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: input.prompt.slice(0, 8000) },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error ${res.status}: ${err.slice(0, 200)}`);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return { text: data.choices?.[0]?.message?.content || "", provider: "openai" };
}

// ── Google News sitemap / feed ─────────────────────────────────────

export async function googleNewsSitemapXml(origin: string): Promise<string> {
  const sql = await getSql();
  const since = new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString();
  let rows: Record<string, any>[] = [];
  try {
    rows = (await sql`
      select title, slug, published_on, category
      from articles
      where status = 'published' and published_on >= ${since}
      order by published_on desc
      limit 1000
    `) as Record<string, any>[];
  } catch {
    try {
      rows = (await sql`
        select title, slug, published_at as published_on, category
        from articles
        where status = 'published' and published_at >= ${since}
        order by published_at desc
        limit 1000
      `) as Record<string, any>[];
    } catch {
      rows = [];
    }
  }

  const items = rows
    .map((r) => {
      const slug = text(r.slug);
      const title = escapeXml(text(r.title));
      const pub = text(r.published_on);
      const loc = `${origin.replace(/\/$/, "")}/story/${slug}`;
      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <news:news>
      <news:publication>
        <news:name>Ledgerline Press</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(pub)}</news:publication_date>
      <news:title>${title}</news:title>
    </news:news>
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${items}
</urlset>`;
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// ── i18n helpers ───────────────────────────────────────────────────

export async function getI18n(locale: string, keys?: string[]) {
  const sql = await getSql();
  const rows = keys?.length
    ? await sql`select key, value from i18n_strings where locale = ${locale} and key = any(${keys})`
    : await sql`select key, value from i18n_strings where locale = ${locale}`;
  const map: Record<string, string> = {};
  for (const r of rows as Record<string, any>[]) {
    map[text(r.key)] = text(r.value);
  }
  return map;
}

export async function setI18nString(locale: string, key: string, value: string) {
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into i18n_strings (id, locale, key, value)
    values (${id}, ${locale.slice(0, 12)}, ${key.slice(0, 120)}, ${value.slice(0, 4000)})
    on conflict (locale, key) do update set value = excluded.value
  `;
}

// ── Audio helper ───────────────────────────────────────────────────

export type AudioData = {
  url: string;
  title: string;
  durationSec: number;
  transcript: string;
  coverImage: string;
};

export const EMPTY_AUDIO: AudioData = {
  url: "",
  title: "",
  durationSec: 0,
  transcript: "",
  coverImage: "",
};

export function parseAudio(raw: unknown): AudioData {
  try {
    const v = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (!v || typeof v !== "object") return { ...EMPTY_AUDIO };
    const o = v as Record<string, any>;
    return {
      url: String(o.url || "").slice(0, 500),
      title: String(o.title || "").slice(0, 200),
      durationSec: Math.max(0, Number(o.durationSec) || 0),
      transcript: String(o.transcript || "").slice(0, 50000),
      coverImage: String(o.coverImage || "").slice(0, 500),
    };
  } catch {
    return { ...EMPTY_AUDIO };
  }
}

// ── Server functions (desk / public) ───────────────────────────────

export const listQuizzesFn = createServerFn({ method: "GET" })
  .validator((all?: boolean) => Boolean(all))
  .handler(({ data }) => listQuizzes(!data));

export const getQuizFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data }) => getQuizBySlug(data));

export const saveQuizFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Parameters<typeof saveQuiz>[0]) => input)
  .handler(async ({ context, data }) => {
    await requireRole(context, DESK);
    try {
      return { ok: true as const, ...(await saveQuiz(data)) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const submitQuizFn = createServerFn({ method: "POST" })
  .validator((input: { quizId: string; voterKey: string; answers: Record<string, string> }) => input)
  .handler(async ({ data }) => {
    try {
      return { ok: true as const, ...(await submitQuizAttempt(data)) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const listEventsFn = createServerFn({ method: "GET" })
  .validator((all?: boolean) => Boolean(all))
  .handler(({ data }) => listEvents(!data));

export const getEventFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data }) => getEventBySlug(data));

export const saveEventFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Parameters<typeof saveEvent>[0]) => input)
  .handler(async ({ context, data }) => {
    await requireRole(context, DESK);
    try {
      return { ok: true as const, ...(await saveEvent(data)) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const listGalleriesFn = createServerFn({ method: "GET" })
  .validator((all?: boolean) => Boolean(all))
  .handler(({ data }) => listGalleries(!data));

export const getGalleryFn = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(({ data }) => getGalleryBySlug(data));

export const saveGalleryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Parameters<typeof saveGallery>[0]) => input)
  .handler(async ({ context, data }) => {
    await requireRole(context, DESK);
    try {
      return { ok: true as const, ...(await saveGallery(data)) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const listWidgetsFn = createServerFn({ method: "GET" })
  .validator((placement?: string) => placement || "")
  .handler(({ data }) => listWidgets(data || undefined));

export const saveWidgetFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Parameters<typeof saveWidget>[0]) => input)
  .handler(async ({ context, data }) => {
    await requireRole(context);
    try {
      return { ok: true as const, id: await saveWidget(data) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const deleteWidgetFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((id: string) => id)
  .handler(async ({ context, data }) => {
    await requireRole(context);
    await deleteWidget(data);
    return { ok: true as const };
  });

export const listNavFn = createServerFn({ method: "GET" }).handler(() => listNavItems());

export const saveNavFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Parameters<typeof saveNavItem>[0]) => input)
  .handler(async ({ context, data }) => {
    await requireRole(context);
    try {
      return { ok: true as const, id: await saveNavItem(data) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const bulkImportFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { csv: string }) => input)
  .handler(async ({ data, context }) => {
    await requireRole(context, DESK);
    try {
      const userId = (context as { userId?: string })?.userId;
      return { ok: true as const, ...(await bulkImportArticles(data.csv, userId)) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Import failed" };
    }
  });

export const aiDraftFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { prompt: string; mode?: "draft" | "rewrite" | "expand" | "headline" }) => input)
  .handler(async ({ context, data }) => {
    await requireRole(context, DESK);
    try {
      return { ok: true as const, ...(await generateAiDraft(data)) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "AI failed" };
    }
  });

export const listAuthorAppsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireRole(context);
    return listAuthorApplications();
  });

export const submitAuthorAppFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { displayName: string; bio: string; samplesUrl?: string; topics?: string }) => input)
  .handler(async ({ data, context }) => {
    try {
      const userId = (context as { userId?: string })?.userId;
      if (!userId) return { ok: false as const, error: "Sign in required." };
      const id = await submitAuthorApplication({ ...data, userId });
      return { ok: true as const, id };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const reviewAuthorAppFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string; status: "approved" | "rejected" | "soft_rejected"; adminNote?: string }) => input)
  .handler(async ({ data, context }) => {
    await requireRole(context);
    try {
      const userId = (context as { userId?: string })?.userId;
      await reviewAuthorApplication({ ...data, reviewedBy: userId });
      return { ok: true as const };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const listBlacklistFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await requireRole(context);
    return listEmailBlacklist();
  });

export const addBlacklistFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { emailOrDomain: string; reason?: string }) => input)
  .handler(async ({ data, context }) => {
    await requireRole(context);
    try {
      const userId = (context as { userId?: string })?.userId;
      const id = await addEmailBlacklist(data.emailOrDomain, data.reason, userId);
      return { ok: true as const, id };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const saveBadgeFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: Parameters<typeof saveBadge>[0]) => input)
  .handler(async ({ context, data }) => {
    await requireRole(context);
    try {
      return { ok: true as const, id: await saveBadge(data) };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

export const listBadgesFn = createServerFn({ method: "GET" }).handler(() => listBadges());

export const recordPurchaseFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { articleId: string; amount: number; currency?: string; provider?: string }) => input)
  .handler(async ({ data, context }) => {
    try {
      // only an admin may record a purchase, after checking the money arrived
      const userId = await requireRole(context);
      const id = await recordPostPurchase({ ...data, userId });
      return { ok: true as const, id };
    } catch (e) {
      return { ok: false as const, error: e instanceof Error ? e.message : "Failed" };
    }
  });

/** Delete a Magazine desk item. Table names come only from this list. */
export const removeMagazineFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { kind: "quiz" | "event" | "gallery" | "nav" | "badge" | "block"; id: string }) => d)
  .handler(async ({ data, context }) => {
    await requireRole(context);
    const sql = await getSql();
    const { kind, id } = data;
    // events keep their bookings, so they are unpublished instead of deleted
    if (kind === "event") await sql`update events set status = 'draft' where id = ${id}`;
    else if (kind === "quiz") await sql`update quizzes set status = 'draft' where id = ${id}`;
    else if (kind === "gallery") await sql`update galleries set status = 'draft' where id = ${id}`;
    else if (kind === "nav") await sql`delete from nav_items where id = ${id}`;
    else if (kind === "badge") await sql`update badges set active = false where id = ${id}`;
    else if (kind === "block") await sql`delete from email_blacklist where id = ${id}`;
    return { ok: true as const };
  });

/** Everything the homepage shows from the Magazine desk. One failure never hides the rest. */
export const magazineHomeFn = createServerFn({ method: "GET" }).handler(async () => {
  const [quizzes, galleries, widgets, links, badges] = await Promise.all([
    listQuizzes(true).catch(() => []),
    listGalleries(true).catch(() => []),
    listWidgets().catch(() => []),
    listNavItems().catch(() => []),
    listBadges().catch(() => []),
  ]);
  return {
    quizzes: quizzes.slice(0, 6).map((q) => ({ id: q.id, title: q.title, slug: q.slug, count: q.questions.length })),
    galleries: galleries.slice(0, 8).map((g) => ({ id: g.id, title: g.title, slug: g.slug, cover: g.coverImage })),
    widgets: widgets.filter((w) => w.active),
    links: links.filter((l) => /^(\/(?!\/)|https:\/\/)/.test(l.href)),
    badges: badges.slice(0, 12).map((b) => ({ id: b.id, name: b.name, icon: b.icon, color: b.color })),
  };
});
