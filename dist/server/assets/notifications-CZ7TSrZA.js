import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as brandNotificationTitle, i as brandNotificationBody } from "./ledgerlinepress-branding-Bfqut3NM.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-C8Nnoz5L.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/notifications.ts
/**
* Topic email subscriptions, favorites, in-app notifications, awards, messaging.
*/
var notifications_exports = /* @__PURE__ */ __exportAll({
	getNotifySettings: () => getNotifySettings,
	myNotificationsFn: () => myNotificationsFn,
	myTopicsFn: () => myTopicsFn,
	notifyArticleDecision: () => notifyArticleDecision,
	pushNotification: () => pushNotification,
	setTopicFn: () => setTopicFn
});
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
/** Called when article decision is approved/rejected */
async function notifyArticleDecision(input) {
	const settings = await getNotifySettings();
	const sql = await getSql();
	if (input.decision === "approved") {
		await pushNotification({
			userId: input.authorId,
			kind: "approval",
			title: "LedgerlinePress: Post approved",
			body: `“${input.title}” was approved and is published.${input.note ? " " + input.note : ""}`,
			href: "/desk",
			meta: { articleId: input.articleId }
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
				} catch {}
			}
			if (settings.awardNotifyAuthor) {
				const amountLabel = formatMoney(settings.awardPerPostCents, currency);
				await pushNotification({
					userId: input.authorId,
					kind: "award",
					title: "Award deposited",
					body: `Your post “${input.title}” was approved. ${amountLabel} was added to your account.`,
					href: "/desk",
					meta: {
						articleId: input.articleId,
						amountCents: settings.awardPerPostCents,
						currency
					}
				});
			}
		}
	} else await pushNotification({
		userId: input.authorId,
		kind: "rejection",
		title: "Post not approved",
		body: `“${input.title}” was not approved.${input.note ? " " + input.note : ""}`,
		href: "/desk",
		meta: { articleId: input.articleId }
	});
}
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
var myNotificationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("7a452334f6ba544d81850a3ab34ddf82bb601d64f5f4447f46b470bf587d698f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("6531a0c32f03fa12c9492435841679c0c4b5b774a55d57c9ff49f28f3a3075ac"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("e2167080a39a88f42130db86bc0d4d410b313a2cff5ba16838bba2ce4acf2745"));
var myTopicsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("eb9b6a20eb51abee17bc38a07a31b6bc900bbc2e7e5f53f7f573897f8a56b8f5"));
var setTopicFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("e274886015373f1b011bdfe082756b4612ea06d258ac1e7825c1677299fff4d8"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("dbf9e18a82de48fc94a21db0896b5d4752f9864ef204e9289a88a1b2394b8285"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("a5a27d1cc29040281268f8347293373417518bd4c2a05a005a57d40eb4d7d05c"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4a5edc9fdfd944995d63b7ca9a26eb1765ce4f0c6c4ab2e169df888dbdae52bc"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("7741607b4803784d166e582cd43a673f8fd57cbd9c1f987c2ac349f9e0b0a9db"));
createServerFn({ method: "GET" }).handler(createSsrRpc("70bebb949b6201aba3588b531ef921da57ff15cf24ea8a0abbad379172812561"));
//#endregion
export { setTopicFn as i, myTopicsFn as n, notifications_exports as r, myNotificationsFn as t };

//# sourceMappingURL=notifications-CZ7TSrZA.js.map