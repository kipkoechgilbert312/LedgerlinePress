/**
 * Author article submit/save — uses body + photos columns that exist on articles.
 * Never requires body_md (not present on all installs).
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";

/**
 * Saves an article written for a franchise through the franchise rules (headline, story length,
 * franchise accepting submissions, review or direct publish by role). Articles and franchise
 * stories share the same table, so editing keeps the same id.
 */
async function franchiseFromArticle(userId: string, data: any, intent: "draft" | "publish") {
  const photos = Array.isArray(data.photos) ? data.photos.map((x: unknown) => text(x)).filter(Boolean) : [];
  if (intent !== "draft" && photos.length < 1) {
    throw new Error("Attach at least one image before submitting. Every author post must include a photo for editorial review.");
  }
  const { saveFranchiseStory } = await import("./franchise");
  return saveFranchiseStory(userId, {
    id: text(data.id) || undefined,
    franchise_id: text(data.franchiseId),
    title: text(data.title),
    dek: text(data.dek),
    body: text(data.bodyHtml),
    image: text(data.coverUrl) || photos[0] || "",
    intent,
  });
}

function text(v: unknown) {
  return v == null ? "" : String(v);
}
function id() {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
}

function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || "story"
  );
}

async function q(sql: any, strings: TemplateStringsArray, ...values: any[]) {
  return sql(strings, ...values);
}

/** Persist story using progressive column fallbacks — no body_md dependency */
async function upsertAuthorArticle(
  sql: any,
  input: {
    articleId: string;
    slug: string;
    title: string;
    body: string;
    cover: string;
    status: string;
    userId: string;
    topic: string;
    photosJson: string;
    isUpdate: boolean;
  },
) {
  const { articleId, slug, title, body, cover, status, userId, topic, photosJson, isUpdate } = input;

  if (isUpdate) {
    // Prefer full update without body_md
    try {
      await sql`
        update articles set
          title = ${title},
          body = ${body},
          body_html = ${body},
          cover_url = ${cover},
          status = ${status},
          category = coalesce(nullif(${topic}, ''), category),
          photos = ${photosJson}::jsonb,
          updated_at = now()
        where id = ${articleId} and author_id = ${userId}
      `;
      return;
    } catch (e1: any) {
      const m = String(e1?.message || e1 || "");
      if (!/column|does not exist/i.test(m)) throw e1;
    }
    try {
      await sql`
        update articles set
          title = ${title},
          body = ${body},
          cover_url = ${cover},
          status = ${status},
          photos = ${photosJson}::jsonb,
          updated_at = now()
        where id = ${articleId} and author_id = ${userId}
      `;
      return;
    } catch (e2: any) {
      const m = String(e2?.message || e2 || "");
      if (!/column|does not exist/i.test(m)) throw e2;
    }
    try {
      await sql`
        update articles set
          title = ${title},
          body = ${body},
          cover_url = ${cover},
          status = ${status},
          updated_at = now()
        where id = ${articleId} and author_id = ${userId}
      `;
      return;
    } catch (e3: any) {
      throw new Error(text(e3?.message) || "Could not update article.");
    }
  }

  // INSERT paths — never reference body_md
  try {
    await sql`
      insert into articles (
        id, slug, title, dek, body, body_html, cover_url, status, author_id,
        category, photos, created_at, updated_at
      ) values (
        ${articleId}, ${slug}, ${title}, ${""}, ${body}, ${body}, ${cover}, ${status},
        ${userId}, ${topic || "news"}, ${photosJson}::jsonb, now(), now()
      )
    `;
    return;
  } catch (e1: any) {
    const m = String(e1?.message || e1 || "");
    if (!/column|does not exist|photos/i.test(m)) {
      // unique slug etc.
      if (/unique|duplicate/i.test(m)) {
        /* fall through try other shapes */
      } else {
        throw e1;
      }
    }
  }
  try {
    await sql`
      insert into articles (
        id, slug, title, body, cover_url, status, author_id, photos, created_at, updated_at
      ) values (
        ${articleId}, ${slug}, ${title}, ${body}, ${cover}, ${status}, ${userId},
        ${photosJson}::jsonb, now(), now()
      )
    `;
    return;
  } catch (e2: any) {
    const m = String(e2?.message || e2 || "");
    if (!/column|does not exist/i.test(m)) throw e2;
  }
  try {
    await sql`
      insert into articles (
        id, slug, title, body, cover_url, status, author_id, created_at, updated_at
      ) values (
        ${articleId}, ${slug}, ${title}, ${body}, ${cover}, ${status}, ${userId}, now(), now()
      )
    `;
    // best-effort photos update
    try {
      await sql`update articles set photos = ${photosJson}::jsonb where id = ${articleId}`;
    } catch {
      try {
        await sql`update articles set share_image = ${cover} where id = ${articleId}`;
      } catch {
        /* */
      }
    }
    return;
  } catch (e3: any) {
    throw new Error(text(e3?.message) || "Could not save article. Check database migrations.");
  }
}

export const authorSubmitArticleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      title: string;
      bodyHtml: string;
      photos?: string[];
      thumbMode?: string;
      topic?: string;
      status?: "draft" | "pending" | "review";
      id?: string;
      dek?: string;
      franchiseId?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = text((context as any)?.userId || (context as any)?.user?.id);
    if (!userId) throw new Error("Sign in required");
    if (text(data.franchiseId)) {
      return franchiseFromArticle(userId, data, text(data.status) === "draft" ? "draft" : "publish");
    }
    const statusIn = text(data.status) === "draft" ? "draft" : "pending";
    const { assertAuthorDailyLimit } = await import("./author-daily-limit.server");
    const quota =
      statusIn === "draft"
        ? { limit: null as number | null, used: 0, remaining: null as number | null }
        : await assertAuthorDailyLimit(userId);
    const title = text(data.title).trim().slice(0, 300);
    if (!title) throw new Error("Title required");
    const body = text(data.bodyHtml).slice(0, 200000);
    const photos = Array.isArray(data.photos) ? data.photos.map(text).filter(Boolean).slice(0, 6) : [];
    if (statusIn !== "draft" && photos.length < 1) {
      throw new Error(
        "Attach at least one image before submitting. Every author post must include a photo for editorial review.",
      );
    }
    const cover = photos[0] || "";
    const topic = text(data.topic).slice(0, 120);
    const sql = await getSql();
    const existingId = text(data.id);
    const photosJson = JSON.stringify(photos);

    if (existingId) {
      const rows = await sql`select id, author_id, status from articles where id = ${existingId} limit 1`;
      const row = rows?.[0];
      if (!row || text(row.author_id) !== userId) throw new Error("Story not found");
      const prev = text(row.status);
      if (!["draft", "rejected", "pending", "review", "revision"].includes(prev) && statusIn === "pending") {
        throw new Error("Only drafts or rejected posts can be resubmitted.");
      }
      await upsertAuthorArticle(sql, {
        articleId: existingId,
        slug: "",
        title,
        body,
        cover,
        status: statusIn,
        userId,
        topic,
        photosJson,
        isUpdate: true,
      });
      // Clear rejection note on resubmit
      if (statusIn === "pending") {
        try {
          await sql`update articles set editor_note = '' where id = ${existingId} and author_id = ${userId}`;
        } catch {
          /* */
        }
      }
      return {
        ok: true,
        id: existingId,
        status: statusIn,
        dailyLimit: quota.limit,
        dailyUsed: statusIn === "draft" ? quota.used : (quota.used || 0) + 1,
        dailyRemaining:
          quota.remaining == null ? null : Math.max(0, (quota.remaining || 1) - (statusIn === "draft" ? 0 : 1)),
      };
    }

    const articleId = id();
    const slug = `${slugify(title)}-${articleId.slice(0, 6)}`;
    await upsertAuthorArticle(sql, {
      articleId,
      slug,
      title,
      body,
      cover,
      status: statusIn,
      userId,
      topic,
      photosJson,
      isUpdate: false,
    });
    return {
      ok: true,
      id: articleId,
      status: statusIn,
      slug,
      dailyLimit: quota.limit,
      dailyUsed: statusIn === "draft" ? quota.used : (quota.used || 0) + 1,
      dailyRemaining:
        quota.remaining == null ? null : Math.max(0, (quota.remaining || 1) - (statusIn === "draft" ? 0 : 1)),
    };
  });

export const adminSaveArticleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      title: string;
      dek?: string;
      bodyHtml: string;
      photos?: string[];
      topic?: string;
      premium?: boolean;
      monetized?: boolean;
      status?: string;
      coverUrl?: string;
      franchiseId?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = text((context as any)?.userId || (context as any)?.user?.id);
    if (!userId) throw new Error("Sign in required");
    if (text(data.franchiseId)) {
      return franchiseFromArticle(userId, data, text(data.status) === "draft" ? "draft" : "publish");
    }
    const sql = await getSql();
    let isAdmin = false;
    try {
      const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
      const role = text(rows?.[0]?.role);
      isAdmin = ["admin", "super_admin", "superadmin", "editor", "staff"].includes(role);
    } catch {
      isAdmin = false;
    }
    if (!isAdmin) throw new Error("Admin only");

    const title = text(data.title).trim().slice(0, 300);
    const dek = text(data.dek).slice(0, 500);
    const body = text(data.bodyHtml).slice(0, 200000);
    const photos = Array.isArray(data.photos) ? data.photos.map(text).filter(Boolean).slice(0, 6) : [];
    const cover = text(data.coverUrl) || photos[0] || "";
    let status = ["draft", "review", "published", "pending", "approved"].includes(text(data.status))
      ? text(data.status)
      : "draft";
    if (status === "published") status = "approved";
    const photosJson = JSON.stringify(photos);
    const topic = text(data.topic).slice(0, 120);

    if (data.id) {
      try {
        await sql`
          update articles set
            title = ${title},
            dek = ${dek},
            body = ${body},
            body_html = ${body},
            cover_url = ${cover},
            status = ${status},
            category = coalesce(nullif(${topic}, ''), category),
            photos = ${photosJson}::jsonb,
            monetized = ${!!data.monetized},
            updated_at = now(),
            published_at = case when ${status} = 'approved' then coalesce(published_at, now()) else published_at end
          where id = ${text(data.id)}
        `;
      } catch {
        await sql`
          update articles set title = ${title}, body = ${body}, cover_url = ${cover},
            status = ${status}, updated_at = now()
          where id = ${text(data.id)}
        `;
      }
      return { ok: true, id: text(data.id), status };
    }

    const articleId = id();
    const slug = `${slugify(title)}-${articleId.slice(0, 6)}`;
    try {
      await sql`
        insert into articles (
          id, slug, title, dek, body, body_html, cover_url, status, author_id, category, photos, created_at, updated_at, published_at
        ) values (
          ${articleId}, ${slug}, ${title}, ${dek}, ${body}, ${body}, ${cover}, ${status}, ${userId},
          ${topic || "news"}, ${photosJson}::jsonb, now(), now(),
          case when ${status} = 'approved' then now() else null end
        )
      `;
    } catch {
      await sql`
        insert into articles (id, slug, title, body, cover_url, status, author_id, created_at, updated_at)
        values (${articleId}, ${slug}, ${title}, ${body}, ${cover}, ${status}, ${userId}, now(), now())
      `;
    }
    return { ok: true, id: articleId, slug, status };
  });

/** Maps an articles row to the form's fields. Shared by the author and admin loaders. */
function storyView(r: any) {
  let photos: string[] = [];
  try {
    photos = Array.isArray(r.photos) ? r.photos : JSON.parse(String(r.photos || "[]"));
  } catch {
    photos = [];
  }
  photos = (photos || []).map(text).filter(Boolean);
  if (!photos.length && r.franchise_image) photos = [text(r.franchise_image)];
  if (!photos.length && r.cover_url) photos = [text(r.cover_url)];
  return {
    id: text(r.id),
    title: text(r.title),
    dek: text(r.dek),
    bodyHtml: text(r.body_html ?? r.body),
    photos,
    thumbMode: photos.length > 1 ? "triple" : "single",
    topic: text(r.franchise_id ? "" : (r.topic ?? r.category)),
    status: text(r.status),
    franchiseId: text(r.franchise_id),
    premium: !!r.premium,
    monetized: !!r.monetized,
    coverUrl: text(r.cover_url || r.franchise_image),
  };
}

/** The signed-in author's own story, for re-editing. Anyone else gets "Story not found". */
export const authorLoadStoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = text((context as any)?.userId || (context as any)?.user?.id);
    if (!userId) throw new Error("Sign in required");
    const sql = await getSql();
    const rows = await sql`select * from articles where id = ${text(data.id)} limit 1`;
    const r: any = rows?.[0];
    if (!r || text(r.author_id) !== userId) throw new Error("Story not found");
    return storyView(r);
  });

/** Staff only: any article or franchise story, for editing in the desk composer. */
export const adminLoadArticleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = text((context as any)?.userId || (context as any)?.user?.id);
    if (!userId) throw new Error("Sign in required");
    const sql = await getSql();
    const roleRows = await sql`select role from profiles where user_id = ${userId} limit 1`;
    if (!["admin", "super_admin", "superadmin", "editor", "staff"].includes(text(roleRows?.[0]?.role))) throw new Error("Admin only");
    const rows = await sql`select * from articles where id = ${text(data.id)} limit 1`;
    const r: any = rows?.[0];
    if (!r) throw new Error("Story not found");
    return storyView(r);
  });
