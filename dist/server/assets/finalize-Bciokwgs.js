import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-ouI8xIS_.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/finalize.ts?tss-serverfn-split
/**
* Final platform features: registration geo, polls, rooms, security, traffic, cleanup, legal pages.
* Copy avoids get-rich-quick claims; frames activity as transparent participation metrics.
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
function clean(s, max) {
	return s.trim().replace(/\s+/g, " ").slice(0, max);
}
async function requireAdmin(sql, userId) {
	const rows = await sql`select role from profiles where user_id = ${userId}`;
	if (!rows[0] || !["admin", "super_admin"].includes(text(rows[0].role))) throw new Error("Admins only.");
}
async function getRegistrationScope() {
	const sql = await getSql();
	try {
		const r = (await sql`
      select registration_scope, registration_countries, block_all_users from site_settings where id = 1
    `)[0] || {};
		return {
			scope: text(r.registration_scope) || "worldwide",
			countries: text(r.registration_countries).split(/[\s,]+/).map((c) => c.trim().toUpperCase()).filter(Boolean),
			blockAllUsers: flag(r.block_all_users)
		};
	} catch {
		return {
			scope: "worldwide",
			countries: [],
			blockAllUsers: false
		};
	}
}
async function saveRegistrationScope(adminId, input) {
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	await sql`
    update site_settings set
      registration_scope = ${[
		"worldwide",
		"kenya_only",
		"custom"
	].includes(input.scope) ? input.scope : "worldwide"},
      registration_countries = ${input.countries.map((c) => c.toUpperCase().slice(0, 2)).join(",")},
      block_all_users = ${Boolean(input.blockAllUsers)},
      updated_at = now()
    where id = 1
  `;
	return "Registration scope saved.";
}
async function createPoll(adminId, input) {
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	const settings = await sql`select polls_enabled from site_settings where id = 1`;
	if (settings[0] && flag(settings[0].polls_enabled) === false) throw new Error("Polls are disabled.");
	if (!input.options || input.options.length < 2) throw new Error("Need at least two options.");
	const id = crypto.randomUUID();
	await sql`
    insert into polls (id, article_id, social_post_id, question, allow_change, created_by)
    values (
      ${id}, ${input.articleId || null}, ${input.socialPostId || null},
      ${clean(input.question, 300)}, ${input.allowChange !== false}, ${adminId}
    )
  `;
	let i = 0;
	for (const o of input.options.slice(0, 8)) await sql`
      insert into poll_options (id, poll_id, label, image_url, sort_order)
      values (${crypto.randomUUID()}, ${id}, ${clean(o.label, 120)}, ${clean(o.imageUrl || "", 500)}, ${i++})
    `;
	return id;
}
async function getPoll(pollId, userId) {
	const sql = await getSql();
	const polls = await sql`select * from polls where id = ${pollId} and status <> 'hidden'`;
	if (!polls[0]) return null;
	const options = await sql`
    select id, label, image_url, votes, sort_order from poll_options
    where poll_id = ${pollId} order by sort_order
  `;
	let myVote = null;
	if (userId) {
		const v = await sql`select option_id from poll_votes where poll_id = ${pollId} and user_id = ${userId}`;
		myVote = v[0] ? text(v[0].option_id) : null;
	}
	const total = options.reduce((s, o) => s + num(o.votes), 0);
	return {
		id: text(polls[0].id),
		question: text(polls[0].question),
		status: text(polls[0].status),
		allowChange: flag(polls[0].allow_change),
		totalVotes: total,
		myVote,
		options: options.map((o) => ({
			id: text(o.id),
			label: text(o.label),
			imageUrl: text(o.image_url),
			votes: num(o.votes),
			pct: total ? Math.round(num(o.votes) / total * 100) : 0
		}))
	};
}
async function votePoll(userId, pollId, optionId) {
	const sql = await getSql();
	const poll = await sql`select * from polls where id = ${pollId}`;
	if (!poll[0] || text(poll[0].status) !== "open") throw new Error("Poll is closed.");
	if (!(await sql`select id from poll_options where id = ${optionId} and poll_id = ${pollId}`)[0]) throw new Error("Invalid option.");
	const existing = await sql`select option_id from poll_votes where poll_id = ${pollId} and user_id = ${userId}`;
	if (existing[0]) {
		if (!flag(poll[0].allow_change)) throw new Error("You already voted.");
		const prev = text(existing[0].option_id);
		if (prev === optionId) return getPoll(pollId, userId);
		await sql`update poll_options set votes = greatest(0, votes - 1) where id = ${prev}`;
		await sql`update poll_options set votes = votes + 1 where id = ${optionId}`;
		await sql`
      update poll_votes set option_id = ${optionId}, updated_at = now()
      where poll_id = ${pollId} and user_id = ${userId}
    `;
	} else {
		await sql`
      insert into poll_votes (poll_id, user_id, option_id) values (${pollId}, ${userId}, ${optionId})
    `;
		await sql`update poll_options set votes = votes + 1 where id = ${optionId}`;
	}
	return getPoll(pollId, userId);
}
async function ensureDefaultRooms() {
	const sql = await getSql();
	for (const k of [{
		kind: "chat",
		title: "Community chat",
		description: "A moderated discussion space for news, public affairs, and community topics. Conversations are logged for safety. Adult content is not allowed.",
		benefits: "Join topic threads, follow breaking discussions, and connect with other readers. Access may be free or subscription-based as set by the publisher."
	}, {
		kind: "football",
		title: "Football updates",
		description: "Match talk, scores discussion, and fan commentary. Users may share predictions and public notices about services where allowed. This is not a betting operator.",
		benefits: "Follow football conversation in one place, post updates, and discover community notices. Premium access and period are set by the publisher when enabled."
	}]) if (!(await sql`select id from rooms where kind = ${k.kind} limit 1`)[0]) await sql`
        insert into rooms (id, kind, title, description, benefits, paid, price_cents, period_days, enabled)
        values (
          ${crypto.randomUUID()}, ${k.kind}, ${k.title}, ${k.description}, ${k.benefits},
          false, 0, 30, true
        )
      `;
}
async function getRoom(kind, userId) {
	await ensureDefaultRooms();
	const sql = await getSql();
	const rows = await sql`select * from rooms where kind = ${kind} and enabled = true limit 1`;
	if (!rows[0]) return null;
	const r = rows[0];
	let subscribed = false;
	if (userId) {
		const sub = await sql`
      select 1 from room_subscriptions
      where room_id = ${text(r.id)} and user_id = ${userId} and status = 'active'
        and (expires_at is null or expires_at > now())
      limit 1
    `;
		subscribed = Boolean(sub[0]);
	}
	const topics = await sql`
    select id, title from room_topics where room_id = ${text(r.id)} order by sort_order
  `;
	const canAccess = !flag(r.paid) || subscribed;
	let messages = [];
	if (canAccess) messages = (await sql`
      select m.id, m.body, m.image_url, m.created_at, m.topic_id, p.display_name, p.handle
      from room_messages m
      join profiles p on p.user_id = m.user_id
      where m.room_id = ${text(r.id)} and m.status = 'visible'
      order by m.created_at desc limit 80
    `).map((m) => ({
		id: text(m.id),
		body: text(m.body),
		imageUrl: text(m.image_url),
		createdAt: String(m.created_at),
		topicId: text(m.topic_id),
		authorName: text(m.display_name),
		authorHandle: text(m.handle)
	})).reverse();
	let commentsEnabled = r.comments_enabled == null ? true : flag(r.comments_enabled);
	try {
		const ss = await sql`select football_room_comments_enabled from site_settings limit 1`;
		if (kind === "football" && ss[0] && ss[0].football_room_comments_enabled != null) {
			if (!flag(ss[0].football_room_comments_enabled)) commentsEnabled = false;
		}
	} catch {}
	return {
		id: text(r.id),
		kind: text(r.kind),
		title: text(r.title),
		description: text(r.description),
		benefits: text(r.benefits),
		paid: flag(r.paid),
		priceCents: num(r.price_cents),
		periodDays: num(r.period_days),
		subscribed,
		canAccess,
		commentsEnabled,
		commentsNote: text(r.comments_note),
		topics: topics.map((t) => ({
			id: text(t.id),
			title: text(t.title)
		})),
		messages: commentsEnabled ? messages : []
	};
}
async function postRoomMessage(userId, roomId, body, imageUrl = "", topicId) {
	const sql = await getSql();
	const room = await sql`select * from rooms where id = ${roomId}`;
	if (!room[0] || !flag(room[0].enabled)) throw new Error("Room unavailable.");
	if (!(room[0].comments_enabled == null ? true : flag(room[0].comments_enabled))) throw new Error("Comments are disabled for this room.");
	try {
		if (text(room[0].kind) === "football") {
			const ss = await sql`select football_room_comments_enabled from site_settings limit 1`;
			if (ss[0] && ss[0].football_room_comments_enabled != null && !flag(ss[0].football_room_comments_enabled)) throw new Error("Comments are disabled for the football room.");
		}
	} catch (e) {
		if (e instanceof Error && e.message.includes("disabled")) throw e;
	}
	if (flag(room[0].paid)) {
		if (!(await sql`
      select 1 from room_subscriptions
      where room_id = ${roomId} and user_id = ${userId} and status = 'active'
        and (expires_at is null or expires_at > now()) limit 1
    `)[0]) throw new Error("Subscription required for this room.");
	}
	const b = clean(body, 2e3);
	if (!b && !imageUrl) throw new Error("Write a message.");
	if (/\b(porn|xxx|nude|sex tape)\b/i.test(b)) throw new Error("That content is not allowed.");
	const id = crypto.randomUUID();
	await sql`
    insert into room_messages (id, room_id, topic_id, user_id, body, image_url)
    values (${id}, ${roomId}, ${topicId || null}, ${userId}, ${b}, ${clean(imageUrl, 500)})
  `;
	return id;
}
async function subscribeRoom(userId, roomId) {
	const sql = await getSql();
	const room = await sql`select * from rooms where id = ${roomId}`;
	if (!room[0]) throw new Error("Room not found.");
	const days = Math.max(1, num(room[0].period_days) || 30);
	await sql`
    insert into room_subscriptions (id, room_id, user_id, status, starts_at, expires_at)
    values (
      ${crypto.randomUUID()}, ${roomId}, ${userId}, 'active', now(),
      ${flag(room[0].paid) ? null : null}
    )
    on conflict (room_id, user_id) do update set status = 'active', starts_at = now()
  `;
	if (flag(room[0].paid)) await sql`
      update room_subscriptions set expires_at = now() + (${days} || ' days')::interval
      where room_id = ${roomId} and user_id = ${userId}
    `;
	else await sql`update room_subscriptions set expires_at = null where room_id = ${roomId} and user_id = ${userId}`;
	return "Access granted.";
}
async function clearRoomMessages(adminId, roomId) {
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	await sql`update room_messages set status = 'deleted' where room_id = ${roomId}`;
	return "Chat cleared.";
}
async function addRoomTopic(adminId, roomId, title) {
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	await sql`
    insert into room_topics (id, room_id, title, sort_order)
    values (${crypto.randomUUID()}, ${roomId}, ${clean(title, 80)}, 0)
  `;
	return "Topic added.";
}
async function saveRoomSettings(adminId, kind, input) {
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	await ensureDefaultRooms();
	await sql`
    update rooms set
      title = ${clean(input.title, 120)},
      description = ${clean(input.description, 2e3)},
      benefits = ${clean(input.benefits, 2e3)},
      paid = ${Boolean(input.paid)},
      price_cents = ${Math.max(0, num(input.priceCents))},
      period_days = ${Math.max(1, num(input.periodDays) || 30)},
      enabled = ${Boolean(input.enabled)},
      comments_enabled = ${input.commentsEnabled !== false},
      comments_note = ${clean(input.commentsNote || "", 300)}
    where kind = ${kind}
  `;
	if (kind === "football" && input.commentsEnabled !== void 0) try {
		await sql`
        update site_settings set football_room_comments_enabled = ${Boolean(input.commentsEnabled)}
      `;
	} catch {}
	return "Room settings saved.";
}
async function adminTrafficSummary(adminId) {
	const sql = await getSql();
	await requireAdmin(sql, adminId);
	const day = await sql`select count(*)::int as c from traffic_samples where created_at > now() - interval '24 hours'`;
	const byCountry = await sql`
    select coalesce(nullif(country_code,''), '??') as cc, count(*)::int as c
    from traffic_samples where created_at > now() - interval '7 days'
    group by 1 order by c desc limit 20
  `;
	const users = await sql`
    select p.user_id, p.display_name, p.handle, p.country_code, p.created_at,
      (select ip_address from login_devices d where d.user_id = p.user_id order by last_seen_at desc limit 1) as last_ip,
      (select country_code from login_devices d where d.user_id = p.user_id order by last_seen_at desc limit 1) as last_geo
    from profiles p
    where p.user_id <> 'desk'
    order by p.created_at desc limit 50
  `;
	return {
		hits24h: num(day[0]?.c),
		byCountry: byCountry.map((r) => ({
			country: text(r.cc),
			hits: num(r.c)
		})),
		recentUsers: users.map((u) => ({
			userId: text(u.user_id),
			name: text(u.display_name),
			handle: text(u.handle),
			country: text(u.country_code),
			lastIp: text(u.last_ip),
			lastGeo: text(u.last_geo),
			createdAt: String(u.created_at)
		}))
	};
}
async function verifyDevice(userId, code) {
	const sql = await getSql();
	const rows = await sql`
    select * from device_verifications
    where user_id = ${userId} and code = ${clean(code, 12)} and used_at is null and expires_at > now()
    order by created_at desc limit 1
  `;
	if (!rows[0]) throw new Error("Invalid or expired code.");
	await sql`update device_verifications set used_at = now() where id = ${text(rows[0].id)}`;
	await sql`
    update login_devices set trusted = true, last_seen_at = now()
    where user_id = ${userId} and device_hash = ${text(rows[0].device_hash)}
  `;
	return "Device verified.";
}
async function runCleanup(adminId) {
	const sql = await getSql();
	if (adminId) await requireAdmin(sql, adminId);
	await sql`delete from traffic_samples where created_at < now() - interval '30 days'`;
	await sql`delete from device_verifications where expires_at < now() - interval '7 days'`;
	await sql`delete from room_messages where status = 'deleted' and created_at < now() - interval '14 days'`;
	return "Temporary data cleaned (traffic samples >30d, expired codes, deleted chats). Core content untouched.";
}
var LEGAL = {
	about: {
		title: "About Ledgerline",
		summary: "An independent digital newsroom publishing public-interest journalism and community conversation.",
		body: `## Who we are

Ledgerline is a digital news publication. We publish reporting, analysis, and community discussion on public affairs, sports, business, culture, and everyday life. Our aim is accurate, readable coverage—not sensationalism.

We operate like other independent news platforms: editors review stories, readers follow topics they care about, and registered members can participate in features the publisher enables (comments, community posts, moderated rooms, and contributor programmes).

## What you will find here

- **News and features** written by staff and independent contributors, with clear bylines where applicable.
- **Community spaces** (when enabled) for discussion, polls, and topic rooms—moderated against abuse and illegal content.
- **Transparent participation tools** for registered members. Any activity-based credit or payment is calculated from published rates set by the publisher (for example, verified engagement on eligible items). Rates can change; nothing here guarantees income.

## How participation works (when enabled)

Some features may credit registered members for specific, measurable actions—such as verified reading of eligible articles, approved community posts, or other activities listed in your account dashboard.

**Important:** Credits depend on rules the publisher sets (eligibility, frequency limits, quality checks, and minimum thresholds). They are not a salary, not an investment product, and not a promise of profit. Always treat any balance as provisional until a payout is approved under the site’s payment policy.

## Editorial standards

We aim to correct significant errors promptly, label opinion clearly, and refuse illegal or deceptive content. Advertising, when present, is labelled. Premium or paid rooms are described before you subscribe.

## Contact

Use the Contact page for press, corrections, or account questions. For legal notices, see Terms and Privacy.`
	},
	privacy: {
		title: "Privacy Policy",
		summary: "How Ledgerline collects, uses, and protects personal data.",
		body: `## Overview

This policy explains what data Ledgerline processes when you visit or register. By using the site you acknowledge this policy. We update it when practices change; the date of the latest revision will appear on this page when published in production.

## Data we may collect

- **Account data**: name, email, password hash, optional profile details, country preference, and payment destination details you submit for withdrawals.
- **Usage data**: pages viewed, device type, approximate location (country/region from IP or network signals), IP address (stored hashed or truncated where feasible), and security events such as new-device sign-ins.
- **Content you post**: comments, community posts, messages in rooms, poll votes, and support tickets.
- **Technical logs**: error logs and traffic samples used to keep the service reliable and safe.

## Why we process data

- Provide news, accounts, and features you request.
- Secure accounts (including unusual location or device checks).
- Moderate abuse, fraud, and illegal content.
- Process payouts or subscriptions you request, including tax records where required by law.
- Measure aggregate traffic so we can plan capacity (for example, hosting limits).

## Legal bases (where GDPR/similar rules apply)

Performance of a contract (your account), legitimate interests (security, analytics, moderation), and consent where required (certain cookies or marketing).

## Sharing

We do not sell personal data. We may share data with processors who host the site, send email, or process payments—only as needed to operate the service—and when required by law.

## Retention

Account data is kept while your account is active. Logs and traffic samples are rotated (for example, temporary samples may be deleted after about 30 days). Deleted chat messages may be purged on a schedule. You may request account deletion; approval may require admin review to prevent abuse.

## Security

We use industry-standard practices including password hashing, access controls for staff tools, and parameterised database queries. No online service is perfectly secure; use a unique password and enable any verification steps we offer.

## Your choices

Update profile and payment details in your account. Request correction or deletion via Contact or the account deletion request flow. Disable marketing emails where offered.

## Children

The service is not directed at children under 16 (or higher age required in your country).

## Contact

Privacy questions: use the Contact page with subject “Privacy”.`
	},
	terms: {
		title: "Terms of Use",
		summary: "Rules for using Ledgerline, including content, payments, and liability limits.",
		body: `## Agreement

By accessing Ledgerline you agree to these Terms and our Privacy Policy. If you do not agree, do not use the site.

## The service

Ledgerline publishes news and related features. We may change, suspend, or discontinue features. Community rooms, polls, and contributor tools are optional and may be free or paid as stated on each page.

## Accounts

You must provide accurate registration information. You are responsible for activity under your account. We may require email verification, device verification when a new location or device is detected, or identity checks before payouts. We may suspend or terminate accounts that violate these Terms or the law.

## Acceptable use

You may not:

- Post illegal content, including child sexual abuse material, non-consensual intimate imagery, or content that facilitates crime.
- Post pornography or graphic sexual content in community spaces.
- Harass, dox, or threaten others; run scams or phishing; spam; or manipulate engagement metrics.
- Attempt to hack, scrape abusively, inject malicious code, or probe for vulnerabilities.
- Impersonate others or misrepresent affiliation with Ledgerline.

We may remove content, ban accounts, and cooperate with law enforcement.

## User content licence

You keep ownership of content you post. You grant Ledgerline a non-exclusive licence to host, display, and moderate it in connection with the service.

## Contributor credits and payouts

Where the publisher enables activity-based credits:

- Credits are calculated from published rules (eligible actions, caps, quality filters).
- Balances may be adjusted for errors, fraud, or policy breaches.
- Payouts require a valid payment method, minimum thresholds, and may deduct tax if configured.
- **Ledgerline does not guarantee earnings.** Nothing on this site is financial advice or an investment offer.

## Third-party dealings

Users may discuss services or predictions (for example in sports rooms). **Ledgerline is not a party to private transactions between users** and is **not liable for scams, failed deals, or losses** arising from user-to-user contact. Report abuse to moderators.

## Advertising

Ads may appear where the publisher enables them. Ad partners have their own policies. We do not promise approval by any advertising network.

## Disclaimers

Content is provided “as is”. We strive for accuracy but do not warrant completeness. Opinion pieces reflect authors’ views.

## Limitation of liability

To the fullest extent permitted by law, Ledgerline and its operators are not liable for indirect, incidental, or consequential damages, or for lost profits, data, or goodwill arising from use of the site or reliance on user-generated content.

## Indemnity

You agree to indemnify Ledgerline against claims arising from your content or misuse of the service.

## Governing law

Unless mandatory local law says otherwise, disputes are handled under the laws of the publisher’s primary place of business, without preventing consumer protections that cannot be waived.

## Changes

We may update these Terms. Continued use after posting changes constitutes acceptance.

## Contact

Legal notices: Contact page, subject “Legal”.`
	},
	ethics: {
		title: "Ethics & community guidelines",
		summary: "How we moderate content and treat sources, readers, and advertisers.",
		body: `## Editorial ethics

- Distinguish news from opinion.
- Seek correction of significant errors.
- Avoid plagiarism; attribute clearly.
- Do not invent sources or fabricate events.

## Community guidelines

Be civil. No hate speech targeting protected characteristics. No scams. No pornography. No coordinated inauthentic behaviour. Moderators may hide or remove posts and restrict accounts.

## Advertising ethics

Ads are labelled. Editorial content is not for sale as covert advertising. Sponsored rooms or posts will be disclosed when used.`
	},
	copyright: {
		title: "Copyright",
		summary: "Ownership of Ledgerline content and how to request takedowns.",
		body: `## Ownership

Unless otherwise noted, site design and staff-produced articles are owned by the publisher or licensed to it. User posts remain the user’s property, licensed to us as described in the Terms.

## Fair use / quotation

Short quotations with attribution may be allowed under applicable law. Wholesale copying is not.

## Notice of infringement

Send a detailed notice via Contact including the URL, description of the work, and your contact details. We may remove or disable access to disputed material while reviewing.`
	}
};
async function seedLegalPages() {
	const sql = await getSql();
	for (const [slug, page] of Object.entries(LEGAL)) await sql`
      insert into site_pages (slug, title, summary, body_md, updated_at)
      values (${slug}, ${page.title}, ${page.summary}, ${page.body}, now())
      on conflict (slug) do update set
        title = excluded.title,
        summary = excluded.summary,
        body_md = excluded.body_md,
        updated_at = now()
    `;
	return "Legal pages seeded.";
}
async function getSitePage(slug) {
	const sql = await getSql();
	try {
		await seedLegalPages();
	} catch {}
	const rows = await sql`select * from site_pages where slug = ${slug}`;
	if (rows[0]) return {
		title: text(rows[0].title),
		summary: text(rows[0].summary),
		body: text(rows[0].body_md),
		slug
	};
	const fallback = LEGAL[slug];
	if (!fallback) return null;
	return {
		title: fallback.title,
		summary: fallback.summary,
		body: fallback.body,
		slug
	};
}
var registrationScopeFn_createServerFn_handler = createServerRpc({
	id: "8f5f3485f0776f1c904f336c154b6e4dc6df729f27ca665aaa7e88fae1568453",
	name: "registrationScopeFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => registrationScopeFn.__executeServer(opts));
var registrationScopeFn = createServerFn({ method: "GET" }).handler(registrationScopeFn_createServerFn_handler, async () => {
	try {
		return await getRegistrationScope();
	} catch (e) {
		console.error("[registrationScopeFn]", e);
		return {
			scope: "worldwide",
			countries: [],
			blockAllUsers: false
		};
	}
});
var saveRegistrationScopeFn_createServerFn_handler = createServerRpc({
	id: "07bc3cf69c8abd46e10f3fbf926ee35c7217a7fc0e070746b2811baf0cf59916",
	name: "saveRegistrationScopeFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => saveRegistrationScopeFn.__executeServer(opts));
var saveRegistrationScopeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(saveRegistrationScopeFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return saveRegistrationScope(context.userId, data);
});
var createPollFn_createServerFn_handler = createServerRpc({
	id: "dc46b6f93791873d2467ba79373af58204f6e3a5a20aec80e40ebb62fef25e88",
	name: "createPollFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => createPollFn.__executeServer(opts));
var createPollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(createPollFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return createPoll(context.userId, data);
});
var getPollFn_createServerFn_handler = createServerRpc({
	id: "fcf44882c4cc74945304c0def2b11ab67cd39a4f26e3ca97b27af58180f75daa",
	name: "getPollFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => getPollFn.__executeServer(opts));
var getPollFn = createServerFn({ method: "GET" }).inputValidator((d) => d).handler(getPollFn_createServerFn_handler, async ({ data }) => getPoll(data.pollId, data.userId));
var votePollFn_createServerFn_handler = createServerRpc({
	id: "ee0cd31d31478cc409fa9cc94d6580fde84e313b1209e5a352cc6ed23f576d4f",
	name: "votePollFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => votePollFn.__executeServer(opts));
var votePollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(votePollFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return votePoll(context.userId, data.pollId, data.optionId);
});
var getRoomFn_createServerFn_handler = createServerRpc({
	id: "a6ee3c95500bf7df39eb1d53ca14544cc02976f99bc30d0fe3dce5ca10ef2682",
	name: "getRoomFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => getRoomFn.__executeServer(opts));
var getRoomFn = createServerFn({ method: "GET" }).inputValidator((d) => d).handler(getRoomFn_createServerFn_handler, async ({ data }) => getRoom(data.kind));
var postRoomMessageFn_createServerFn_handler = createServerRpc({
	id: "6f281ee547e8edd245e9648925b2ddb3f4802d83cf01d878c179e05be7d35184",
	name: "postRoomMessageFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => postRoomMessageFn.__executeServer(opts));
var postRoomMessageFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(postRoomMessageFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return postRoomMessage(context.userId, data.roomId, data.body, data.imageUrl, data.topicId);
});
var subscribeRoomFn_createServerFn_handler = createServerRpc({
	id: "ab508cfcd918b679f7f517749c7a1d2da60ff9227320502acf438d2efd14fd9a",
	name: "subscribeRoomFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => subscribeRoomFn.__executeServer(opts));
var subscribeRoomFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(subscribeRoomFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return subscribeRoom(context.userId, data.roomId);
});
var clearRoomMessagesFn_createServerFn_handler = createServerRpc({
	id: "34caec301f797107c6661b00472b7b6668a1b1958a5f32130a8a5351543f50c4",
	name: "clearRoomMessagesFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => clearRoomMessagesFn.__executeServer(opts));
var clearRoomMessagesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(clearRoomMessagesFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return clearRoomMessages(context.userId, data.roomId);
});
var addRoomTopicFn_createServerFn_handler = createServerRpc({
	id: "a9a0762a1a6ac051da4254be25cd0840605f0ac108c4075c89b7727daf268bd9",
	name: "addRoomTopicFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => addRoomTopicFn.__executeServer(opts));
var addRoomTopicFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(addRoomTopicFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return addRoomTopic(context.userId, data.roomId, data.title);
});
var saveRoomSettingsFn_createServerFn_handler = createServerRpc({
	id: "9e65532db2f8101dcbe20e0301511081c78b9e1d460cbde7cf59171d13e77723",
	name: "saveRoomSettingsFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => saveRoomSettingsFn.__executeServer(opts));
var saveRoomSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(saveRoomSettingsFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return saveRoomSettings(context.userId, data.kind, data);
});
var adminTrafficFn_createServerFn_handler = createServerRpc({
	id: "bfccac9b3fd545e4e69950175e2a15a61eb4d67c6546abc7fa1fb0b64ed68d0b",
	name: "adminTrafficFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => adminTrafficFn.__executeServer(opts));
var adminTrafficFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminTrafficFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return adminTrafficSummary(context.userId);
});
var runCleanupFn_createServerFn_handler = createServerRpc({
	id: "b32f096d459f65c16bb448ba7782666ccea9763c200fdb3782a538aeabeb596c",
	name: "runCleanupFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => runCleanupFn.__executeServer(opts));
var runCleanupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(runCleanupFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	return runCleanup(context.userId);
});
var verifyDeviceFn_createServerFn_handler = createServerRpc({
	id: "9d4ec007d32c025597e6fd0c5b92e2c1bfdb893a9a70ae77a9b5512878219f15",
	name: "verifyDeviceFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => verifyDeviceFn.__executeServer(opts));
var verifyDeviceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(verifyDeviceFn_createServerFn_handler, async ({ context, data }) => {
	if (!context.userId) throw new Error("Sign in");
	return verifyDevice(context.userId, data.code);
});
var seedLegalFn_createServerFn_handler = createServerRpc({
	id: "699c3a0e5a75289987b281de6d54a1fec61169a60212ef57d6c6a55f45ea2211",
	name: "seedLegalFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => seedLegalFn.__executeServer(opts));
var seedLegalFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(seedLegalFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in");
	await requireAdmin(await getSql(), context.userId);
	return seedLegalPages();
});
var getSitePageFn_createServerFn_handler = createServerRpc({
	id: "0d1913a4769125a47375055090e82d1edefd2a9e4ec32c21858b14dcbeb58629",
	name: "getSitePageFn",
	filename: "src/lib/news/finalize.ts"
}, (opts) => getSitePageFn.__executeServer(opts));
var getSitePageFn = createServerFn({ method: "GET" }).inputValidator((d) => d).handler(getSitePageFn_createServerFn_handler, async ({ data }) => getSitePage(data.slug));
//#endregion
export { addRoomTopicFn_createServerFn_handler, adminTrafficFn_createServerFn_handler, clearRoomMessagesFn_createServerFn_handler, createPollFn_createServerFn_handler, getPollFn_createServerFn_handler, getRoomFn_createServerFn_handler, getSitePageFn_createServerFn_handler, postRoomMessageFn_createServerFn_handler, registrationScopeFn_createServerFn_handler, runCleanupFn_createServerFn_handler, saveRegistrationScopeFn_createServerFn_handler, saveRoomSettingsFn_createServerFn_handler, seedLegalFn_createServerFn_handler, subscribeRoomFn_createServerFn_handler, verifyDeviceFn_createServerFn_handler, votePollFn_createServerFn_handler };

//# sourceMappingURL=finalize-Bciokwgs.js.map