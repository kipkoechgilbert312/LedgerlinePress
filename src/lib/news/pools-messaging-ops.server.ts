/**
 * Prediction pools, savings products/shares, messaging, idle/auth gates, error log.
 * Site URL default: https://www.ledgerlinepress.com
 */
import { callerId, callerIsAdmin } from "./roles.server";
import { createLocalFn } from "@/lib/local-fn.server";
import { authMiddleware } from "@/lib/auth/middleware";
import { canUseInAppMessaging } from "@/lib/news/messaging-access";
import { getDb } from "@/lib/db";

async function q<T = any>(sql: string, params: any[] = []): Promise<T[]> {
  const db = await getDb();
  const r = await db.query(sql, params);
  return (r?.rows ?? r ?? []) as T[];
}
async function q1<T = any>(sql: string, params: any[] = []): Promise<T | null> {
  const rows = await q<T>(sql, params);
  return rows[0] ?? null;
}

export const SITE_DEFAULT_URL = "https://www.ledgerlinepress.com";

export const getSiteAuthGatesFn = createLocalFn({ method: "GET" }).handler(async () => {
  try {
    const s = await q1(
      `select registration_enabled, login_enabled, idle_logout_seconds, idle_logout_enabled,
              site_public_url, feed_polls_enabled, feed_reactions_enabled, feed_trending_enabled
       from site_settings limit 1`,
    );
    return {
      registrationEnabled: s?.registration_enabled !== false,
      loginEnabled: s?.login_enabled !== false,
      idleLogoutSeconds: Math.max(30, Number(s?.idle_logout_seconds || 1800)),
      idleLogoutEnabled: s?.idle_logout_enabled !== false,
      sitePublicUrl: s?.site_public_url || SITE_DEFAULT_URL,
      feedPolls: s?.feed_polls_enabled !== false,
      feedReactions: s?.feed_reactions_enabled !== false,
      feedTrending: s?.feed_trending_enabled !== false,
    };
  } catch {
    return {
      registrationEnabled: true,
      loginEnabled: true,
      idleLogoutSeconds: 1800,
      idleLogoutEnabled: true,
      sitePublicUrl: SITE_DEFAULT_URL,
      feedPolls: true,
      feedReactions: true,
      feedTrending: true,
    };
  }
});

export const adminSetAuthGatesFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    registrationEnabled?: boolean;
    loginEnabled?: boolean;
    idleLogoutSeconds?: number;
    idleLogoutEnabled?: boolean;
    sitePublicUrl?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    await q(
      `update site_settings set
        registration_enabled = coalesce($1, registration_enabled),
        login_enabled = coalesce($2, login_enabled),
        idle_logout_seconds = coalesce($3, idle_logout_seconds),
        idle_logout_enabled = coalesce($4, idle_logout_enabled),
        site_public_url = coalesce($5, site_public_url)`,
      [
        data.registrationEnabled ?? null,
        data.loginEnabled ?? null,
        data.idleLogoutSeconds ?? null,
        data.idleLogoutEnabled ?? null,
        data.sitePublicUrl ?? null,
      ],
    );
    return { ok: true };
  });

// ─── Fixtures & prediction pools ────────────────────────────────────────────

export const listFixturesFn = createLocalFn({ method: "GET" })
  .validator((d: { limit?: number } = {}) => d)
  .handler(async ({ data }) => {
    const fixtures = await q(
      `select * from match_fixtures where published = true
       order by kickoff_at nulls last, created_at desc limit $1`,
      [Math.min(40, data?.limit || 20)],
    );
    return { fixtures };
  });

export const listOpenMarketsFn = createLocalFn({ method: "GET" }).handler(async () => {
  const markets = await q(
    `select m.*, f.home_team, f.away_team, f.league, f.kickoff_at, f.status as fixture_status
     from prediction_markets m
     join match_fixtures f on f.id = m.fixture_id
     where m.status = 'open' and f.published = true
     order by f.kickoff_at nulls last
     limit 50`,
  );
  return {
    markets: markets.map((m: any) => ({
      ...m,
      options: (() => {
        try {
          return JSON.parse(m.options_json || "[]");
        } catch {
          return [];
        }
      })(),
    })),
  };
});

export const adminSaveFixtureFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    homeTeam: string;
    awayTeam: string;
    league?: string;
    kickoffAt?: string;
    status?: string;
    homeScore?: number;
    awayScore?: number;
    published?: boolean;
  }) => d)
  .handler(async ({ data, context }: any) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    const id = data.id || crypto.randomUUID();
    if (data.id) {
      await q(
        `update match_fixtures set home_team=$2, away_team=$3, league=$4, kickoff_at=$5,
         status=$6, home_score=$7, away_score=$8, published=$9, updated_at=now() where id=$1`,
        [
          data.id,
          data.homeTeam,
          data.awayTeam,
          data.league || "",
          data.kickoffAt || null,
          data.status || "scheduled",
          data.homeScore ?? null,
          data.awayScore ?? null,
          data.published !== false,
        ],
      );
    } else {
      await q(
        `insert into match_fixtures (id, home_team, away_team, league, kickoff_at, status, published, source)
         values ($1,$2,$3,$4,$5,$6,$7,'manual')`,
        [
          id,
          data.homeTeam,
          data.awayTeam,
          data.league || "",
          data.kickoffAt || null,
          data.status || "scheduled",
          data.published !== false,
        ],
      );
    }
    return { ok: true, id };
  });

export const adminCreateMarketFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    fixtureId: string;
    marketType: string;
    title: string;
    options: { key: string; label: string }[];
    stakeCents: number;
    payoutCents: number;
  }) => d)
  .handler(async ({ data, context }: any) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    const id = crypto.randomUUID();
    await q(
      `insert into prediction_markets
       (id, fixture_id, market_type, title, options_json, stake_cents, payout_cents, status)
       values ($1,$2,$3,$4,$5,$6,$7,'open')`,
      [
        id,
        data.fixtureId,
        data.marketType,
        data.title,
        JSON.stringify(data.options || []),
        data.stakeCents,
        data.payoutCents,
      ],
    );
    return { ok: true, id };
  });

/** Place a paid prediction — requires login; payment via STK or other methods */
export const placePredictionBetFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    marketId: string;
    optionKey: string;
    paymentMethod?: string;
    paymentRef?: string;
    markPaid?: boolean;
  }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required to predict.");
    const market = await q1(
      `select * from prediction_markets where id = $1 and status = 'open'`,
      [data.marketId],
    );
    if (!market) throw new Error("Market not open.");
    const id = crypto.randomUUID();
    await q(
      `insert into prediction_bets
       (id, market_id, fixture_id, user_id, option_key, stake_cents, potential_payout_cents,
        status, payment_status, payment_method, payment_ref, paid_at)
       values ($1,$2,$3,$4,$5,$6,$7,'pending',$8,$9,$10,$11)`,
      [
        id,
        market.id,
        market.fixture_id,
        userId,
        data.optionKey,
        market.stake_cents,
        market.payout_cents,
        data.markPaid ? "paid" : "unpaid",
        data.paymentMethod || "",
        data.paymentRef || "",
        data.markPaid ? new Date().toISOString() : null,
      ],
    );
    return {
      ok: true,
      betId: id,
      stakeCents: market.stake_cents,
      payoutCents: market.payout_cents,
      message: data.markPaid
        ? "Prediction recorded."
        : "Complete payment to activate your prediction.",
    };
  });

export const settleMarketFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { marketId: string; winningOptionKey: string }) => d)
  .handler(async ({ data, context }: any) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    await q(
      `update prediction_bets set status = 'won', settled_at = now()
       where market_id = $1 and option_key = $2 and payment_status = 'paid'`,
      [data.marketId, data.winningOptionKey],
    );
    await q(
      `update prediction_bets set status = 'lost', settled_at = now()
       where market_id = $1 and option_key <> $2 and payment_status = 'paid'`,
      [data.marketId, data.winningOptionKey],
    );
    await q(
      `update prediction_markets set status = 'settled', auto_settled = true where id = $1`,
      [data.marketId],
    );
    return { ok: true };
  });

/** Pull free public fixtures (football-data.org style placeholder; admin can also enter manually) */
export const syncFixturesFromApiFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    // Free demo: use open football-data.org competitions if API key in env; else no-op seed
    const key = process.env.FOOTBALL_DATA_API_KEY || "";
    let added = 0;
    if (key) {
      try {
        const res = await fetch(
          "https://api.football-data.org/v4/matches?status=SCHEDULED&limit=15",
          { headers: { "X-Auth-Token": key } },
        );
        if (res.ok) {
          const json: any = await res.json();
          for (const m of json.matches || []) {
            const home = m.homeTeam?.name || "Home";
            const away = m.awayTeam?.name || "Away";
            const id = crypto.randomUUID();
            await q(
              `insert into match_fixtures
               (id, external_id, league, home_team, away_team, kickoff_at, status, source, published)
               values ($1,$2,$3,$4,$5,$6,'scheduled','api',true)
               on conflict do nothing`,
              [
                id,
                String(m.id || ""),
                m.competition?.name || "",
                home,
                away,
                m.utcDate || null,
              ],
            ).catch(() => null);
            added++;
          }
        }
      } catch {
        /* */
      }
    }
    return {
      ok: true,
      added,
      note: key
        ? `Synced ${added} fixtures.`
        : "Set FOOTBALL_DATA_API_KEY for auto sync, or add fixtures manually in Desk.",
    };
  });

// ─── Savings products ───────────────────────────────────────────────────────

export const listSavingsProductsFn = createLocalFn({ method: "GET" }).handler(async () => {
  try {
    const products = await q(
      `select * from savings_products where enabled = true order by sort_order`,
    );
    return { products };
  } catch {
    return { products: [] };
  }
});

export const buySharesFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { productId: string; shares: number; markPaid?: boolean }) => d)
  .handler(async ({ data, context }) => {
    const userId = (context as any)?.userId;
    if (!userId) throw new Error("Sign in required");
    const p = await q1(
      `select * from savings_products where id = $1 and enabled = true and product_type = 'shares'`,
      [data.productId],
    );
    if (!p) throw new Error("Shares product not available");
    const shares = Math.max(1, Math.floor(data.shares));
    const amount = shares * (p.share_price_cents || 0);
    await q(
      `insert into savings_share_holdings (id, product_id, user_id, shares, amount_cents)
       values ($1,$2,$3,$4,$5)
       on conflict (product_id, user_id) do update set
         shares = savings_share_holdings.shares + excluded.shares,
         amount_cents = savings_share_holdings.amount_cents + excluded.amount_cents`,
      [crypto.randomUUID(), p.id, userId, shares, amount],
    );
    return { ok: true, amountCents: amount, shares };
  });

export const adminSaveSavingsProductFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    id?: string;
    name: string;
    slug?: string;
    description?: string;
    productType?: string;
    minCents?: number;
    sharePriceCents?: number;
    managerUserId?: string;
    enabled?: boolean;
    termsMd?: string;
  }) => d)
  .handler(async ({ data, context }: any) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    const id = data.id || crypto.randomUUID();
    const slug =
      data.slug ||
      data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .slice(0, 60);
    if (data.id) {
      await q(
        `update savings_products set name=$2, description=$3, product_type=$4, min_cents=$5,
         share_price_cents=$6, manager_user_id=$7, enabled=$8, terms_md=$9 where id=$1`,
        [
          data.id,
          data.name,
          data.description || "",
          data.productType || "save",
          data.minCents ?? 10000,
          data.sharePriceCents ?? 0,
          data.managerUserId || "",
          data.enabled !== false,
          data.termsMd || "",
        ],
      );
    } else {
      await q(
        `insert into savings_products
         (id, name, slug, description, product_type, min_cents, share_price_cents, manager_user_id, enabled, terms_md)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
        [
          id,
          data.name,
          slug,
          data.description || "",
          data.productType || "save",
          data.minCents ?? 10000,
          data.sharePriceCents ?? 0,
          data.managerUserId || "",
          data.enabled !== false,
          data.termsMd || "",
        ],
      );
    }
    return { ok: true, id };
  });

// ─── Messaging ──────────────────────────────────────────────────────────────

export const listMyThreadsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = String((context as any)?.userId || (context as any)?.userId || "");
    if (!userId) return { threads: [], allowed: false };
    // Role gate: subscribers cannot use the message box
    let role = "";
    try {
      const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
      role = String((rows[0] as any)?.role || "");
      if (!canUseInAppMessaging(role)) {
        return { threads: [], allowed: false, reason: "public_contact_only" };
      }
    } catch {
      return { threads: [], allowed: false };
    }
    const threads = await q(
      `select t.* from message_threads t
       join message_participants p on p.thread_id = t.id
       where p.user_id = $1 order by t.created_at desc limit 50`,
      [userId],
    );
    return {
      threads,
      allowed: true,
      adminOnly: !["admin", "super_admin", "editor", "support"].includes(role.toLowerCase()),
      hint: "This inbox is for messaging LedgerlinePress admin / desk staff only — not other authors.",
    };
  });

export const sendMessageFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: {
    threadId?: string;
    toUserId?: string;
    body: string;
    subject?: string;
    channel?: string;
    phoneDest?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    const userId = String((context as any)?.userId || (context as any)?.userId || "");
    if (!userId) throw new Error("Sign in required");
    let role = "";
    try {
      const rows = await q(`select role from profiles where user_id = $1 limit 1`, [userId]);
      role = String((rows[0] as any)?.role || "").toLowerCase();
      if (!canUseInAppMessaging(role)) {
        throw new Error(
          "In-app messaging is for staff and promoted contributors. Please use Contact, Help, or email.",
        );
      }
    } catch (e) {
      if (e instanceof Error && e.message.includes("In-app messaging")) throw e;
      throw new Error("Could not verify messaging access.");
    }

    const isStaff = ["admin", "super_admin", "editor", "support", "moderator"].includes(role);
    if (data.threadId && !isStaff) {
      const member = await q(
        `select 1 from message_participants where thread_id = $1 and user_id = $2 limit 1`,
        [data.threadId, userId],
      );
      if (!member.length) throw new Error("Thread not found.");
    }
    // Authors and other non-staff may only message desk admin — never other authors.
    let recipientId = data.toUserId ? String(data.toUserId) : "";
    if (!isStaff) {
      const admins = await q(
        `select user_id from profiles
         where role in ('admin','super_admin') and user_id <> $1
         order by created_at asc limit 5`,
        [userId],
      );
      if (!admins.length) {
        throw new Error("No admin is available to receive messages right now. Use Contact or email instead.");
      }
      // Prefer explicit admin target only if it is actually staff; otherwise first admin.
      let okTarget = "";
      if (recipientId) {
        const check = await q(
          `select user_id, role from profiles where user_id = $1 limit 1`,
          [recipientId],
        );
        const r = String((check[0] as any)?.role || "").toLowerCase();
        if (["admin", "super_admin", "editor", "support"].includes(r)) {
          okTarget = recipientId;
        }
      }
      recipientId = okTarget || String((admins[0] as any).user_id);
    } else if (!recipientId && !data.threadId) {
      // Staff starting a new thread still need a participant; optional
    }

    let threadId = data.threadId;
    if (!threadId) {
      // Reuse open admin thread for this author when messaging desk
      if (!isStaff && recipientId) {
        const existing = await q(
          `select t.id from message_threads t
           join message_participants a on a.thread_id = t.id and a.user_id = $1
           join message_participants b on b.thread_id = t.id and b.user_id = $2
           order by t.created_at desc limit 1`,
          [userId, recipientId],
        );
        if (existing[0]) threadId = String((existing[0] as any).id);
      }
    }
    if (!threadId) {
      threadId = crypto.randomUUID();
      await q(`insert into message_threads (id, subject, created_by) values ($1,$2,$3)`, [
        threadId,
        data.subject || (isStaff ? "" : "Message to admin"),
        userId,
      ]);
      await q(`insert into message_participants (thread_id, user_id) values ($1,$2)`, [
        threadId,
        userId,
      ]);
      if (recipientId) {
        await q(
          `insert into message_participants (thread_id, user_id) values ($1,$2) on conflict do nothing`,
          [threadId, recipientId],
        );
      }
    } else if (!isStaff) {
      // Ensure author is not expanding a thread to include non-admin peers via toUserId
      // (participants already set when thread was created)
    }

    const id = crypto.randomUUID();
    await q(
      `insert into in_app_messages (id, thread_id, sender_id, body, channel, phone_dest, status)
       values ($1,$2,$3,$4,$5,$6,'sent')`,
      [
        id,
        threadId,
        userId,
        data.body,
        data.channel || "in_app",
        data.phoneDest || "",
      ],
    );
    return {
      ok: true,
      threadId,
      messageId: id,
      adminOnly: !isStaff,
      message: isStaff ? "Message sent." : "Message sent to LedgerlinePress admin.",
    };
  });

// ─── Site errors ────────────────────────────────────────────────────────────

export const logSiteErrorFn = createLocalFn({ method: "POST" })
  .validator((d: {
    level?: string;
    source?: string;
    message: string;
    stack?: string;
    path?: string;
  }) => d)
  .handler(async ({ data, context }) => {
    await q(
      `insert into site_error_logs (id, level, source, message, stack, path, user_id)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [
        crypto.randomUUID(),
        data.level || "error",
        data.source || "client",
        data.message.slice(0, 2000),
        (data.stack || "").slice(0, 4000),
        data.path || "",
        (context as any)?.userId || "",
      ],
    ).catch(() => null);
    return { ok: true };
  });

export const adminListSiteErrorsFn = createLocalFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }: any) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    const errors = await q(
      `select * from site_error_logs order by created_at desc limit 200`,
    );
    return { errors };
  });

export const adminResolveSiteErrorFn = createLocalFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((d: { id: string }) => d)
  .handler(async ({ data, context }: any) => {
    if (!(await callerIsAdmin(context))) throw new Error("Admins only");
    await q(`update site_error_logs set resolved = true where id = $1`, [data.id]);
    return { ok: true };
  });
