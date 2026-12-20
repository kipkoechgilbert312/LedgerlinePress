import { brandEmailFrom, brandSubject, brandBody, brandNotificationTitle, brandNotificationBody } from "./ledgerlinepress-branding";
/**
 * Topic email subscriptions, favorites, in-app notifications, awards, messaging.
 */
import { getSql } from "@/lib/db";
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

export async function getNotifySettings() {
  const sql = await getSql();
  const rows = await sql`
    select email_topics_json, award_per_approved_post, award_per_post_cents,
           award_notify_author, admin_message_email, author_message_email, currency
    from site_settings where id = 1
  `;
  const r = rows[0] || {};
  let topics: { id: string; label: string }[] = [];
  try {
    topics = JSON.parse(String(r.email_topics_json || "[]"));
  } catch {
    topics = [];
  }
  if (!topics.length) {
    topics = [
      { id: "football", label: "Football updates" },
      { id: "politics", label: "Politics" },
      { id: "business", label: "Business" },
      { id: "tech", label: "Technology" },
      { id: "health", label: "Health" },
      { id: "general", label: "General news" },
    ];
  }
  return {
    topics,
    awardPerApprovedPost: flag(r.award_per_approved_post),
    awardPerPostCents: num(r.award_per_post_cents),
    awardNotifyAuthor: r.award_notify_author === undefined || r.award_notify_author === null ? true : flag(r.award_notify_author),
    adminMessageEmail: r.admin_message_email === undefined || r.admin_message_email === null ? true : flag(r.admin_message_email),
    authorMessageEmail: r.author_message_email === undefined || r.author_message_email === null ? true : flag(r.author_message_email),
    currency: text(r.currency) || "KES",
  };
}

export async function pushNotification(input: {
  userId: string;
  kind: string;
  title: string;
  body: string;
  href?: string;
  meta?: Record<string, any>;
}) {
  const title = brandNotificationTitle(input.title);
  const body = brandNotificationBody(input.body || "");
  const sql = await getSql();
  const id = crypto.randomUUID();
  await sql`
    insert into notifications (id, user_id, kind, title, body, href, meta)
    values (
      ${id}, ${input.userId}, ${input.kind},
      ${title.slice(0, 200)}, ${body.slice(0, 2000)},
      ${(input.href || "").slice(0, 300)},
      ${JSON.stringify(input.meta || {})}::jsonb
    )
  `;
  return id;
}

async function tryEmail(to: string, subject: string, body: string) {
  try {
    const sql = await getSql();
    const rows = await sql`
      select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
      from site_settings where id = 1
    `;
    const r = rows[0] || {};
    if (!text(r.smtp_host) || !text(r.smtp_from_email)) return;
    const nodemailer = await import("nodemailer").catch(() => null);
    if (!nodemailer) return;
    const transport = nodemailer.createTransport({
      host: text(r.smtp_host),
      port: num(r.smtp_port) || 587,
      secure: flag(r.smtp_secure),
      auth: text(r.smtp_user) ? { user: text(r.smtp_user), pass: text(r.smtp_password) } : undefined,
    });
    await transport.sendMail({
      from: `"${text(r.smtp_from_name) || "LedgerlinePress"}" <${text(r.smtp_from_email)}>`,
      to,
      subject: brandSubject(subject),
      text: brandBody(body),
    });
  } catch (e) {
    console.error("[notify email]", e);
  }
}

/** Called when article decision is approved/rejected */
export async function notifyArticleDecision(input: {
  authorId: string;
  articleId: string;
  title: string;
  decision: "approved" | "rejected";
  note?: string;
}) {
  const settings = await getNotifySettings();
  const sql = await getSql();

  if (input.decision === "approved") {
    await pushNotification({
      userId: input.authorId,
      kind: "approval",
      title: "LedgerlinePress: Post approved",
      body: `“${input.title}” was approved and is published.${input.note ? " " + input.note : ""}`,
      href: "/desk",
      meta: { articleId: input.articleId },
    });

    if (settings.awardPerApprovedPost && settings.awardPerPostCents > 0) {
      const awardId = crypto.randomUUID();
      const currency = settings.currency;
      await sql`
        insert into author_awards (id, user_id, article_id, amount_cents, currency, reason, created_by)
        values (
          ${awardId}, ${input.authorId}, ${input.articleId},
          ${settings.awardPerPostCents}, ${currency},
          ${"Per approved post"}, ${"system"}
        )
      `;
      // Credit balance if column exists
      try {
        await sql`
          update profiles set balance_cents = coalesce(balance_cents, 0) + ${settings.awardPerPostCents}
          where user_id = ${input.authorId}
        `;
      } catch {
        try {
          await sql`
            update profiles set earnings_balance = coalesce(earnings_balance, 0) + ${settings.awardPerPostCents}
            where user_id = ${input.authorId}
          `;
        } catch { /* */ }
      }
      if (settings.awardNotifyAuthor) {
        const amountLabel = formatMoney(settings.awardPerPostCents, currency);
        await pushNotification({
          userId: input.authorId,
          kind: "award",
          title: "Award deposited",
          body: `Your post “${input.title}” was approved. ${amountLabel} was added to your account.`,
          href: "/desk",
          meta: { articleId: input.articleId, amountCents: settings.awardPerPostCents, currency },
        });
      }
    }
  } else {
    await pushNotification({
      userId: input.authorId,
      kind: "rejection",
      title: "Post not approved",
      body: `“${input.title}” was not approved.${input.note ? " " + input.note : ""}`,
      href: "/desk",
      meta: { articleId: input.articleId },
    });
  }
}

function formatMoney(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`;
  }
}

export async function listNotifications(userId: string, limit = 30) {
  const sql = await getSql();
  const rows = await sql`
    select id, kind, title, body, href, read_at, meta, created_at
    from notifications where user_id = ${userId}
    order by created_at desc limit ${limit}
  `;
  return rows.map((r) => ({
    id: text(r.id),
    kind: text(r.kind),
    title: text(r.title),
    body: text(r.body),
    href: text(r.href),
    read: Boolean(r.read_at),
    meta: (r.meta ?? null) as Record<string, any> | null,
    createdAt: text(r.created_at),
  }));
}

export async function markNotificationRead(userId: string, id: string) {
  const sql = await getSql();
  await sql`
    update notifications set read_at = now()
    where id = ${id} and user_id = ${userId}
  `;
}

export async function markAllNotificationsRead(userId: string) {
  const sql = await getSql();
  await sql`update notifications set read_at = now() where user_id = ${userId} and read_at is null`;
}

// --- Topic subscriptions ---
export async function listMyTopics(userId: string) {
  const settings = await getNotifySettings();
  const sql = await getSql();
  const rows = await sql`
    select topic_id, active from email_subscriptions where user_id = ${userId}
  `;
  const map = new Map(rows.map((r) => [text(r.topic_id), flag(r.active)]));
  return settings.topics.map((t) => ({
    id: t.id,
    label: t.label,
    subscribed: map.has(t.id) ? Boolean(map.get(t.id)) : false,
  }));
}

export async function setTopicSubscription(userId: string, topicId: string, active: boolean) {
  const sql = await getSql();
  await sql`
    insert into email_subscriptions (user_id, topic_id, active, updated_at)
    values (${userId}, ${topicId}, ${active}, now())
    on conflict (user_id, topic_id) do update set active = ${active}, updated_at = now()
  `;
}

// --- Favorites ---
export async function toggleFavorite(userId: string, articleId: string) {
  const sql = await getSql();
  const exists = await sql`
    select 1 from post_favorites where user_id = ${userId} and article_id = ${articleId}
  `;
  if (exists[0]) {
    await sql`delete from post_favorites where user_id = ${userId} and article_id = ${articleId}`;
    return { favorited: false };
  }
  await sql`
    insert into post_favorites (user_id, article_id) values (${userId}, ${articleId})
    on conflict do nothing
  `;
  return { favorited: true };
}

// --- Messaging ---
export async function sendDashboardMessage(input: {
  fromUserId: string;
  toUserId?: string;
  audience: "user" | "authors" | "admin";
  subject: string;
  body: string;
}) {
  const sql = await getSql();
  const me = await sql`select role from profiles where user_id = ${input.fromUserId}`;
  const role = text(me[0]?.role).toLowerCase();
  const isStaff = role === "admin" || role === "super_admin" || role === "editor";

  // Non-admins may only message the admin desk — never broadcast or DM other members.
  let audience = input.audience;
  let toUserId = input.toUserId || "";
  if (!isStaff) {
    audience = "admin";
    toUserId = "admin";
  } else if (audience === "user") {
    if (!toUserId) throw new Error("Choose a member to message.");
  } else if (audience === "authors") {
    toUserId = "";
  } else if (audience === "admin") {
    toUserId = "admin";
  }

  const subject = (input.subject || "").trim().slice(0, 200) || "(no subject)";
  const body = (input.body || "").trim().slice(0, 5000);
  if (!body) throw new Error("Message body is required.");

  const id = crypto.randomUUID();
  await sql`
    insert into dashboard_messages (id, from_user_id, to_user_id, audience, subject, body)
    values (
      ${id}, ${input.fromUserId}, ${toUserId}, ${audience},
      ${subject}, ${body}
    )
  `;
  const settings = await getNotifySettings();
  if (audience === "admin" && settings.adminMessageEmail) {
    try {
      const adminEmail = process.env.FOUNDING_ADMIN_EMAIL || "kipkoechgilbert372@gmail.com";
      if (adminEmail) {
        await tryEmail(adminEmail, `[Ledgerline] ${subject}`, body);
      }
    } catch {
      /* */
    }
  }
  if (audience === "user" && toUserId && settings.authorMessageEmail) {
    await pushNotification({
      userId: toUserId,
      kind: "message",
      title: subject,
      body: body.slice(0, 300),
      href: "/my-dashboard",
    });
  }
  if (audience === "authors") {
    // Broadcast to writers / authors / contributors (not only legacy "writer" role)
    const people = await sql`
      select user_id from profiles
      where role in (
        'author', 'writer', 'editor', 'columnist', 'specialist', 'recipe_chef',
        'community_reporter', 'career_adviser', 'football_analyst', 'hope_contributor'
      )
      and coalesce(status, 'active') <> 'blocked'
    `;
    for (const p of people) {
      await pushNotification({
        userId: text(p.user_id),
        kind: "system",
        title: subject,
        body: body.slice(0, 300),
        href: "/my-dashboard",
      });
    }
  }
  return { id };
}

export async function listDashboardMessages(userId: string, role: string) {
  const sql = await getSql();
  const r = (role || "").toLowerCase();
  const isStaff = r === "admin" || r === "super_admin" || r === "editor";
  if (isStaff) {
    // Admin sees: notes to admin desk, broadcasts, and DMs they sent/received
    const rows = await sql`
      select * from dashboard_messages
      where audience = 'admin'
         or audience = 'authors'
         or to_user_id = ${userId}
         or from_user_id = ${userId}
      order by created_at desc limit 80
    `;
    return rows.map(mapMsg);
  }
  // Members: messages sent to them, broadcasts, and their own messages to admin (conversation history)
  const rows = await sql`
    select * from dashboard_messages
    where to_user_id = ${userId}
       or audience = 'authors'
       or (audience = 'admin' and from_user_id = ${userId})
    order by created_at desc limit 50
  `;
  return rows.map(mapMsg);
}

function mapMsg(r: Record<string, any>) {
  return {
    id: text(r.id),
    fromUserId: text(r.from_user_id),
    toUserId: text(r.to_user_id),
    audience: text(r.audience),
    subject: text(r.subject),
    body: text(r.body),
    createdAt: text(r.created_at),
    read: Boolean(r.read_at),
  };
}

export async function manualAward(adminId: string, input: {
  userId: string;
  articleId?: string;
  amountCents: number;
  reason?: string;
}) {
  const sql = await getSql();
  const settings = await getNotifySettings();
  const currency = settings.currency;
  const id = crypto.randomUUID();
  await sql`
    insert into author_awards (id, user_id, article_id, amount_cents, currency, reason, created_by)
    values (
      ${id}, ${input.userId}, ${input.articleId || ""},
      ${input.amountCents}, ${currency}, ${input.reason || "Admin award"}, ${adminId}
    )
  `;
  try {
    await sql`
      update profiles set balance_cents = coalesce(balance_cents, 0) + ${input.amountCents}
      where user_id = ${input.userId}
    `;
  } catch {
    try {
      await sql`
        update profiles set earnings_balance = coalesce(earnings_balance, 0) + ${input.amountCents}
        where user_id = ${input.userId}
      `;
    } catch { /* */ }
  }
  const amountLabel = formatMoney(input.amountCents, currency);
  await pushNotification({
    userId: input.userId,
    kind: "award",
    title: "Award deposited",
    body: `${amountLabel} was added to your account.${input.reason ? " " + input.reason : ""}`,
    href: "/desk",
    meta: { amountCents: input.amountCents, currency },
  });
  return { id, amountLabel };
}

// Server functions
export const myNotificationsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => listNotifications((context as any).userId));

export const markNotificationReadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ context, data }) => {
    await markNotificationRead((context as any).userId, data.id);
    return { ok: true };
  });

export const markAllNotificationsReadFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    await markAllNotificationsRead((context as any).userId);
    return { ok: true };
  });

export const myTopicsFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => listMyTopics((context as any).userId));

export const setTopicFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { topicId: string; active: boolean }) => input)
  .handler(async ({ context, data }) => {
    await setTopicSubscription((context as any).userId, data.topicId, data.active);
    return { ok: true };
  });

export const toggleFavoriteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { articleId: string }) => input)
  .handler(async ({ context, data }) => toggleFavorite((context as any).userId, data.articleId));

export const sendMessageFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: {
    audience: "user" | "authors" | "admin";
    toUserId?: string;
    subject: string;
    body: string;
  }) => input)
  .handler(async ({ context, data }) =>
    sendDashboardMessage({
      fromUserId: (context as any).userId,
      toUserId: data.toUserId,
      audience: data.audience,
      subject: data.subject,
      body: data.body,
    }),
  );

export const listMessagesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    return listDashboardMessages((context as any).userId, text(rows[0]?.role) || "subscriber");
  });

export const manualAwardFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { userId: string; articleId?: string; amountCents: number; reason?: string }) => input)
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const rows = await sql`select role from profiles where user_id = ${(context as any).userId}`;
    if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
    return manualAward((context as any).userId, data);
  });

export const notifySettingsPublicFn = createServerFn({ method: "GET" }).handler(async () => {
  const s = await getNotifySettings();
  return { topics: s.topics, currency: s.currency };
});
