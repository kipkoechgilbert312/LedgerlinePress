import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { randomBytes } from "node:crypto";
//#region src/lib/news/community-reporters.server.ts
/**
* Community Reporter Network — local news, photos, videos, verified updates.
* Moderated by LedgerlinePress or assigned page managers.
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
function id() {
	return randomBytes(12).toString("hex");
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
function requireUser(context) {
	const userId = text(context.userId);
	if (!userId) throw new Error("Sign in required. Register to use LedgerlinePress services.");
	return userId;
}
/** Ensure site_settings columns exist for community reporter join-page copy */
async function ensureCommunityReporterCopyColumns() {
	for (const def of [
		"community_reporters_intro text",
		"community_reporters_how_it_works text",
		"community_reporters_what_you_report text",
		"community_reporters_how_you_earn text",
		"community_reporters_terms text",
		"community_reporters_guidelines text",
		"community_reporters_premium_enabled boolean default false",
		"community_reporters_activation_fee_cents integer default 0"
	]) {
		const name = def.split(" ")[0];
		try {
			await q(`alter table site_settings add column if not exists ${def}`);
		} catch (e) {
			console.error("[ensureCommunityReporterCopyColumns]", name, e);
		}
	}
}
async function getServiceAccessSettings() {
	const base = {
		requireRegistrationForServices: true,
		communityReportersEnabled: true,
		moderationMode: "review",
		rewardsEnabled: true,
		adsEnabledSitewide: true,
		intro: "",
		howItWorks: "",
		whatYouReport: "",
		howYouEarn: "",
		premiumDashboardEnabled: false,
		activationFeeCents: 0,
		currency: "KES"
	};
	try {
		const r = (await q(`select require_registration_for_services, community_reporters_enabled,
              community_reporters_moderation, community_reporters_rewards_enabled,
              ads_enabled_sitewide
       from site_settings limit 1`))[0] || {};
		base.requireRegistrationForServices = r.require_registration_for_services == null ? true : flag(r.require_registration_for_services);
		base.communityReportersEnabled = r.community_reporters_enabled == null ? true : flag(r.community_reporters_enabled);
		base.moderationMode = text(r.community_reporters_moderation) === "open" ? "open" : "review";
		base.rewardsEnabled = r.community_reporters_rewards_enabled == null ? true : flag(r.community_reporters_rewards_enabled);
		base.adsEnabledSitewide = r.ads_enabled_sitewide == null ? true : flag(r.ads_enabled_sitewide);
	} catch {}
	try {
		await ensureCommunityReporterCopyColumns();
	} catch {}
	try {
		const x = (await q(`select community_reporters_intro, community_reporters_how_it_works,
              community_reporters_what_you_report, community_reporters_how_you_earn,
              community_reporters_terms, community_reporters_guidelines,
              community_reporters_premium_enabled, community_reporters_activation_fee_cents,
              coalesce(nullif(currency, ''), 'KES') as currency
       from site_settings limit 1`))[0] || {};
		base.intro = text(x.community_reporters_intro);
		base.howItWorks = text(x.community_reporters_how_it_works);
		base.whatYouReport = text(x.community_reporters_what_you_report);
		base.howYouEarn = text(x.community_reporters_how_you_earn);
		base.terms = text(x.community_reporters_terms);
		base.guidelines = text(x.community_reporters_guidelines);
		if (x.community_reporters_premium_enabled != null) base.premiumDashboardEnabled = flag(x.community_reporters_premium_enabled);
		if (x.community_reporters_activation_fee_cents != null) base.activationFeeCents = num(x.community_reporters_activation_fee_cents);
		if (x.currency) base.currency = text(x.currency) || "KES";
	} catch {}
	return base;
}
createServerFn({ method: "GET" }).handler(createSsrRpc("2f8ef9f7e9c1ba91313cf27b6aa222ddf3948a95f2e170138d79c1ff4411543e"));
/** Enforce registration when LedgerlinePress requires it for services */
async function assertServiceAccess(userId) {
	if ((await getServiceAccessSettings()).requireRegistrationForServices && !userId) throw new Error("Registration required. Sign in to use this LedgerlinePress service.");
}
async function listCommunityReporterPostsInternal(data = {}) {
	const settings = await getServiceAccessSettings();
	if (!settings.communityReportersEnabled) return {
		settings,
		posts: []
	};
	const limit = Math.min(Math.max(num(data.limit) || 20, 1), 50);
	const status = text(data.status) || "published";
	try {
		return {
			settings,
			posts: (await q(`select s.*, p.display_name, p.handle, p.avatar_url,
              coalesce(p.community_reporter_approved, false) as reporter_approved,
              u.image as user_image
       from community_reporter_submissions s
       left join profiles p on p.user_id = s.user_id or p.id = s.user_id
       left join "user" u on u.id = s.user_id
       where s.status = $1
       order by s.published_at desc nulls last, s.created_at desc
       limit $2`, [status, limit])).map((r) => ({
				id: text(r.id),
				title: text(r.title),
				body: text(r.body),
				category: text(r.category),
				locationName: text(r.location_name),
				mediaUrls: (() => {
					try {
						const v = r.media_urls;
						if (Array.isArray(v)) return v;
						return JSON.parse(text(v) || "[]");
					} catch {
						return [];
					}
				})(),
				isSponsored: flag(r.is_sponsored),
				publishedAt: text(r.published_at) || text(r.created_at),
				authorName: text(r.display_name) || text(r.handle) || "Reporter",
				authorHandle: text(r.handle),
				authorAvatar: text(r.avatar_url) || text(r.user_image),
				reporterApproved: flag(r.reporter_approved)
			}))
		};
	} catch (err) {
		console.error("[listCommunityReporterPostsInternal]", err);
		return {
			settings,
			posts: []
		};
	}
}
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("47b4638cd409d5f6077e4d48452a7881afabd7e28bda6b8736927a9414be7dec"));
/** Core submit used by the auth-wrapped function layer (and createServerFn below). */
async function submitCommunityReportCore(userId, data) {
	if (!userId) throw new Error("Sign in required to submit a community update.");
	await assertServiceAccess(userId);
	try {
		const { assertNotSiteBlocked } = await import("./site-moderation.server-DAvP9hVN.js");
		await assertNotSiteBlocked(userId);
	} catch (e) {
		if (e instanceof Error && e.message.includes("blocked")) throw e;
	}
	const settings = await getServiceAccessSettings();
	if (!settings.communityReportersEnabled) throw new Error("Community Reporter Network is disabled by LedgerlinePress.");
	if (!data.consentGiven) throw new Error("You must confirm consent and rights to publish before submitting.");
	const title = text(data.title).trim().slice(0, 200);
	const body = text(data.body).trim().slice(0, 2e4);
	if (!title || body.length < 40) throw new Error("Provide a clear headline and fuller update (at least 40 characters).");
	const status = settings.moderationMode === "open" ? "published" : "pending";
	const rid = id();
	const media = JSON.stringify((data.mediaUrls || []).slice(0, 8).map((u) => text(u).slice(0, 500)));
	try {
		await q(`insert into community_reporter_submissions
         (id, user_id, title, body, category, location_name, media_urls, consent_given, consent_note, status, published_at)
       values ($1,$2,$3,$4,$5,$6,$7,true,$8,$9,$10)`, [
			rid,
			userId,
			title,
			body,
			text(data.category).slice(0, 40) || "local",
			text(data.locationName).slice(0, 120),
			media,
			text(data.consentNote).slice(0, 500),
			status,
			status === "published" ? (/* @__PURE__ */ new Date()).toISOString() : null
		]);
	} catch (err) {
		console.error("[submitCommunityReportCore] insert", err);
		try {
			await q(`
        create table if not exists community_reporter_submissions (
          id text primary key,
          user_id text not null,
          title text not null,
          body text not null,
          category text default 'local',
          location_name text default '',
          media_urls jsonb default '[]',
          consent_given boolean default false,
          consent_note text default '',
          status text default 'pending',
          published_at timestamptz,
          created_at timestamptz default now(),
          reviewed_at timestamptz,
          reviewer_note text default '',
          reward_cents int default 0
        )
      `);
			await q(`insert into community_reporter_submissions
           (id, user_id, title, body, category, location_name, media_urls, consent_given, consent_note, status, published_at)
         values ($1,$2,$3,$4,$5,$6,$7,true,$8,$9,$10)`, [
				rid,
				userId,
				title,
				body,
				text(data.category).slice(0, 40) || "local",
				text(data.locationName).slice(0, 120),
				media,
				text(data.consentNote).slice(0, 500),
				status,
				status === "published" ? (/* @__PURE__ */ new Date()).toISOString() : null
			]);
		} catch (e2) {
			console.error("[submitCommunityReportCore] retry", e2);
			throw new Error("Could not save your update. Please try again in a moment.");
		}
	}
	return {
		id: rid,
		status,
		message: status === "published" ? "Published. Thank you for contributing." : "Submitted for LedgerlinePress review. Approved community reporters earn under published rules."
	};
}
async function myReporterDashboardCore(userId) {
	const settings = await getServiceAccessSettings();
	const prof = await q(`select display_name, handle, avatar_url,
            coalesce(community_reporter, false) as community_reporter,
            coalesce(community_reporter_approved, false) as community_reporter_approved
     from profiles where user_id = $1 limit 1`, [userId]);
	let posts = [];
	try {
		posts = await q(`select id, title, status, category, location_name, created_at, published_at, reward_cents
       from community_reporter_submissions where user_id = $1
       order by created_at desc limit 40`, [userId]);
	} catch {
		posts = [];
	}
	return {
		settings,
		profile: prof[0] || null,
		posts
	};
}
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9b2b1bf087bb171eb7837bc295455fd45f5cf654bb78755e77305ac28ccc3c7f"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6cdc7cac561ec741c46d4cdfe362124a2e582416a07fc15b8cf1c397170f7322"));
var applyCommunityReporter = async (context) => {
	await q(`update profiles set community_reporter = true where user_id = $1`, [requireUser(context)]);
	return {
		ok: true,
		message: "Application noted. LedgerlinePress will review before full contributor privileges."
	};
};
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9add33956a405e427a66e6ee4d22086a22066e762f0a26ce9079dd94b527065f"));
var adminAssignPageManagerFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("49b5fe8a6986a4cd2e95ac603979612614cefa7b1374ea111b0d65f2d04df18d"));
var adminListPageManagersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4cf81b09ae202c220acc76ae40f25b9cbfb08877a33a2c0b1860b4c8333741eb"));
var adminSetServiceAccessFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bf3c8203cb0191da88cafab365b5fa73112ac4dacfec83c539fe7cba01f04a59"));
//#endregion
export { adminAssignPageManagerFn, adminListPageManagersFn, adminSetServiceAccessFn, applyCommunityReporter, applyCommunityReporter as applyCommunityReporterFn, getServiceAccessSettings, listCommunityReporterPostsInternal, myReporterDashboardCore, submitCommunityReportCore };

//# sourceMappingURL=community-reporters.server-DB0cEe76.js.map