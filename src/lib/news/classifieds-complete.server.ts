/**
 * Classifieds: search, packages, featured, save/report, seller dashboard,
 * review flow, payment history. Self-serve when verified + paid/subscribed.
 * Earnings deductions controlled by LedgerlinePress.
 */
import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  return (await q<T>(sql, params))[0] ?? null;
}
function uid(ctx: any) {
  return ctx?.user?.id || ctx?.session?.userId || null;
}
function isAdmin(ctx: any) {
  return ["admin", "super_admin"].includes(String(ctx?.user?.role || ""));
}
function slugify(s: string) {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 80) || crypto.randomUUID().slice(0, 8)
  );
}

/** Apply LedgerlinePress deduction rules → net credit */
export async function applyEarningsDeduction(input: {
  userId: string;
  sourceKey: string;
  grossCents: number;
  refKey?: string;
}): Promise<{ netCents: number; feeCents: number; taxCents: number }> {
  let rule = await q1(
    `select * from earnings_deduction_rules where source_key = $1 and enabled = true`,
    [input.sourceKey],
  );
  if (!rule) {
    rule = await q1(
      `select * from earnings_deduction_rules where source_key = 'all' and enabled = true`,
    );
  }
  const feeBps = Number((rule as any)?.fee_bps || 0);
  const taxBps = Number((rule as any)?.tax_bps || 0);
  const minFee = Number((rule as any)?.min_fee_cents || 0);
  let fee = Math.floor((input.grossCents * feeBps) / 10000);
  if (fee < minFee && input.grossCents > 0) fee = Math.min(minFee, input.grossCents);
  const tax = Math.floor((input.grossCents * taxBps) / 10000);
  const net = Math.max(0, input.grossCents - fee - tax);
  await q(
    `insert into earnings_deduction_log (id, user_id, source_key, gross_cents, fee_cents, tax_cents, net_cents, ref_key)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      crypto.randomUUID(),
      input.userId,
      input.sourceKey,
      input.grossCents,
      fee,
      tax,
      net,
      input.refKey || "",
    ],
  ).catch(() => null);
  if (net > 0) {
    await q(
      `insert into earnings (id, user_id, amount_cents, kind, ref_key, status, note)
       values ($1,$2,$3,$4,$5,'available',$6) on conflict do nothing`,
      [
        crypto.randomUUID(),
        input.userId,
        net,
        input.sourceKey,
        input.refKey || crypto.randomUUID(),
        `Net after LedgerlinePress fees (${feeBps / 100}% fee)`,
      ],
    ).catch(() => null);
    try {
      const { creditWallet } = await import("./platform-payments.server");
      await creditWallet({
        userId: input.userId,
        amountCents: net,
        refType: input.sourceKey,
        refId: input.refKey || "",
        note: "Earnings credited to wallet via LedgerlinePress",
      });
    } catch { /* */ }
  }
  return { netCents: net, feeCents: fee, taxCents: tax };
}

export const listDeductionRulesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    return q(`select * from earnings_deduction_rules order by source_key`).catch(() => []);
  });

export const saveDeductionRuleFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      sourceKey: string;
      enabled?: boolean;
      feeBps?: number;
      taxBps?: number;
      minFeeCents?: number;
      label?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `insert into earnings_deduction_rules (id, source_key, label, enabled, fee_bps, tax_bps, min_fee_cents)
       values ($1,$2,coalesce($3,$2),coalesce($4,true),coalesce($5,1000),coalesce($6,0),coalesce($7,0))
       on conflict (source_key) do update set
         enabled = coalesce($4, earnings_deduction_rules.enabled),
         fee_bps = coalesce($5, earnings_deduction_rules.fee_bps),
         tax_bps = coalesce($6, earnings_deduction_rules.tax_bps),
         min_fee_cents = coalesce($7, earnings_deduction_rules.min_fee_cents),
         label = coalesce($3, earnings_deduction_rules.label)`,
      [
        crypto.randomUUID(),
        data.sourceKey,
        data.label ?? null,
        data.enabled ?? null,
        data.feeBps ?? null,
        data.taxBps ?? null,
        data.minFeeCents ?? null,
      ],
    );
    return { ok: true };
  });

// ─── Public browse ───────────────────────────────────────────────────────────

export const classifiedHomeFn = createServerFn({ method: "GET" }).handler(async () => {
  const settings = await q1(`select * from classified_settings where id = 1`).catch(() => null);
  const categories = await q(
    `select * from classified_categories where enabled = true order by sort_order`,
  ).catch(() => []);
  const popularCities = await q(
    `select * from classified_locations where popular = true and enabled = true order by sort_order limit 12`,
  ).catch(() => []);
  const featured = await q(
    `select id, title, slug, price_cents, city, images_json, is_featured
     from classified_listings
     where status = 'active' and (is_featured = true and (featured_until is null or featured_until > now()))
     order by random()
     limit 12`,
  ).catch(() => []);
  const latest = await q(
    `select id, title, slug, price_cents, city, images_json, is_featured, created_at
     from classified_listings where status = 'active'
     order by is_featured desc, created_at desc limit 24`,
  ).catch(() => []);
  const homepageRows: any[] = [];
  for (const cat of (categories as any[]).filter((c) => c.homepage_row)) {
    const ads = await q(
      `select id, title, slug, price_cents, city, images_json from classified_listings
       where status = 'active' and category_id = $1
       order by is_featured desc, created_at desc limit 8`,
      [cat.id],
    ).catch(() => []);
    if ((ads as any[]).length) homepageRows.push({ category: cat, listings: ads });
  }
  return { settings, categories, popularCities, featured, latest, homepageRows };
});

export const searchClassifiedsFn = createServerFn({ method: "GET" })
  .validator(
    (d?: {
      q?: string;
      categoryId?: string;
      locationId?: string;
      city?: string;
      minPrice?: number;
      maxPrice?: number;
      view?: string;
      limit?: number;
      cursor?: number;
    }) => d || {},
  )
  .handler(async ({ data }) => {
    const limit = Math.min(48, data.limit || 24);
    const offset = data.cursor || 0;
    const rows = await q(
      `select l.*, c.name as category_name, p.display_name as seller_name
       from classified_listings l
       left join classified_categories c on c.id = l.category_id
       left join profiles p on p.user_id = l.user_id
       where l.status = 'active'
         and ($1 = '' or l.title ilike '%'||$1||'%' or l.body ilike '%'||$1||'%')
         and ($2 = '' or l.category_id = $2)
         and ($3 = '' or l.location_id = $3)
         and ($4 = '' or l.city ilike '%'||$4||'%')
         and ($5::int = 0 or l.price_cents >= $5)
         and ($6::int = 0 or l.price_cents <= $6)
       order by
         case when l.is_featured and (l.featured_until is null or l.featured_until > now()) then 0 else 1 end,
         random() * case when l.is_featured then 0.3 else 1 end,
         l.created_at desc
       limit $7 offset $8`,
      [
        data.q || "",
        data.categoryId || "",
        data.locationId || "",
        data.city || "",
        data.minPrice || 0,
        data.maxPrice || 0,
        limit,
        offset,
      ],
    ).catch(() => []);
    return { items: rows, nextCursor: rows.length === limit ? offset + limit : null, view: data.view || "grid" };
  });

export const locationTypeaheadFn = createServerFn({ method: "GET" })
  .validator((d?: { q?: string }) => d || {})
  .handler(async ({ data }) => {
    const qstr = (data.q || "").trim();
    return q(
      `select id, country, state_region, city, slug from classified_locations
       where enabled = true
         and ($1 = '' or city ilike '%'||$1||'%' or state_region ilike '%'||$1||'%' or country ilike '%'||$1||'%')
       order by popular desc, sort_order limit 20`,
      [qstr],
    ).catch(() => []);
  });

export const getClassifiedListingFn = createServerFn({ method: "GET" })
  .validator((d: { slug: string }) => d)
  .handler(async ({ data }) => {
    const row = await q1(
      `select l.*, c.name as category_name, p.display_name as seller_name, p.market_verified
       from classified_listings l
       left join classified_categories c on c.id = l.category_id
       left join profiles p on p.user_id = l.user_id
       where l.slug = $1 and l.status in ('active','pending')`,
      [data.slug],
    );
    if (row) {
      await q(`update classified_listings set views = views + 1 where id = $1`, [
        (row as any).id,
      ]).catch(() => null);
    }
    return row;
  });

// ─── Post / edit (self-serve when verified + package if required) ────────────


// ─── LedgerlinePress terms + content moderation ─────────────────────────────

function parseList(s: string): string[] {
  return String(s || "")
    .split(/[,;\n]+/)
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean);
}

/** Text + image URL/filename heuristics against LedgerlinePress policy */
export async function moderateClassifiedContent(input: {
  title: string;
  body?: string;
  imagesJson?: string;
}): Promise<{ ok: boolean; blocked: boolean; flags: string[]; reasons: string[] }> {
  const settings = await q1(`select * from classified_settings where id = 1`);
  const banned = parseList((settings as any)?.banned_terms || "");
  const imgHints = parseList((settings as any)?.banned_image_hints || "");
  const text = `${input.title || ""}\n${input.body || ""}`.toLowerCase();
  const flags: string[] = [];
  const reasons: string[] = [];

  for (const term of banned) {
    if (term && text.includes(term)) {
      flags.push(`banned_term:${term}`);
      reasons.push(`Disallowed term detected: "${term}"`);
    }
  }

  let images: string[] = [];
  try {
    images = JSON.parse(input.imagesJson || "[]");
    if (!Array.isArray(images)) images = [];
  } catch {
    images = [];
  }
  for (const url of images) {
    const u = String(url).toLowerCase();
    for (const hint of imgHints) {
      if (hint && u.includes(hint)) {
        flags.push(`image_hint:${hint}`);
        reasons.push(`Image URL/filename suggests disallowed content (${hint})`);
      }
    }
    // Heuristic: data-URLs or very long base64 often used to bypass filters for explicit content
    if (u.startsWith("data:image") && u.length > 500000) {
      flags.push("image_oversized_data_url");
      reasons.push("Embedded image is unusually large — review required");
    }
  }

  // Hard block patterns (always)
  const hard = [
    /\b(child\s*porn|csam)\b/i,
    /\b(sell|buy)\s+(a\s+)?kid\b/i,
    /\bhitman\b/i,
  ];
  for (const re of hard) {
    if (re.test(text)) {
      flags.push("hard_block");
      reasons.push("Content violates non-negotiable LedgerlinePress safety rules");
    }
  }

  const blocked =
    flags.some((f) => f.startsWith("hard_block") || f.startsWith("banned_term:")) &&
    ((settings as any)?.block_on_policy_fail !== false);

  // Image hints alone → flag for review rather than hard block unless combined
  const ok = !blocked;
  return { ok, blocked, flags, reasons };
}

export const getClassifiedTermsFn = createServerFn({ method: "GET" }).handler(async () => {
  const s = await q1(
    `select terms_md, terms_version, require_terms_accept, auto_approve, auto_approve_after_verify,
            require_verification, block_on_policy_fail
     from classified_settings where id = 1`,
  ).catch(() => null);
  return (
    s || {
      terms_md: "",
      terms_version: "1",
      require_terms_accept: true,
      auto_approve: false,
      auto_approve_after_verify: true,
    }
  );
});

export const adminSaveClassifiedPolicyFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      termsMd?: string;
      termsVersion?: string;
      requireTermsAccept?: boolean;
      autoApprove?: boolean;
      autoApproveAfterVerify?: boolean;
      blockOnPolicyFail?: boolean;
      bannedTerms?: string;
      bannedImageHints?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `update classified_settings set
         terms_md = coalesce($1, terms_md),
         terms_version = coalesce($2, terms_version),
         require_terms_accept = coalesce($3, require_terms_accept),
         auto_approve = coalesce($4, auto_approve),
         auto_approve_after_verify = coalesce($5, auto_approve_after_verify),
         block_on_policy_fail = coalesce($6, block_on_policy_fail),
         banned_terms = coalesce($7, banned_terms),
         banned_image_hints = coalesce($8, banned_image_hints),
         updated_at = now()
       where id = 1`,
      [
        data.termsMd ?? null,
        data.termsVersion ?? null,
        data.requireTermsAccept ?? null,
        data.autoApprove ?? null,
        data.autoApproveAfterVerify ?? null,
        data.blockOnPolicyFail ?? null,
        data.bannedTerms ?? null,
        data.bannedImageHints ?? null,
      ],
    );
    return { ok: true };
  });


export const createOrUpdateClassifiedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      id?: string;
      title: string;
      body?: string;
      priceCents?: number;
      categoryId?: string;
      locationId?: string;
      city?: string;
      phone?: string;
      email?: string;
      imagesJson?: string;
      featuresJson?: string;
      termsAcceptedVersion?: string;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const settings = await q1(`select * from classified_settings where id = 1`);
    const prof = await q1(
      `select market_verified, email from profiles where user_id = $1 or id = $1`,
      [userId],
    );
    if ((settings as any)?.require_verification && !(prof as any)?.market_verified && !isAdmin(context)) {
      throw new Error("Verify your seller account with LedgerlinePress before posting.");
    }
    // Terms acceptance
    const requireTerms = (settings as any)?.require_terms_accept !== false;
    const termsVersion = String((settings as any)?.terms_version || "1");
    if (requireTerms && data.termsAcceptedVersion !== termsVersion && !isAdmin(context)) {
      throw new Error(
        "You must accept the current LedgerlinePress Classifieds Terms and Conditions before listing.",
      );
    }

    // Content policy scan
    const mod = await moderateClassifiedContent({
      title: data.title,
      body: data.body,
      imagesJson: data.imagesJson,
    });
    if (mod.blocked) {
      await q(
        `insert into classified_policy_events (id, listing_id, user_id, action, reasons, payload_json)
         values ($1,'',$2,'blocked',$3,$4)`,
        [
          crypto.randomUUID(),
          userId,
          mod.reasons.join("; "),
          JSON.stringify({ flags: mod.flags }),
        ],
      ).catch(() => null);
      throw new Error(
        "Listing blocked: does not comply with LedgerlinePress terms. " + mod.reasons.slice(0, 3).join(" "),
      );
    }

    if ((settings as any)?.require_package && (settings as any)?.packages_enabled) {
      const pkg = await q1(
        `select * from classified_user_packages
         where user_id = $1 and status = 'active'
           and (valid_until is null or valid_until > now())
           and ads_remaining > 0
         order by created_at desc limit 1`,
        [userId],
      );
      if (!pkg && !data.id) {
        throw new Error("Purchase a posting package before creating listings.");
      }
      if (pkg && !data.id) {
        await q(
          `update classified_user_packages set ads_remaining = ads_remaining - 1 where id = $1`,
          [(pkg as any).id],
        );
      }
    }
    const verified = !!(prof as any)?.market_verified;
    const autoAlways = !!(settings as any)?.auto_approve;
    const autoAfterVerify =
      (settings as any)?.auto_approve_after_verify !== false && verified;
    let status = "pending";
    let moderationStatus = mod.flags.length ? "flagged" : "clear";
    if (mod.flags.length && !mod.blocked) {
      status = "pending"; // soft flags still need review
      moderationStatus = "flagged";
    } else if (autoAlways || autoAfterVerify) {
      status = "active";
    } else {
      status = "pending";
    }
    const id = data.id || crypto.randomUUID();
    const slug = slugify(data.title) + "-" + id.slice(0, 6);
    if (data.id) {
      await q(
        `update classified_listings set
           title=$2, body=coalesce($3,body), price_cents=coalesce($4,price_cents),
           category_id=coalesce($5,category_id), location_id=coalesce($6,location_id),
           city=coalesce($7,city), phone=coalesce($8,phone), email=coalesce($9,email),
           images_json=coalesce($10,images_json), features_json=coalesce($11,features_json),
           status = case when status = 'rejected' then 'pending' else status end,
           review_reason = case when status = 'rejected' then '' else review_reason end,
           policy_flags = $13,
           moderation_status = $14,
           terms_accepted_version = coalesce($15, terms_accepted_version),
           updated_at=now()
         where id=$1 and user_id=$12`,
        [
          data.id,
          data.title,
          data.body ?? null,
          data.priceCents ?? null,
          data.categoryId ?? null,
          data.locationId ?? null,
          data.city ?? null,
          data.phone ?? null,
          data.email ?? null,
          data.imagesJson ?? null,
          data.featuresJson ?? null,
          userId,
          mod.flags.join(","),
          mod.flags.length ? "flagged" : "clear",
          termsVersion,
        ],
      );
      return { ok: true, id: data.id, message: "Listing updated. Resubmitted for review if previously rejected." };
    }
    await q(
      `insert into classified_listings
       (id, user_id, title, slug, body, price_cents, category_id, location_id, city, phone, email, images_json, features_json, status,
        terms_accepted_version, policy_flags, moderation_status)
       values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)`,
      [
        id,
        userId,
        data.title.slice(0, 200),
        slug,
        data.body || "",
        data.priceCents || 0,
        data.categoryId || "",
        data.locationId || "",
        data.city || "",
        data.phone || "",
        data.email || (prof as any)?.email || "",
        data.imagesJson || "[]",
        data.featuresJson || "{}",
        status,
        termsVersion,
        mod.flags.join(","),
        moderationStatus,
      ],
    );
    await q(
      `insert into classified_policy_events (id, listing_id, user_id, action, reasons, payload_json)
       values ($1,$2,$3,$4,$5,$6)`,
      [
        crypto.randomUUID(),
        id,
        userId,
        status === "active" ? "auto_approved" : mod.flags.length ? "flagged" : "needs_review",
        mod.reasons.join("; ") || "ok",
        JSON.stringify({ flags: mod.flags, status }),
      ],
    ).catch(() => null);
    return {
      ok: true,
      id,
      slug,
      status,
      message: status === "active"
        ? "Listing is live."
        : "Listing submitted — Under review by LedgerlinePress.",
    };
  });

export const toggleSaveClassifiedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { listingId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const exists = await q1(
      `select 1 from classified_saved where user_id=$1 and listing_id=$2`,
      [userId, data.listingId],
    );
    if (exists) {
      await q(`delete from classified_saved where user_id=$1 and listing_id=$2`, [
        userId,
        data.listingId,
      ]);
      return { ok: true, saved: false };
    }
    await q(
      `insert into classified_saved (user_id, listing_id) values ($1,$2) on conflict do nothing`,
      [userId, data.listingId],
    );
    return { ok: true, saved: true };
  });

export const reportClassifiedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { listingId: string; reason: string }) => d)
  .handler(async ({ data, context }) => {
    await q(
      `insert into classified_reports (id, listing_id, reporter_id, reason)
       values ($1,$2,$3,$4)`,
      [crypto.randomUUID(), data.listingId, uid(context) || "", data.reason.slice(0, 500)],
    );
    return { ok: true, message: "Report received by LedgerlinePress." };
  });

// ─── Seller dashboard ────────────────────────────────────────────────────────

export const classifiedSellerDashboardFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const stats = await q1(
      `select
         count(*) filter (where status='active')::int as active,
         count(*) filter (where status='inactive')::int as inactive,
         count(*) filter (where status='deleted')::int as deleted,
         count(*) filter (where status='pending')::int as pending,
         count(*) filter (where status='rejected')::int as rejected,
         count(*) filter (where is_featured and status='active')::int as featured,
         coalesce(sum(views),0)::int as views
       from classified_listings where user_id = $1`,
      [userId],
    ).catch(() => ({}));
    const saved = await q1(
      `select count(*)::int as n from classified_saved where user_id = $1`,
      [userId],
    ).catch(() => ({ n: 0 }));
    const pkg = await q1(
      `select up.*, p.name as package_name from classified_user_packages up
       join classified_packages p on p.id = up.package_id
       where up.user_id = $1 and up.status = 'active'
       order by up.created_at desc limit 1`,
      [userId],
    ).catch(() => null);
    const listings = await q(
      `select id, title, slug, status, review_reason, is_featured, featured_until, views, price_cents, created_at
       from classified_listings where user_id = $1 and status <> 'deleted'
       order by updated_at desc limit 100`,
      [userId],
    ).catch(() => []);
    const payments = await q(
      `select * from classified_payment_history where user_id = $1 order by created_at desc limit 50`,
      [userId],
    ).catch(() => []);
    return {
      stats: { ...(stats as any), saved: Number((saved as any)?.n || 0) },
      package: pkg,
      listings,
      payments,
    };
  });

export const adminReviewClassifiedFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string; status: "active" | "rejected"; reason?: string }) => d)
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `update classified_listings set status=$2, review_reason=coalesce($3,''), updated_at=now() where id=$1`,
      [data.id, data.status, data.reason ?? ""],
    );
    return { ok: true };
  });

// ─── Packages & featured ─────────────────────────────────────────────────────

export const listClassifiedPackagesFn = createServerFn({ method: "GET" }).handler(async () => {
  return q(
    `select * from classified_packages where enabled = true order by sort_order`,
  ).catch(() => []);
});

export const startClassifiedPackageOrderFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { packageId: string }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const pkg = await q1(`select * from classified_packages where id = $1 and enabled = true`, [
      data.packageId,
    ]);
    if (!pkg) throw new Error("Package not found");
    const amount = Number((pkg as any).price_cents) || 0;
    const id = crypto.randomUUID();
    if (amount === 0 || (pkg as any).is_free) {
      await q(
        `insert into classified_user_packages
         (id, user_id, package_id, ads_remaining, featured_days_remaining, valid_until, status, amount_cents)
         values ($1,$2,$3,$4,$5, now() + ($6 || ' days')::interval, 'active', 0)`,
        [
          id,
          userId,
          data.packageId,
          (pkg as any).ads_limit,
          (pkg as any).featured_days_per_ad,
          String((pkg as any).validity_days || 30),
        ],
      );
      return { ok: true, orderId: id, amountCents: 0, activated: true };
    }
    await q(
      `insert into classified_user_packages
       (id, user_id, package_id, ads_remaining, featured_days_remaining, status, amount_cents)
       values ($1,$2,$3,0,0,'pending',$4)`,
      [id, userId, data.packageId, amount],
    );
    return {
      ok: true,
      orderId: id,
      amountCents: amount,
      featureKey: "classified_package",
      activated: false,
    };
  });

export const fulfillClassifiedPackageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string; method?: string }) => d)
  .handler(async ({ data, context }) => {
    const order = await q1(`select * from classified_user_packages where id = $1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    if (String((order as any).user_id) !== uid(context) && !isAdmin(context)) {
      throw new Error("Not allowed");
    }
    const pkg = await q1(`select * from classified_packages where id = $1`, [
      (order as any).package_id,
    ]);
    await q(
      `update classified_user_packages set
         status='active', payment_ref=$2,
         ads_remaining=$3, featured_days_remaining=$4,
         valid_until = now() + ($5 || ' days')::interval
       where id=$1`,
      [
        data.orderId,
        data.paymentRef || "",
        (pkg as any)?.ads_limit || 0,
        (pkg as any)?.featured_days_per_ad || 0,
        String((pkg as any)?.validity_days || 30),
      ],
    );
    await q(
      `insert into classified_payment_history (id, user_id, kind, ref_id, amount_cents, method, status)
       values ($1,$2,'package',$3,$4,$5,'paid')`,
      [
        crypto.randomUUID(),
        (order as any).user_id,
        data.orderId,
        Number((order as any).amount_cents),
        data.method || "stk",
      ],
    );
    return { ok: true };
  });

export const startFeaturedListingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { listingId: string; days?: number }) => d)
  .handler(async ({ data, context }) => {
    const userId = uid(context);
    if (!userId) throw new Error("Sign in required");
    const listing = await q1(`select * from classified_listings where id=$1 and user_id=$2`, [
      data.listingId,
      userId,
    ]);
    if (!listing) throw new Error("Listing not found");
    const settings = await q1(`select * from classified_settings where id=1`);
    const days = data.days || 7;
    const amount =
      days >= 28
        ? Number((settings as any)?.featured_month_cents || 80000)
        : Number((settings as any)?.featured_week_cents || 25000);
    const id = crypto.randomUUID();
    await q(
      `insert into classified_featured_orders (id, user_id, listing_id, days, amount_cents, status)
       values ($1,$2,$3,$4,$5,'pending')`,
      [id, userId, data.listingId, days, amount],
    );
    return { ok: true, orderId: id, amountCents: amount, featureKey: "classified_featured" };
  });

export const fulfillFeaturedListingFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { orderId: string; paymentRef?: string; method?: string }) => d)
  .handler(async ({ data, context }) => {
    const order = await q1(`select * from classified_featured_orders where id=$1`, [data.orderId]);
    if (!order) throw new Error("Not found");
    if (String((order as any).user_id) !== uid(context) && !isAdmin(context)) {
      throw new Error("Not allowed");
    }
    const days = Number((order as any).days) || 7;
    await q(
      `update classified_featured_orders set status='paid', payment_ref=$2 where id=$1`,
      [data.orderId, data.paymentRef || ""],
    );
    await q(
      `update classified_listings set
         is_featured=true,
         featured_until = greatest(coalesce(featured_until, now()), now()) + ($2 || ' days')::interval,
         updated_at=now()
       where id=$1`,
      [(order as any).listing_id, String(days)],
    );
    await q(
      `insert into classified_payment_history (id, user_id, kind, ref_id, amount_cents, method, status)
       values ($1,$2,'featured',$3,$4,$5,'paid')`,
      [
        crypto.randomUUID(),
        (order as any).user_id,
        data.orderId,
        Number((order as any).amount_cents),
        data.method || "stk",
      ],
    );
    return { ok: true };
  });

export const adminClassifiedSettingsFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (d: {
      requirePackage?: boolean;
      requireVerification?: boolean;
      autoApprove?: boolean;
      packagesEnabled?: boolean;
      featuredWeekCents?: number;
      featuredMonthCents?: number;
    }) => d,
  )
  .handler(async ({ data, context }) => {
    if (!isAdmin(context)) throw new Error("LedgerlinePress staff only");
    await q(
      `insert into classified_settings
       (id, require_package, require_verification, auto_approve, packages_enabled,
        featured_week_cents, featured_month_cents, updated_at)
       values (1, coalesce($1,false), coalesce($2,true), coalesce($3,false), coalesce($4,true),
         coalesce($5,25000), coalesce($6,80000), now())
       on conflict (id) do update set
         require_package = coalesce($1, classified_settings.require_package),
         require_verification = coalesce($2, classified_settings.require_verification),
         auto_approve = coalesce($3, classified_settings.auto_approve),
         packages_enabled = coalesce($4, classified_settings.packages_enabled),
         featured_week_cents = coalesce($5, classified_settings.featured_week_cents),
         featured_month_cents = coalesce($6, classified_settings.featured_month_cents),
         updated_at = now()`,
      [
        data.requirePackage ?? null,
        data.requireVerification ?? null,
        data.autoApprove ?? null,
        data.packagesEnabled ?? null,
        data.featuredWeekCents ?? null,
        data.featuredMonthCents ?? null,
      ],
    );
    return { ok: true };
  });
