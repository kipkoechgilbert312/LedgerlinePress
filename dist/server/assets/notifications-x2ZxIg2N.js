import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-ouI8xIS_.js";
import { a as brandNotificationTitle, i as brandNotificationBody, n as brandBody, o as brandSubject } from "./ledgerlinepress-branding-Bfqut3NM.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/notifications.ts?tss-serverfn-split
/**
* Topic email subscriptions, favorites, in-app notifications, awards, messaging.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function getNotifySettings() {
	const r = (await (await getSql())`
    select email_topics_json, award_per_approved_post, award_per_post_cents,
           award_notify_author, admin_message_email, author_message_email, currency
    from site_settings where id = 1
  `)[0] || {};
	let topics = [];
	try {
		topics = JSON.parse(String(r.email_topics_json || "[]"));
	} catch {
		topics = [];
	}
	if (!topics.length) topics = [
		{
			id: "football",
			label: "Football updates"
		},
		{
			id: "politics",
			label: "Politics"
		},
		{
			id: "business",
			label: "Business"
		},
		{
			id: "tech",
			label: "Technology"
		},
		{
			id: "health",
			label: "Health"
		},
		{
			id: "general",
			label: "General news"
		}
	];
	return {
		topics,
		awardPerApprovedPost: flag(r.award_per_approved_post),
		awardPerPostCents: num(r.award_per_post_cents),
		awardNotifyAuthor: r.award_notify_author === void 0 || r.award_notify_author === null ? true : flag(r.award_notify_author),
		adminMessageEmail: r.admin_message_email === void 0 || r.admin_message_email === null ? true : flag(r.admin_message_email),
		authorMessageEmail: r.author_message_email === void 0 || r.author_message_email === null ? true : flag(r.author_message_email),
		currency: text(r.currency) || "KES"
	};
}
async function pushNotification(input) {
	const title = brandNotificationTitle(input.title);
	const body = brandNotificationBody(input.body || "");
	const sql = await getSql();
	const id = crypto.randomUUID();
	await sql`
    insert into notifications (id, user_id, kind, title, body, href, meta)
    values (
      ${id}, ${input.userId}, ${input.kind},
      ${title.slice(0, 200)}, ${body.slice(0, 2e3)},
      ${(input.href || "").slice(0, 300)},
      ${JSON.stringify(input.meta || {})}::jsonb
    )
  `;
	return id;
}
async function tryEmail(to, subject, body) {
	try {
		const r = (await (await getSql())`
      select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
      from site_settings where id = 1
    `)[0] || {};
		if (!text(r.smtp_host) || !text(r.smtp_from_email)) return;
		const nodemailer = await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default)).catch(() => null);
		if (!nodemailer) return;
		await nodemailer.createTransport({
			host: text(r.smtp_host),
			port: num(r.smtp_port) || 587,
			secure: flag(r.smtp_secure),
			auth: text(r.smtp_user) ? {
				user: text(r.smtp_user),
				pass: text(r.smtp_password)
			} : void 0
		}).sendMail({
			from: `"${text(r.smtp_from_name) || "LedgerlinePress"}" <${text(r.smtp_from_email)}>`,
			to,
			subject: brandSubject(subject),
			text: brandBody(body)
		});
	} catch (e) {
		console.error("[notify email]", e);
	}
}
/** Called when article decision is approved/rejected */
function formatMoney(cents, currency) {
	try {
		return new Intl.NumberFormat(void 0, {
			style: "currency",
			currency
		}).format(cents / 100);
	} catch {
		return `${currency} ${(cents / 100).toFixed(2)}`;
	}
}
async function listNotifications(userId, limit = 30) {
	return (await (await getSql())`
    select id, kind, title, body, href, read_at, meta, created_at
    from notifications where user_id = ${userId}
    order by created_at desc limit ${limit}
  `).map((r) => ({
		id: text(r.id),
		kind: text(r.kind),
		title: text(r.title),
		body: text(r.body),
		href: text(r.href),
		read: Boolean(r.read_at),
		meta: r.meta ?? null,
		createdAt: text(r.created_at)
	}));
}
async function markNotificationRead(userId, id) {
	await (await getSql())`
    update notifications set read_at = now()
    where id = ${id} and user_id = ${userId}
  `;
}
async function markAllNotificationsRead(userId) {
	await (await getSql())`update notifications set read_at = now() where user_id = ${userId} and read_at is null`;
}
async function listMyTopics(userId) {
	const settings = await getNotifySettings();
	const rows = await (await getSql())`
    select topic_id, active from email_subscriptions where user_id = ${userId}
  `;
	const map = new Map(rows.map((r) => [text(r.topic_id), flag(r.active)]));
	return settings.topics.map((t) => ({
		id: t.id,
		label: t.label,
		subscribed: map.has(t.id) ? Boolean(map.get(t.id)) : false
	}));
}
async function setTopicSubscription(userId, topicId, active) {
	await (await getSql())`
    insert into email_subscriptions (user_id, topic_id, active, updated_at)
    values (${userId}, ${topicId}, ${active}, now())
    on conflict (user_id, topic_id) do update set active = ${active}, updated_at = now()
  `;
}
async function toggleFavorite(userId, articleId) {
	const sql = await getSql();
	if ((await sql`
    select 1 from post_favorites where user_id = ${userId} and article_id = ${articleId}
  `)[0]) {
		await sql`delete from post_favorites where user_id = ${userId} and article_id = ${articleId}`;
		return { favorited: false };
	}
	await sql`
    insert into post_favorites (user_id, article_id) values (${userId}, ${articleId})
    on conflict do nothing
  `;
	return { favorited: true };
}
async function sendDashboardMessage(input) {
	const sql = await getSql();
	const role = text((await sql`select role from profiles where user_id = ${input.fromUserId}`)[0]?.role).toLowerCase();
	const isStaff = role === "admin" || role === "super_admin" || role === "editor";
	let audience = input.audience;
	let toUserId = input.toUserId || "";
	if (!isStaff) {
		audience = "admin";
		toUserId = "admin";
	} else if (audience === "user") {
		if (!toUserId) throw new Error("Choose a member to message.");
	} else if (audience === "authors") toUserId = "";
	else if (audience === "admin") toUserId = "admin";
	const subject = (input.subject || "").trim().slice(0, 200) || "(no subject)";
	const body = (input.body || "").trim().slice(0, 5e3);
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
	if (audience === "admin" && settings.adminMessageEmail) try {
		const adminEmail = process.env.FOUNDING_ADMIN_EMAIL || "kipkoechgilbert372@gmail.com";
		if (adminEmail) await tryEmail(adminEmail, `[Ledgerline] ${subject}`, body);
	} catch {}
	if (audience === "user" && toUserId && settings.authorMessageEmail) await pushNotification({
		userId: toUserId,
		kind: "message",
		title: subject,
		body: body.slice(0, 300),
		href: "/my-dashboard"
	});
	if (audience === "authors") {
		const people = await sql`
      select user_id from profiles
      where role in (
        'author', 'writer', 'editor', 'columnist', 'specialist', 'recipe_chef',
        'community_reporter', 'career_adviser', 'football_analyst', 'hope_contributor'
      )
      and coalesce(status, 'active') <> 'blocked'
    `;
		for (const p of people) await pushNotification({
			userId: text(p.user_id),
			kind: "system",
			title: subject,
			body: body.slice(0, 300),
			href: "/my-dashboard"
		});
	}
	return { id };
}
async function listDashboardMessages(userId, role) {
	const sql = await getSql();
	const r = (role || "").toLowerCase();
	if (r === "admin" || r === "super_admin" || r === "editor") return (await sql`
      select * from dashboard_messages
      where audience = 'admin'
         or audience = 'authors'
         or to_user_id = ${userId}
         or from_user_id = ${userId}
      order by created_at desc limit 80
    `).map(mapMsg);
	return (await sql`
    select * from dashboard_messages
    where to_user_id = ${userId}
       or audience = 'authors'
       or (audience = 'admin' and from_user_id = ${userId})
    order by created_at desc limit 50
  `).map(mapMsg);
}
function mapMsg(r) {
	return {
		id: text(r.id),
		fromUserId: text(r.from_user_id),
		toUserId: text(r.to_user_id),
		audience: text(r.audience),
		subject: text(r.subject),
		body: text(r.body),
		createdAt: text(r.created_at),
		read: Boolean(r.read_at)
	};
}
async function manualAward(adminId, input) {
	const sql = await getSql();
	const currency = (await getNotifySettings()).currency;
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
		} catch {}
	}
	const amountLabel = formatMoney(input.amountCents, currency);
	await pushNotification({
		userId: input.userId,
		kind: "award",
		title: "Award deposited",
		body: `${amountLabel} was added to your account.${input.reason ? " " + input.reason : ""}`,
		href: "/desk",
		meta: {
			amountCents: input.amountCents,
			currency
		}
	});
	return {
		id,
		amountLabel
	};
}
var myNotificationsFn_createServerFn_handler = createServerRpc({
	id: "7a452334f6ba544d81850a3ab34ddf82bb601d64f5f4447f46b470bf587d698f",
	name: "myNotificationsFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => myNotificationsFn.__executeServer(opts));
var myNotificationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myNotificationsFn_createServerFn_handler, async ({ context }) => listNotifications(context.userId));
var markNotificationReadFn_createServerFn_handler = createServerRpc({
	id: "6531a0c32f03fa12c9492435841679c0c4b5b774a55d57c9ff49f28f3a3075ac",
	name: "markNotificationReadFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => markNotificationReadFn.__executeServer(opts));
var markNotificationReadFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(markNotificationReadFn_createServerFn_handler, async ({ context, data }) => {
	await markNotificationRead(context.userId, data.id);
	return { ok: true };
});
var markAllNotificationsReadFn_createServerFn_handler = createServerRpc({
	id: "e2167080a39a88f42130db86bc0d4d410b313a2cff5ba16838bba2ce4acf2745",
	name: "markAllNotificationsReadFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => markAllNotificationsReadFn.__executeServer(opts));
var markAllNotificationsReadFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(markAllNotificationsReadFn_createServerFn_handler, async ({ context }) => {
	await markAllNotificationsRead(context.userId);
	return { ok: true };
});
var myTopicsFn_createServerFn_handler = createServerRpc({
	id: "eb9b6a20eb51abee17bc38a07a31b6bc900bbc2e7e5f53f7f573897f8a56b8f5",
	name: "myTopicsFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => myTopicsFn.__executeServer(opts));
var myTopicsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myTopicsFn_createServerFn_handler, async ({ context }) => listMyTopics(context.userId));
var setTopicFn_createServerFn_handler = createServerRpc({
	id: "e274886015373f1b011bdfe082756b4612ea06d258ac1e7825c1677299fff4d8",
	name: "setTopicFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => setTopicFn.__executeServer(opts));
var setTopicFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(setTopicFn_createServerFn_handler, async ({ context, data }) => {
	await setTopicSubscription(context.userId, data.topicId, data.active);
	return { ok: true };
});
var toggleFavoriteFn_createServerFn_handler = createServerRpc({
	id: "dbf9e18a82de48fc94a21db0896b5d4752f9864ef204e9289a88a1b2394b8285",
	name: "toggleFavoriteFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => toggleFavoriteFn.__executeServer(opts));
var toggleFavoriteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(toggleFavoriteFn_createServerFn_handler, async ({ context, data }) => toggleFavorite(context.userId, data.articleId));
var sendMessageFn_createServerFn_handler = createServerRpc({
	id: "a5a27d1cc29040281268f8347293373417518bd4c2a05a005a57d40eb4d7d05c",
	name: "sendMessageFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => sendMessageFn.__executeServer(opts));
var sendMessageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(sendMessageFn_createServerFn_handler, async ({ context, data }) => sendDashboardMessage({
	fromUserId: context.userId,
	toUserId: data.toUserId,
	audience: data.audience,
	subject: data.subject,
	body: data.body
}));
var listMessagesFn_createServerFn_handler = createServerRpc({
	id: "4a5edc9fdfd944995d63b7ca9a26eb1765ce4f0c6c4ab2e169df888dbdae52bc",
	name: "listMessagesFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => listMessagesFn.__executeServer(opts));
var listMessagesFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listMessagesFn_createServerFn_handler, async ({ context }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	return listDashboardMessages(context.userId, text(rows[0]?.role) || "subscriber");
});
var manualAwardFn_createServerFn_handler = createServerRpc({
	id: "7741607b4803784d166e582cd43a673f8fd57cbd9c1f987c2ac349f9e0b0a9db",
	name: "manualAwardFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => manualAwardFn.__executeServer(opts));
var manualAwardFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(manualAwardFn_createServerFn_handler, async ({ context, data }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	return manualAward(context.userId, data);
});
var notifySettingsPublicFn_createServerFn_handler = createServerRpc({
	id: "70bebb949b6201aba3588b531ef921da57ff15cf24ea8a0abbad379172812561",
	name: "notifySettingsPublicFn",
	filename: "src/lib/news/notifications.ts"
}, (opts) => notifySettingsPublicFn.__executeServer(opts));
var notifySettingsPublicFn = createServerFn({ method: "GET" }).handler(notifySettingsPublicFn_createServerFn_handler, async () => {
	const s = await getNotifySettings();
	return {
		topics: s.topics,
		currency: s.currency
	};
});
//#endregion
export { listMessagesFn_createServerFn_handler, manualAwardFn_createServerFn_handler, markAllNotificationsReadFn_createServerFn_handler, markNotificationReadFn_createServerFn_handler, myNotificationsFn_createServerFn_handler, myTopicsFn_createServerFn_handler, notifySettingsPublicFn_createServerFn_handler, sendMessageFn_createServerFn_handler, setTopicFn_createServerFn_handler, toggleFavoriteFn_createServerFn_handler };

//# sourceMappingURL=notifications-x2ZxIg2N.js.map