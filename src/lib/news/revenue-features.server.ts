/**
 * Revenue features: registry, nav, terms, classifieds, courses,
 * directory, newsletter, leads, space requests, tips, recommendations.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80) || "item";
}

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}

async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

// ─── Public: feature registry & nav ─────────────────────────────────────────

export const getFeatureRegistryFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const features = await q(
      `select * from feature_registry where enabled = true order by sort_order, label`,
    );
    return { features };
  } catch {
    return { features: [] };
  }
});

export const getNavLinksFn = createServerFn({ method: "GET" })
  .validator((d: { location?: string }) => d)
  .handler(async ({ data }) => {
    try {
      const loc = data?.location || "top";
      const links = await q(
        `select * from site_nav_links
         where enabled = true and (location = $1 or location = 'both')
         order by sort_order, label`,
        [loc],
      );
      return { links };
    } catch {
      return { links: [] };
    }
  });

export { getFeatureTerms as getFeatureTermsFn, getAllFeatureTerms as getAllFeatureTermsFn };

export const getFeatureTerms = async (data: { key: string }) => {
  try {
    const row = await q1(`select * from feature_terms where feature_key = $1`, [data.key]);
    return { terms: row };
  } catch {
    return { terms: null };
  }
};

export const getAllFeatureTerms = async () => {
  try {
    const terms = await q(`select feature_key, title, summary from feature_terms order by title`);
    return { terms };
  } catch {
    return { terms: [] };
  }
};

export const getFeaturePaymentMethodsFn = createServerFn({ method: "GET" })
  .validator((d: { featureKey: string }) => d)
  .handler(async ({ data }) => {
    try {
      const methods = await q(
        `select method_code, enabled from feature_payment_methods
         where feature_key = $1 and enabled = true`,
        [data.featureKey],
      );
      return { methods };
    } catch {
      return { methods: [] };
    }
  });

// ─── Homepage widgets (auto-rotate data) ────────────────────────────────────

export const getHomepageWidgetsFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const widgets = await q(
      `select * from homepage_widgets where enabled = true order by sort_order`,
    );
    const classifieds = await q(
      `select id, title, slug, price_cents, currency, city, image_urls, featured
       from classified_listings where status = 'live'
       order by featured desc, coalesce(bumped_at, created_at) desc limit 12`,
    );
    const courses = await q(
      `select id, title, slug, summary, cover_url, price_cents, currency
       from courses where published = true
       order by featured desc, sort_order, created_at desc limit 8`,
    );
    const directory = await q(
      `select id, name, slug, category, city, logo_url, verified, featured
       from directory_listings where status = 'live'
       order by featured desc, verified desc, created_at desc limit 8`,
    );
    const features = await q(
      `select key, label, description, icon, href, premium, price_label
       from feature_registry where enabled = true and homepage_show = true
       order by sort_order`,
    );
    return { widgets, classifieds, courses, directory, features };
  } catch {
    return { widgets: [], classifieds: [], courses: [], directory: [], features: [] };
  }
});

// ─── End-of-article contextual recommendations ──────────────────────────────

export const getArticleRecommendationsFn = createServerFn({ method: "GET" })
  .validator((d: { tags?: string; category?: string }) => d)
  .handler(async ({ data }) => {
    try {
      const tagStr = `${data.tags || ""} ${data.category || ""}`.toLowerCase();
      const rules = await q(
        `select * from content_recommendation_rules where enabled = true order by sort_order`,
      );
      const blocks: any[] = [];
      for (const rule of rules) {
        const matchTags = String(rule.match_tags || "")
          .toLowerCase()
          .split(",")
          .map((t: string) => t.trim())
          .filter(Boolean);
        const matches =
          matchTags.length === 0 || matchTags.some((t: string) => tagStr.includes(t));
        if (!matches) continue;
        const max = Number(rule.max_items) || 3;
        let items: any[] = [];
        if (rule.feature_key === "courses") {
          items = await q(
            `select id, title, slug, summary, cover_url, price_cents from courses
             where published = true order by featured desc, created_at desc limit $1`,
            [max],
          );
        } else if (rule.feature_key === "classifieds") {
          items = await q(
            `select id, title, slug, price_cents, city from classified_listings
             where status = 'live' order by featured desc, created_at desc limit $1`,
            [max],
          );
        } else if (rule.feature_key === "directory") {
          items = await q(
            `select id, name, slug, category, city from directory_listings
             where status = 'live' order by featured desc limit $1`,
            [max],
          );
        } else if (rule.feature_key === "jobs") {
          try {
            items = await q(
              `select id, title, slug, company, city from job_listings
               where status = 'live' order by created_at desc limit $1`,
              [max],
            );
          } catch {
            items = [];
          }
        } else if (rule.feature_key === "newsletter") {
          items = [{ type: "newsletter_cta", title: rule.title }];
        }
        if (items.length || rule.feature_key === "newsletter") {
          blocks.push({
            title: rule.title,
            featureKey: rule.feature_key,
            items,
          });
        }
        if (blocks.length >= 3) break;
      }
      return { blocks };
    } catch {
      return { blocks: [] };
    }
  });

// ─── Classifieds ────────────────────────────────────────────────────────────

export const listClassifiedsFn = createServerFn({ method: "GET" })
  .validator((d: { category?: string; q?: string; page?: number }) => d)
  .handler(async ({ data }) => {
    try {
      const cats = await q(
        `select * from classified_categories where enabled = true order by sort_order`,
      );
      let sql = `select l.*, c.name as category_name from classified_listings l
        left join classified_categories c on c.id = l.category_id
        where l.status = 'live'`;
      const params: any[] = [];
      if (data.category) {
        params.push(data.category);
        sql += ` and (c.slug = $${params.length} or l.category_id = $${params.length})`;
      }
      if (data.q) {
        params.push(`%${data.q}%`);
        sql += ` and (l.title ilike $${params.length} or l.body_md ilike $${params.length})`;
      }
      sql += ` order by l.featured desc, coalesce(l.bumped_at, l.created_at) desc limit 40`;
      const listings = await q(sql, params);
      return { categories: cats, listings };
    } catch {
      return { categories: [], listings: [] };
    }
  });

export const getClassifiedFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    try {
      const listing = await q1(
        `select l.*, c.name as category_name from classified_listings l
         left join classified_categories c on c.id = l.category_id
         where l.slug = $1`,
        [data.slug],
      );
      if (listing) {
        await q(`update classified_listings set views = views + 1 where id = $1`, [listing.id]);
      }
      return { listing };
    } catch {
      return { listing: null };
    }
  });

export const createClassifiedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    title: string;
    bodyMd?: string;
    categoryId?: string;
    priceCents?: number;
    city?: string;
    phone?: string;
    imageUrls?: string[];
  }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const slug = slugify(data.title) + "-" + Date.now().toString(36);
    const id = crypto.randomUUID();
    await q(
      `insert into classified_listings
       (id, user_id, category_id, title, slug, body_md, price_cents, city, phone, image_urls, status, expires_at)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,'pending', now() + interval '30 days')`,
      [
        id,
        userId,
        data.categoryId || "",
        data.title,
        slug,
        data.bodyMd || "",
        data.priceCents || 0,
        data.city || "",
        data.phone || "",
        JSON.stringify(data.imageUrls || []),
      ],
    );
    return { id, slug, message: "Listing submitted for review." };
  });

// ─── Courses ────────────────────────────────────────────────────────────────

export async function listCoursesFn() {
  try {
    const courses = await q(
      `select id, title, slug, summary, cover_url, price_cents, currency, category, enrollment_count
       from courses where published = true order by featured desc, sort_order, created_at desc`,
    );
    return { courses };
  } catch {
    return { courses: [] };
  }
}

export async function getCourseFn({ data }: { data: { slug: string } }) {
  try {
    const course = await q1(`select * from courses where slug = $1 and published = true`, [
      data.slug,
    ]);
    return { course };
  } catch {
    return { course: null };
  }
}

export const listDirectoryFn = async ({ data }: { data: { category?: string; q?: string } }) => {
    try {
      let sql = `select * from directory_listings where status = 'live'`;
      const params: any[] = [];
      if (data.category) {
        params.push(data.category);
        sql += ` and category = $${params.length}`;
      }
      if (data.q) {
        params.push(`%${data.q}%`);
        sql += ` and (name ilike $${params.length} or summary ilike $${params.length})`;
      }
      sql += ` order by featured desc, verified desc, name limit 50`;
      const listings = await q(sql, params);
      return { listings };
    } catch {
      return { listings: [] };
    }
};

export const submitDirectoryFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    name: string;
    category?: string;
    summary?: string;
    phone?: string;
    email?: string;
    city?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id || "";
    const slug = slugify(data.name) + "-" + Date.now().toString(36);
    const id = crypto.randomUUID();
    await q(
      `insert into directory_listings
       (id, user_id, name, slug, category, summary, phone, email, city, status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,'pending')`,
      [
        id,
        userId,
        data.name,
        slug,
        data.category || "",
        data.summary || "",
        data.phone || "",
        data.email || "",
        data.city || "",
      ],
    );
    return { id, slug, message: "Directory listing submitted for review." };
  });

// ─── Newsletter ─────────────────────────────────────────────────────────────

export const listNewsletterPlansFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const plans = await q(
      `select * from newsletter_plans where enabled = true order by sort_order`,
    );
    return { plans };
  } catch {
    return { plans: [] };
  }
});

// ─── Leads ──────────────────────────────────────────────────────────────────

export const listLeadFormsFn = createServerFn({ method: "GET" }).handler(async () => {
  try {
    const forms = await q(
      `select id, name, slug, headline, category_tags, cta_label from lead_forms where enabled = true`,
    );
    return { forms };
  } catch {
    return { forms: [] };
  }
});

export const submitLeadFn = createServerFn({ method: "POST" })
  .validator((d: { formId: string; data: Record<string, string> }) => d)
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    await q(
      `insert into lead_submissions (id, form_id, data_json) values ($1,$2,$3)`,
      [id, data.formId, JSON.stringify(data.data || {})],
    );
    return { ok: true, message: "Submitted. We will be in touch." };
  });

// ─── Space requests ─────────────────────────────────────────────────────────

export const submitSpaceRequestFn = createServerFn({ method: "POST" })
  .validator((d: {
    contactName: string;
    contactEmail: string;
    contactPhone?: string;
    businessName?: string;
    serviceDescription: string;
    desiredFeatures?: string;
    budgetNote?: string;
  }) => d)
  .handler(async ({ data }) => {
    const id = crypto.randomUUID();
    await q(
      `insert into space_requests
       (id, contact_name, contact_email, contact_phone, business_name, service_description, desired_features, budget_note)
       values ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [
        id,
        data.contactName,
        data.contactEmail,
        data.contactPhone || "",
        data.businessName || "",
        data.serviceDescription,
        data.desiredFeatures || "",
        data.budgetNote || "",
      ],
    );
    return { ok: true, message: "Request received. Our team will review and reply by email." };
  });

// ─── Author verification optional boost ─────────────────────────────────────

export const getAuthorVerifyBoostSettingsFn = createServerFn({ method: "GET" }).handler(
  async () => {
    try {
      const s = await q1(
        `select author_verify_boost_cents, author_verify_boost_enabled, author_verify_boost_copy
         from site_settings limit 1`,
      );
      const terms = await q1(`select * from feature_terms where feature_key = 'author_verify'`);
      return {
        enabled: s?.author_verify_boost_enabled !== false,
        amountCents: s?.author_verify_boost_cents ?? 50000,
        copy:
          s?.author_verify_boost_copy ||
          "Optional: pay a review prioritization fee to move your application earlier in the queue. Approval is never guaranteed.",
        terms,
      };
    } catch {
      return {
        enabled: true,
        amountCents: 50000,
        copy: "Optional prioritization fee. Free standard review always available.",
        terms: null,
      };
    }
  },
);

export const requestAuthorVerifyBoostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { paymentMethod?: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const s = await q1(
      `select author_verify_boost_cents, author_verify_boost_enabled from site_settings limit 1`,
    );
    if (s && s.author_verify_boost_enabled === false) {
      throw new Error("Optional boost is currently disabled. Use free standard verification.");
    }
    const amount = s?.author_verify_boost_cents ?? 50000;
    const id = crypto.randomUUID();
    await q(
      `insert into author_verify_boosts (id, user_id, amount_cents, reason, payment_method, status)
       values ($1,$2,$3,$4,$5,'pending')`,
      [
        id,
        userId,
        amount,
        "Optional review prioritization only — does not guarantee approval",
        data.paymentMethod || "",
      ],
    );
    return {
      id,
      amountCents: amount,
      message:
        "Boost request created. Complete payment to prioritize review order. Standard free review remains available and approval is quality-based only.",
    };
  });

// ─── Social tagging ─────────────────────────────────────────────────────────

export const tagUsersInPostFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { postId: string; handles: string[] }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.user?.id;
    if (!userId) throw new Error("Sign in required");
    const tagged: string[] = [];
    for (const handle of data.handles || []) {
      const h = handle.replace(/^@/, "").trim().toLowerCase();
      if (!h) continue;
      const profile = await q1(
        `select user_id from profiles where lower(handle) = $1 limit 1`,
        [h],
      );
      if (!profile?.user_id) continue;
      try {
        await q(
          `insert into social_post_tags (id, post_id, tagged_user_id, tagged_by_user_id)
           values ($1,$2,$3,$4) on conflict do nothing`,
          [crypto.randomUUID(), data.postId, profile.user_id, userId],
        );
        tagged.push(h);
      } catch {
        /* ignore */
      }
    }
    return { tagged };
  });

// ─── Admin: feature registry, nav, terms, payments ──────────────────────────

export const adminListFeaturesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const features = await q(`select * from feature_registry order by sort_order`);
    const nav = await q(`select * from site_nav_links order by location, sort_order`);
    const terms = await q(`select feature_key, title, summary, updated_at from feature_terms`);
    const pay = await q(`select * from feature_payment_methods order by feature_key, method_code`);
    return { features, nav, terms, pay };
  });

export const adminSaveFeatureFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    key: string;
    enabled?: boolean;
    premium?: boolean;
    navShow?: boolean;
    footerShow?: boolean;
    homepageShow?: boolean;
    sortOrder?: number;
    paymentRequired?: boolean;
    priceCents?: number;
    priceLabel?: string;
    label?: string;
    description?: string;
  }) => d)
  .handler(async ({ data }) => {
    await q(
      `update feature_registry set
        enabled = coalesce($2, enabled),
        premium = coalesce($3, premium),
        nav_show = coalesce($4, nav_show),
        footer_show = coalesce($5, footer_show),
        homepage_show = coalesce($6, homepage_show),
        sort_order = coalesce($7, sort_order),
        payment_required = coalesce($8, payment_required),
        price_cents = coalesce($9, price_cents),
        price_label = coalesce($10, price_label),
        label = coalesce($11, label),
        description = coalesce($12, description),
        updated_at = now()
       where key = $1`,
      [
        data.key,
        data.enabled ?? null,
        data.premium ?? null,
        data.navShow ?? null,
        data.footerShow ?? null,
        data.homepageShow ?? null,
        data.sortOrder ?? null,
        data.paymentRequired ?? null,
        data.priceCents ?? null,
        data.priceLabel ?? null,
        data.label ?? null,
        data.description ?? null,
      ],
    );
    return { ok: true };
  });

export const adminSaveNavLinkFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    label: string;
    href: string;
    location: string;
    featureKey?: string;
    enabled?: boolean;
    sortOrder?: number;
  }) => d)
  .handler(async ({ data }) => {
    const id = data.id || crypto.randomUUID();
    await q(
      `insert into site_nav_links (id, label, href, location, feature_key, enabled, sort_order)
       values ($1,$2,$3,$4,$5,$6,$7)
       on conflict (id) do update set
         label = excluded.label,
         href = excluded.href,
         location = excluded.location,
         feature_key = excluded.feature_key,
         enabled = excluded.enabled,
         sort_order = excluded.sort_order`,
      [
        id,
        data.label,
        data.href,
        data.location || "top",
        data.featureKey || "",
        data.enabled !== false,
        data.sortOrder ?? 100,
      ],
    );
    return { ok: true, id };
  });

export const adminSaveFeatureTermsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; title: string; summary?: string; bodyMd: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into feature_terms (feature_key, title, summary, body_md, updated_at)
       values ($1,$2,$3,$4, now())
       on conflict (feature_key) do update set
         title = excluded.title,
         summary = excluded.summary,
         body_md = excluded.body_md,
         updated_at = now()`,
      [data.featureKey, data.title, data.summary || "", data.bodyMd],
    );
    return { ok: true };
  });

export const adminSetFeaturePaymentFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { featureKey: string; methodCode: string; enabled: boolean }) => d)
  .handler(async ({ data }) => {
    await q(
      `insert into feature_payment_methods (id, feature_key, method_code, enabled)
       values ($1,$2,$3,$4)
       on conflict (feature_key, method_code) do update set enabled = excluded.enabled`,
      [crypto.randomUUID(), data.featureKey, data.methodCode, data.enabled],
    );
    return { ok: true };
  });

export const adminListSpaceRequestsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async () => {
    const rows = await q(`select * from space_requests order by created_at desc limit 100`);
    return { requests: rows };
  });

export const adminUpdateSpaceRequestFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string; adminNote?: string }) => d)
  .handler(async ({ data }) => {
    await q(
      `update space_requests set status = $2, admin_note = coalesce($3, admin_note), updated_at = now()
       where id = $1`,
      [data.id, data.status, data.adminNote ?? null],
    );
    return { ok: true };
  });

export const adminModerateClassifiedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: string }) => d)
  .handler(async ({ data }) => {
    await q(`update classified_listings set status = $2, updated_at = now() where id = $1`, [
      data.id,
      data.status,
    ]);
    return { ok: true };
  });

export const adminSaveCourseFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    title: string;
    summary?: string;
    bodyMd?: string;
    coverUrl?: string;
    priceCents?: number;
    category?: string;
    published?: boolean;
    featured?: boolean;
  }) => d)
  .handler(async ({ data }) => {
    const id = data.id || crypto.randomUUID();
    const slug = slugify(data.title) + (data.id ? "" : "-" + Date.now().toString(36));
    if (data.id) {
      await q(
        `update courses set title=$2, summary=$3, body_md=$4, cover_url=$5, price_cents=$6,
         category=$7, published=$8, featured=$9, updated_at=now() where id=$1`,
        [
          data.id,
          data.title,
          data.summary || "",
          data.bodyMd || "",
          data.coverUrl || "",
          data.priceCents || 0,
          data.category || "",
          data.published !== false,
          !!data.featured,
        ],
      );
    } else {
      await q(
        `insert into courses (id, title, slug, summary, body_md, cover_url, price_cents, category, published, featured)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          id,
          data.title,
          slug,
          data.summary || "",
          data.bodyMd || "",
          data.coverUrl || "",
          data.priceCents || 0,
          data.category || "",
          data.published !== false,
          !!data.featured,
        ],
      );
    }
    return { ok: true, id };
  });
