import { a as __toESM, r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { a as getSql } from "./db-dGiGG_k4.js";
import { t as categoryLabel } from "./format-B8o7vUCm.js";
import { a as mergeChrome, i as fallbackPage, n as emptySection, t as emptyHome } from "./safe-chrome-BwHWDc6T.js";
import { n as tenantIdForRead, r as tenantIdForWrite, t as articlesTenantClause } from "./scope.server-DIgXTTUm.js";
//#region src/lib/news/quality.ts
var COMMON_SPELLING = {
	recieve: "receive",
	seperate: "separate",
	definately: "definitely",
	occured: "occurred",
	goverment: "government",
	enviroment: "environment",
	accomodate: "accommodate",
	begining: "beginning",
	sucess: "success",
	succesful: "successful",
	independant: "independent",
	existance: "existence",
	maintanance: "maintenance",
	priviledge: "privilege",
	neccessary: "necessary",
	tommorow: "tomorrow",
	wierd: "weird",
	untill: "until",
	adress: "address",
	arguement: "argument"
};
var INCITEMENT = [
	/\b(kill|murder|assassinate)\s+(the\s+)?(president|leader|mp|governor|judge)/i,
	/\b(overthrow|coup)\s+(the\s+)?government/i,
	/\b(attack|bomb|shoot)\s+(the\s+)?(police|army|military)/i,
	/\bincite\s+(violence|hatred|war)/i
];
var ILLEGAL = [
	/\b(buy|sell)\s+(drugs|cocaine|heroin|weapons?)\b/i,
	/\b(child\s+porn|underage\s+sex)/i,
	/\b(how\s+to\s+(make|build)\s+(bomb|explosive))/i
];
function wordCount(text) {
	return text.trim().split(/\s+/).filter(Boolean).length;
}
function spellingIssues(body) {
	const issues = [];
	const words = body.toLowerCase().match(/\b[a-z]{4,}\b/g) ?? [];
	const seen = /* @__PURE__ */ new Set();
	for (const w of words) if (COMMON_SPELLING[w] && !seen.has(w)) {
		seen.add(w);
		issues.push({
			type: "spelling",
			message: `Possible misspelling: “${w}” → “${COMMON_SPELLING[w]}”`,
			severity: "warning",
			highlight: w
		});
	}
	return issues;
}
function bannedIssues(body, banned) {
	const issues = [];
	const list = banned.split(/[,;\n]/).map((w) => w.trim().toLowerCase()).filter((w) => w.length > 1);
	const lower = body.toLowerCase();
	for (const w of list) if (lower.includes(w)) issues.push({
		type: "banned",
		message: `Restricted term: “${w}”`,
		severity: "error",
		highlight: w
	});
	return issues;
}
function safetyIssues(body) {
	const issues = [];
	for (const re of INCITEMENT) if (re.test(body)) {
		issues.push({
			type: "incitement",
			message: "Possible incitement detected.",
			severity: "error"
		});
		break;
	}
	for (const re of ILLEGAL) if (re.test(body)) {
		issues.push({
			type: "incitement",
			message: "Possible illegal content.",
			severity: "error"
		});
		break;
	}
	return issues;
}
function originality(body) {
	const words = body.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
	if (words.length < 30) return 40;
	const set = /* @__PURE__ */ new Set();
	let repeats = 0;
	for (let i = 0; i < words.length - 2; i++) {
		const t = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
		if (set.has(t)) repeats++;
		else set.add(t);
	}
	return Math.max(15, Math.min(98, Math.round(set.size / Math.max(1, words.length - 2) * 110 - repeats * 2)));
}
function runQualityCheck(input) {
	const issues = [];
	const wc = wordCount(input.body);
	if (wc < input.minWords) issues.push({
		type: "wordcount",
		message: `${wc} words (min ${input.minWords})`,
		severity: "error"
	});
	if (wc > input.maxWords) issues.push({
		type: "wordcount",
		message: `${wc} words (max ${input.maxWords})`,
		severity: "error"
	});
	if (input.title.trim().length < 8) issues.push({
		type: "other",
		message: "Title too short",
		severity: "error"
	});
	issues.push(...spellingIssues(input.body), ...bannedIssues(input.body, input.bannedWords), ...safetyIssues(input.body));
	if (input.isPolitics && input.eventDate) {
		if ((Date.now() - new Date(input.eventDate).getTime()) / 36e5 > (input.politicsFreshHours ?? 72)) issues.push({
			type: "freshness",
			message: `Political content older than ${input.politicsFreshHours ?? 72}h`,
			severity: "warning"
		});
	}
	const orig = input.originalityOverride ?? originality(input.body);
	if (orig < 50) issues.push({
		type: "plagiarism",
		message: `Originality ${orig}% low`,
		severity: "error"
	});
	else if (orig < 70) issues.push({
		type: "plagiarism",
		message: `Originality ${orig}% moderate`,
		severity: "warning"
	});
	const errors = issues.filter((i) => i.severity === "error").length;
	const warnings = issues.filter((i) => i.severity === "warning").length;
	const qualityScore = Math.max(0, Math.min(100, orig - errors * 15 - warnings * 5 + (wc >= input.minWords ? 5 : 0)));
	const passed = errors === 0 && orig >= 50;
	return {
		wordCount: wc,
		originalityScore: orig,
		qualityScore,
		issues,
		passed,
		autoApproveEligible: passed && orig >= 85 && qualityScore >= 80
	};
}
//#endregion
//#region src/lib/news/types.ts
var DESK_ID = "newsroom-desk";
//#endregion
//#region src/lib/news/store.server.ts
var store_server_exports = /* @__PURE__ */ __exportAll({
	DeskError: () => DeskError,
	addComment: () => addComment,
	addMessage: () => addMessage,
	addSubscriber: () => addSubscriber,
	adsTxt: () => adsTxt,
	anonView: () => anonView,
	applyAuthor: () => applyAuthor,
	authedView: () => authedView,
	countryStats: () => countryStats,
	createInvite: () => createInvite,
	decideApplication: () => decideApplication,
	ensureFoundingAdminProfile: () => ensureFoundingAdminProfile,
	ensureProfile: () => ensureProfile,
	ensureProfilesRoleConstraint: () => ensureProfilesRoleConstraint,
	featureStory: () => featureStory,
	fetchHome: () => fetchHome,
	fetchPage: () => fetchPage,
	fetchSearch: () => fetchSearch,
	fetchSection: () => fetchSection,
	fetchSitemap: () => fetchSitemap,
	fetchStory: () => fetchStory,
	fetchWriter: () => fetchWriter,
	hideComment: () => hideComment,
	loadAuthorDashboardFast: () => loadAuthorDashboardFast,
	loadDesk: () => loadDesk,
	maybeSettle: () => maybeSettle,
	myLike: () => myLike,
	payFranchisePost: () => payFranchisePost,
	promoteByEmail: () => promoteByEmail,
	recordShare: () => recordShare,
	replyComment: () => replyComment,
	reviewStory: () => reviewStory,
	robotsTxt: () => robotsTxt,
	runPayroll: () => runPayroll,
	saveAds: () => saveAds,
	saveBio: () => saveBio,
	saveCountry: () => saveCountry,
	savePages: () => savePages,
	savePayment: () => savePayment,
	saveRates: () => saveRates,
	saveStory: () => saveStory,
	setMember: () => setMember,
	setSubscriber: () => setSubscriber,
	sitemapCategoriesXml: () => sitemapCategoriesXml,
	sitemapCoreXml: () => sitemapCoreXml,
	sitemapProvidersXml: () => sitemapProvidersXml,
	sitemapServicesXml: () => sitemapServicesXml,
	sitemapStoriesXml: () => sitemapStoriesXml,
	sitemapWritersXml: () => sitemapWritersXml,
	sitemapXml: () => sitemapXml,
	toggleLike: () => toggleLike
});
var DeskError = class extends Error {};
var CARD_SQL_BASE = `
  select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
    a.views, a.shares, a.minutes, a.status,
    to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
    a.author_id as author_id,
    coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
    coalesce(nullif(p.handle, ''), '') as author_handle,
    coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
    (select count(*)::int from likes l where l.article_id = a.id) as likes,
    (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
    a.photos, coalesce(a.share_image, '') as share_image,
    coalesce(a.is_premium, false) as is_premium,
    coalesce(a.has_video, false) as has_video
  from articles a
  left join profiles p on p.user_id = a.author_id
  left join "user" u on u.id = a.author_id
`;
/** CARD_SQL always tenant-scoped for the active request tenant. */
function CARD_SQL() {
	return CARD_SQL_BASE;
}
/**
* Publicly readable article statuses.
* Desk review uses "approved"; admin compose / some paths use "published".
* Both must appear on the homepage AND resolve on /story/$slug.
*/
var LIVE_STATUS_SQL = `a.status in ('approved','published')`;
function isLiveArticleStatus(status) {
	const s = String(status || "").toLowerCase();
	return s === "approved" || s === "published";
}
/** Cached once per process: whether articles.tenant_id exists (migration 0164). */
var _articlesHasTenantId = null;
async function articlesHasTenantId(sql) {
	if (_articlesHasTenantId != null) return _articlesHasTenantId;
	try {
		const rows = await sql`
      select exists (
        select 1 from information_schema.columns
        where table_name = 'articles' and column_name = 'tenant_id'
      ) as exists
    `;
		_articlesHasTenantId = Boolean(rows[0]?.exists);
	} catch {
		_articlesHasTenantId = true;
	}
	return _articlesHasTenantId;
}
function tenantWhere(alias = "a") {
	if (_articlesHasTenantId === false) return "";
	try {
		return articlesTenantClause(alias);
	} catch {
		return " and a.tenant_id = 'tenant-ledgerline' ";
	}
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function text(v) {
	return v == null ? "" : String(v);
}
function clean(value, max) {
	let s = text(value).replace(/\u0000/g, "").trim().slice(0, max);
	if (/<script|javascript:|vbscript:|onerror\s*=|onload\s*=/i.test(s)) s = s.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/javascript:/gi, "").replace(/vbscript:/gi, "").replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
	return s;
}
function slugify(value) {
	return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 72) || "story";
}
function minutesOf(body) {
	const words = body.trim().split(/\s+/).filter(Boolean).length;
	return Math.max(1, Math.round(words / 220));
}
function nairobi() {
	const parts = new Intl.DateTimeFormat("en-GB", {
		timeZone: "Africa/Nairobi",
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(/* @__PURE__ */ new Date());
	const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
	const label = new Intl.DateTimeFormat("en-GB", {
		timeZone: "Africa/Nairobi",
		weekday: "long",
		day: "numeric",
		month: "long",
		year: "numeric"
	}).format(/* @__PURE__ */ new Date());
	return {
		period: `${get("year")}-${get("month")}`,
		day: Number(get("day")),
		date: `${get("year")}-${get("month")}-${get("day")}`,
		label
	};
}
async function sha(input) {
	const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
	return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 24);
}
function card(row) {
	let plainTitle = text(row.title);
	let plainDek = text(row.dek);
	try {
		plainTitle = plainTitle.replace(/[#*_`>]+/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[[^\]]*\]\([^)]*\)/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
		plainDek = plainDek.replace(/[#*_`>]+/g, " ").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[[^\]]*\]\([^)]*\)/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
	} catch {}
	const photos = parsePhotos(row.photos);
	const imageUrl = text(row.share_image).trim() || photos[0] || "";
	return {
		id: text(row.id),
		title: plainTitle || text(row.title),
		slug: text(row.slug),
		dek: plainDek,
		category: text(row.category),
		monetized: flag(row.monetized),
		views: num(row.views),
		shares: num(row.shares),
		likes: num(row.likes),
		comments: num(row.comments),
		publishedOn: text(row.published_on),
		authorId: text(row.author_id),
		authorName: text(row.author_name),
		authorHandle: text(row.author_handle),
		authorAvatar: text(row.author_avatar),
		minutes: num(row.minutes) || 1,
		featured: flag(row.featured),
		status: text(row.status),
		photos,
		imageUrl: imageUrl || void 0,
		isPremium: flag(row.is_premium),
		hasVideo: flag(row.has_video)
	};
}
function chromeOf(s) {
	return {
		siteName: s.siteName,
		tagline: s.tagline,
		contactEmail: s.contactEmail,
		contactPhone: s.contactPhone,
		showContactPhone: s.showContactPhone !== false,
		contactAddress: s.contactAddress,
		adsEnabled: s.adsEnabled,
		adsenseClient: s.adsenseClient,
		adSlotHome: s.adSlotHome,
		adSlotStory: s.adSlotStory,
		adSlotRail: s.adSlotRail,
		adNetworks: [],
		logoUrl: s.logoUrl,
		showLogo: s.showLogo,
		showSiteName: s.showSiteName,
		showTagline: s.showTagline,
		rates: {
			currency: s.currency,
			post: s.post,
			view: s.view,
			like: s.like,
			share: s.share,
			comment: s.comment,
			referral: s.referral,
			payoutDay: s.payoutDay,
			autoPayout: s.autoPayout,
			minPayout: s.minPayout,
			authorDailyArticleLimit: s.authorDailyArticleLimit ?? 0,
			showAuthorRatesTable: s.showAuthorRatesTable !== false
		},
		minWords: s.minWords,
		maxWords: s.maxWords,
		allowVideos: s.allowVideos,
		autoApproveThreshold: s.autoApproveThreshold,
		requirePhoneOtp: s.requirePhoneOtp,
		requireEmailVerify: s.requireEmailVerify,
		categories: s.categories,
		socialLinks: s.socialLinks
	};
}
async function readSettings(sql) {
	const r = (await sql`select * from site_settings where id = 1`)[0];
	if (!r) throw new DeskError("Newsroom settings are missing.");
	const { categoriesOrDefault } = await import("./categories-BaysY-px.js").then((n) => n.n);
	let socialLinks = [];
	try {
		const { listSocialLinks } = await import("./social-PX-Odkyf.js");
		socialLinks = await listSocialLinks(true);
	} catch {}
	return {
		siteName: text(r.site_name) || "LedgerlinePress",
		tagline: text(r.tagline),
		contactEmail: text(r.contact_email),
		contactPhone: text(r.contact_phone),
		showContactPhone: flag(r.show_contact_phone) || r.show_contact_phone == null,
		contactAddress: text(r.contact_address),
		about: text(r.about_text),
		guide: text(r.guide_text),
		corrections: text(r.corrections_text),
		terms: text(r.terms_text),
		privacy: text(r.privacy_text),
		currency: text(r.currency) || "KES",
		adsEnabled: flag(r.ads_enabled),
		logoUrl: text(r.logo_url) || "/logo.svg",
		showLogo: r.show_logo === void 0 || r.show_logo === null ? true : flag(r.show_logo),
		showSiteName: r.show_site_name === void 0 || r.show_site_name === null ? true : flag(r.show_site_name),
		showTagline: r.show_tagline === void 0 || r.show_tagline === null ? true : flag(r.show_tagline),
		adsenseClient: text(r.adsense_client),
		adSlotHome: text(r.ad_slot_home),
		adSlotStory: text(r.ad_slot_story),
		adSlotRail: text(r.ad_slot_rail),
		post: num(r.rate_post_cents),
		view: num(r.rate_view_cents),
		like: num(r.rate_like_cents),
		share: num(r.rate_share_cents),
		comment: num(r.rate_comment_cents),
		referral: num(r.rate_referral_cents),
		payoutDay: num(r.payout_day) || 28,
		autoPayout: flag(r.auto_payout),
		minPayout: num(r.min_payout_cents),
		authorDailyArticleLimit: num(r.author_daily_article_limit),
		showAuthorRatesTable: !(r.show_author_rates_table === false || r.show_author_rates_table === "f" || r.show_author_rates_table === 0 || r.show_author_rates_table === "false"),
		minWords: num(r.min_words) || 150,
		maxWords: num(r.max_words) || 5e3,
		allowVideos: r.allow_videos === void 0 || r.allow_videos === null ? true : flag(r.allow_videos),
		autoApproveThreshold: num(r.auto_approve_threshold) || 0,
		requirePhoneOtp: flag(r.require_phone_otp),
		requireEmailVerify: flag(r.require_email_verification),
		categories: categoriesOrDefault(r.allowed_categories),
		socialLinks
	};
}
async function readChrome(sql) {
	return chromeOf(await readSettings(sql));
}
function parsePayment(method, raw) {
	if (!raw || !method || method.length > 40) return null;
	try {
		const v = JSON.parse(raw);
		return {
			method,
			accountName: text(v.accountName),
			bankName: text(v.bankName),
			accountNumber: text(v.accountNumber),
			branch: text(v.branch),
			phone: text(v.phone),
			paypalEmail: text(v.paypalEmail),
			extra: text(v.extra)
		};
	} catch {
		return null;
	}
}
function destination(method, raw) {
	const p = parsePayment(method, raw);
	if (!p) return "";
	if (method === "bank") return `${p.accountName} · ${p.bankName} · ${p.accountNumber} · ${p.branch}`;
	if (method === "mpesa") return `${p.accountName} · ${p.phone}`;
	if (method === "paypal") return p.paypalEmail;
	if (method === "usdt" || method === "other") return p.extra || p.accountNumber || p.accountName;
	return p.paypalEmail || p.phone || p.accountNumber;
}
function parseJsonArr(raw) {
	try {
		const v = typeof raw === "string" ? JSON.parse(raw) : raw;
		if (!Array.isArray(v)) return [];
		return v.map((x) => String(x).trim()).filter(Boolean);
	} catch {
		return [];
	}
}
function mapProfile(r) {
	const method = text(r.payment_method);
	return {
		userId: text(r.user_id),
		displayName: text(r.display_name),
		handle: text(r.handle),
		bio: text(r.bio),
		role: text(r.role),
		status: text(r.status),
		referralCode: text(r.referral_code),
		applicationStatus: text(r.application_status),
		applicationNote: text(r.application_note),
		paymentMethod: method,
		payment: parsePayment(method, text(r.payment_details)),
		phone: text(r.phone),
		phoneVerified: flag(r.phone_verified),
		paymentUpdatedAt: r.payment_updated_at ? String(r.payment_updated_at) : null,
		canEditPayment: true,
		countryCode: text(r.country_code),
		countryName: text(r.country_name),
		categoryAllowlist: parseJsonArr(r.category_allowlist),
		allowedEditors: parseJsonArr(r.allowed_editors).length ? parseJsonArr(r.allowed_editors) : [
			"markdown",
			"richtext",
			"block"
		],
		reviewMode: text(r.review_mode) || "queue",
		canAppearFront: r.can_appear_front === void 0 || r.can_appear_front === null ? true : flag(r.can_appear_front),
		earningsDisabled: flag(r.earnings_disabled),
		specialtyLabel: text(r.specialty_label)
	};
}
async function audit(sql, actor, action, target, detail) {
	await sql`
    insert into audit_log (id, actor_id, action, target, detail)
    values (${crypto.randomUUID()}, ${actor}, ${action}, ${target}, ${detail.slice(0, 500)})
  `;
}
async function award(sql, userId, articleId, kind, amount, refKey, note) {
	if (articleId && [
		"view",
		"like",
		"comment",
		"share"
	].includes(kind)) {
		const reader = refKey.split(":")[2] || "";
		if (await (await import("./self-earn.server-D2ZTlzzW.js")).isAuthorReading(reader, userId)) return;
		if (kind === "comment") {
			if (num((await sql`select count(*)::int as n from comments where article_id = ${articleId} and user_id = ${reader}`)[0]?.n) > 1) return;
		}
	}
	if (articleId && [
		"post",
		"view",
		"like",
		"comment",
		"share"
	].includes(kind)) try {
		if ((await sql`select to_jsonb(a)->>'franchise_id' as franchise_id from articles a where a.id = ${articleId}`)[0]?.franchise_id) {
			const rates = await sql`select * from franchise_rates where id = 1`;
			amount = Math.max(amount, Number(rates[0]?.[kind] ?? amount * 2));
		}
	} catch {}
	if (amount <= 0 || !userId || userId === "newsroom-desk") return;
	const who = await sql`select status from profiles where user_id = ${userId}`;
	if (!who[0] || who[0].status !== "active") return;
	const delayRows = await sql`select coalesce(earnings_delay_hours, 24) as h from site_settings where id = 1`;
	const delayH = Number(delayRows[0]?.h ?? 24);
	const status = delayH > 0 ? "pending" : "available";
	await sql`
    insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
    values (
      ${crypto.randomUUID()}, ${userId}, ${articleId}, ${kind}, ${amount}, ${refKey}, ${note},
      ${status}, now() + (${delayH} || ' hours')::interval
    )
    on conflict (ref_key) do nothing
  `;
	await sql`update earnings set status = 'available' where status = 'pending' and available_at is not null and available_at <= now()`;
}
async function balanceOf(sql, userId) {
	const rows = await sql`
    select
      coalesce((select sum(amount_cents)::int from earnings where user_id = ${userId}
        and coalesce(status, 'available') = 'available' and coalesce(reverse_reason, '') = ''), 0) as earned,
      coalesce((select sum(amount_cents)::int from payouts where user_id = ${userId} and status in ('approved', 'processing', 'paid', 'complete', 'scheduled')), 0) as paid
  `;
	const earned = num(rows[0]?.earned);
	const paid = num(rows[0]?.paid);
	return {
		earned,
		paid,
		balance: earned - paid
	};
}
async function requireProfile(sql, userId) {
	const rows = await sql`select * from profiles where user_id = ${userId}`;
	if (!rows[0]) throw new DeskError("Open your desk once so we can create your profile.");
	const profile = mapProfile(rows[0]);
	if (profile.status === "blocked") throw new DeskError("This account is blocked.");
	return profile;
}
async function requireRole(sql, userId, roles) {
	const profile = await requireProfile(sql, userId);
	const role = profile.role;
	if (!(roles.includes(role) || role === "super_admin" && (roles.includes("admin") || roles.includes("super_admin")))) throw new DeskError("You do not have access to that.");
	return profile;
}
async function articleBySlug(sql, slug) {
	return (await sql`
    select id, author_id, status, title from articles where slug = ${slug}
  `)[0] ?? null;
}
async function fetchHome() {
	try {
		const { cached } = await import("./page-cache-xenDTy7m.js");
		const data = await cached("home:v1", () => fetchHomeUncached(), {
			freshMs: 2e4,
			staleMs: 6e5
		});
		if ((data?.stories?.length || 0) + (data?.highlights?.length || 0) + (data?.forYou?.length || 0) + (data?.trending?.length || 0) + (data?.lead ? 1 : 0) === 0) try {
			const again = await fetchHomeUncached();
			if ((again?.stories?.length || 0) + (again?.highlights?.length || 0) + (again?.forYou?.length || 0) + (again?.lead ? 1 : 0) > 0) return again;
		} catch {}
		return data;
	} catch (err) {
		console.error("[fetchHome]", err);
		try {
			return await fetchHomeUncached();
		} catch {
			return emptyHome();
		}
	}
}
async function loadHomeCards(sql, order) {
	try {
		const rows = await sql.query(`${CARD_SQL()} where ${LIVE_STATUS_SQL} and coalesce(p.can_appear_front, true) = true ${tenantWhere("a")} ${order}`);
		if (rows.length) return rows;
	} catch (e) {
		const msg = String(e?.message || e || "");
		if (/tenant_id/i.test(msg)) _articlesHasTenantId = false;
		console.error("[fetchHomeUncached] primary query", msg);
	}
	try {
		return await sql.query(`${CARD_SQL()} where ${LIVE_STATUS_SQL} ${order}`);
	} catch (e2) {
		console.error("[fetchHomeUncached] live fallback", e2);
		return [];
	}
}
async function fetchHomeUncached() {
	const sql = await getSql();
	await articlesHasTenantId(sql);
	const [chrome, rows] = await Promise.all([readChrome(sql), loadHomeCards(sql, `order by a.featured desc, coalesce(a.published_at, a.created_at) desc limit 48`)]);
	const stories = rows.map(card);
	const lead = stories.find((s) => s.featured) ?? stories[0] ?? null;
	const rest = stories.filter((s) => s.id !== lead?.id);
	const highlights = rest.filter((s) => s.featured || Boolean(s.highlight)).slice(0, 6);
	const trending = [...rest].sort((a, b) => b.views + b.likes * 3 + b.shares * 5 - (a.views + a.likes * 3 + a.shares * 5)).slice(0, 10);
	const forYou = rest.slice(0, 18);
	let sponsored = [];
	try {
		sponsored = (await sql`select id, organization, title, body, image_url, target_url, placement, status, amount_cents, starts_at, ends_at from sponsored_ads where status = 'active' order by created_at desc limit 6`).map((a) => ({
			id: String(a.id ?? ""),
			organization: String(a.organization ?? ""),
			title: String(a.title ?? ""),
			body: String(a.body ?? ""),
			imageUrl: String(a.image_url ?? ""),
			targetUrl: String(a.target_url ?? ""),
			placement: String(a.placement ?? "between_posts"),
			status: String(a.status ?? ""),
			amountCents: Number(a.amount_cents ?? 0),
			startsAt: a.starts_at ? String(a.starts_at) : null,
			endsAt: a.ends_at ? String(a.ends_at) : null
		}));
	} catch {
		sponsored = [];
	}
	return {
		chrome,
		today: nairobi().label,
		lead,
		stories: rest,
		highlights: highlights.length ? highlights : rest.slice(0, 6),
		trending,
		forYou,
		sponsored
	};
}
function parsePhotos(value) {
	if (Array.isArray(value)) return value.filter((item) => typeof item === "string");
	if (typeof value !== "string" || !value.trim()) return [];
	try {
		const parsed = JSON.parse(value);
		return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
	} catch {
		return [];
	}
}
function parseSources(value) {
	if (Array.isArray(value)) return value;
	if (typeof value !== "string" || !value.trim()) return [];
	try {
		const parsed = JSON.parse(value);
		return Array.isArray(parsed) ? parsed : [];
	} catch {
		return [];
	}
}
async function fetchStory(slug, origin, userId) {
	const sql = await getSql();
	const chrome = await readChrome(sql);
	await articlesHasTenantId(sql);
	const cleanSlug = String(slug || "").trim().replace(/^\/+|\/+$/g, "").replace(/^story\//i, "");
	let rows = [];
	try {
		rows = await sql.query(`${CARD_SQL()} where a.slug = $1 and ${LIVE_STATUS_SQL} ${tenantWhere("a")} limit 1`, [cleanSlug]);
	} catch (e) {
		const msg = String(e?.message || e || "");
		if (/tenant_id|column .* does not exist/i.test(msg)) {
			_articlesHasTenantId = false;
			rows = await sql.query(`${CARD_SQL()} where a.slug = $1 and ${LIVE_STATUS_SQL} limit 1`, [cleanSlug]);
		} else throw e;
	}
	if (!rows[0] && _articlesHasTenantId !== false) try {
		const fallback = await sql.query(`${CARD_SQL()} where a.slug = $1 and ${LIVE_STATUS_SQL} limit 1`, [cleanSlug]);
		if (fallback[0]) rows = fallback;
	} catch {}
	if (!rows[0] && cleanSlug) try {
		const ci = await sql.query(`${CARD_SQL()} where lower(a.slug) = lower($1) and ${LIVE_STATUS_SQL} limit 1`, [cleanSlug]);
		if (ci[0]) rows = ci;
	} catch {}
	if (!rows[0]) return {
		chrome,
		story: null,
		related: []
	};
	const base = card(rows[0]);
	let bodyRows = [];
	try {
		bodyRows = await sql`
      select
        coalesce(nullif(body, ''), nullif(body_md, ''), nullif(body_html, ''), '') as body,
        coalesce(is_premium, false) as is_premium,
        coalesce(seo_title, '') as seo_title, coalesce(seo_description, '') as seo_description,
        coalesce(video_url, '') as video_url, coalesce(correction_note, '') as correction_note,
        coalesce(post_format, 'article') as post_format,
        coalesce(recipe_json::text, '{}') as recipe_json,
        coalesce(share_description, '') as share_description,
        coalesce(share_image, '') as share_image,
        photos, sources, tags,
        coalesce(cover_url, '') as cover_url
      from articles where id = ${base.id}`;
	} catch {
		try {
			bodyRows = await sql`
        select coalesce(nullif(body, ''), nullif(body_md, ''), '') as body,
          false as is_premium, '' as seo_title, '' as seo_description,
          '' as video_url, '' as correction_note, 'article' as post_format,
          '{}' as recipe_json, '' as share_description, '' as share_image,
          photos, null as sources, null as tags, coalesce(cover_url, '') as cover_url
        from articles where id = ${base.id}`;
		} catch {
			bodyRows = await sql`
        select coalesce(body, '') as body from articles where id = ${base.id}`;
		}
	}
	let body = text(bodyRows[0]?.body);
	const isPremium = Boolean(bodyRows[0]?.is_premium);
	let premiumLocked = false;
	if (isPremium && body.length > 400) {
		let hasAccess = false;
		if (userId) {
			try {
				const { userHasPremium } = await import("./premium-COTKeUAz.js");
				hasAccess = await userHasPremium(userId);
			} catch {
				hasAccess = false;
			}
			if (!hasAccess && base.authorId && String(base.authorId) === String(userId)) hasAccess = true;
		}
		if (!hasAccess) {
			premiumLocked = true;
			body = body.split(/\n\n+/).slice(0, 2).join("\n\n") + "\n\n**This is a premium story.** [Subscribe to read the full article →](/premium)";
		}
	}
	const seoTitle = text(bodyRows[0]?.seo_title);
	const seoDescription = text(bodyRows[0]?.seo_description);
	const videoUrl = text(bodyRows[0]?.video_url);
	const correctionNote = text(bodyRows[0]?.correction_note);
	const commentList = (await sql`
    select c.id, c.body, coalesce(c.parent_id, '') as parent_id, c.status,
      to_char(c.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on,
      p.display_name as author_name, p.handle as author_handle
    from comments c
    join profiles p on p.user_id = c.user_id
    where c.article_id = ${base.id} and c.status = 'visible'
    order by c.created_at asc
  `).map((c) => ({
		id: text(c.id),
		body: text(c.body),
		parentId: text(c.parent_id),
		authorName: text(c.author_name),
		authorHandle: text(c.author_handle),
		createdOn: text(c.created_on),
		status: text(c.status)
	}));
	const canonical = `${origin}/story/${base.slug}`;
	const postFormat = text(bodyRows[0]?.post_format) || "article";
	const photos = parsePhotos(bodyRows[0]?.photos);
	const tagsList = parsePhotos(bodyRows[0]?.tags);
	const isSponsoredStory = String(postFormat || "").toLowerCase() === "sponsored" || tagsList.some((t) => /sponsor/i.test(String(t)));
	let jsonLdObj = {
		"@context": "https://schema.org",
		"@type": "NewsArticle",
		headline: (base.title || "").slice(0, 110),
		description: (base.dek || seoDescription || "").slice(0, 300),
		datePublished: base.publishedOn,
		dateModified: base.publishedOn,
		articleSection: categoryLabel(base.category),
		author: {
			"@type": "Person",
			name: base.authorName,
			url: base.authorHandle ? `${origin.replace(/\/$/, "")}/writer/${base.authorHandle}` : void 0
		},
		publisher: {
			"@type": "Organization",
			name: chrome.siteName,
			logo: {
				"@type": "ImageObject",
				url: chrome.logoUrl ? chrome.logoUrl.startsWith("http") ? chrome.logoUrl : `${origin.replace(/\/$/, "")}${chrome.logoUrl}` : `${origin.replace(/\/$/, "")}/logo.svg`
			}
		},
		mainEntityOfPage: {
			"@type": "WebPage",
			"@id": canonical
		},
		url: canonical,
		image: photos.length ? photos : void 0,
		keywords: tagsList.length ? tagsList.join(", ") : void 0,
		isAccessibleForFree: true,
		inLanguage: "en-KE"
	};
	if (isSponsoredStory) {
		jsonLdObj.about = "Sponsored content";
		jsonLdObj.creativeWorkStatus = "Published";
	}
	const breadcrumbLd = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Home",
				item: origin.replace(/\/$/, "") + "/"
			},
			{
				"@type": "ListItem",
				position: 2,
				name: categoryLabel(base.category) || "News",
				item: origin.replace(/\/$/, "") + (base.category ? `/section/${base.category}` : "/")
			},
			{
				"@type": "ListItem",
				position: 3,
				name: base.title,
				item: canonical
			}
		]
	};
	let recipeData = null;
	if (postFormat === "recipe") {
		const { parseRecipe, buildRecipeJsonLd } = await import("./recipes-Dvzm0NIU.js").then((n) => n.a);
		recipeData = parseRecipe(bodyRows[0]?.recipe_json);
		jsonLdObj = buildRecipeJsonLd({
			title: base.title,
			description: base.dek || seoDescription,
			image: photos,
			authorName: base.authorName,
			datePublished: base.publishedOn,
			canonical,
			siteName: chrome.siteName,
			recipe: recipeData
		});
	}
	const jsonLd = JSON.stringify([jsonLdObj, breadcrumbLd]).replace(/</g, "<");
	return {
		chrome,
		story: {
			...base,
			body,
			jsonLd,
			canonical,
			commentList,
			videoUrl,
			qualityReport: "",
			seoTitle,
			seoDescription,
			shareDescription: text(bodyRows[0]?.share_description),
			shareImage: text(bodyRows[0]?.share_image),
			photos,
			sources: parseSources(bodyRows[0]?.sources),
			tagsList,
			isPremium,
			premiumLocked,
			correctionNote,
			postFormat,
			recipe: recipeData,
			isSponsored: isSponsoredStory
		},
		related: (await sql.query(`${CARD_SQL()} where ${LIVE_STATUS_SQL} ${tenantWhere("a")} and a.category = $1 and a.id <> $2 order by a.published_at desc limit 6`, [base.category, base.id])).map(card)
	};
}
async function fetchSection(category) {
	try {
		const { cached } = await import("./page-cache-xenDTy7m.js");
		return await cached(`section:${category}`, () => fetchSectionUncached(category), {
			freshMs: 45e3,
			staleMs: 3e5
		});
	} catch (err) {
		console.error("[fetchSection outer]", err);
		return emptySection(category);
	}
}
async function fetchSectionUncached(category) {
	try {
		const sql = await getSql();
		const chrome = await readChrome(sql);
		const label = chrome.categories.find((c) => c.slug === category)?.label || category.replace(/-/g, " ");
		try {
			return {
				chrome,
				category,
				label,
				stories: (await sql.query(`${CARD_SQL()} where ${LIVE_STATUS_SQL} ${tenantWhere("a")} and a.category = $1 order by a.published_at desc limit 24`, [category])).map(card)
			};
		} catch (e) {
			console.error("[fetchSection query]", e);
			return {
				chrome,
				category,
				label,
				stories: []
			};
		}
	} catch (err) {
		console.error("[fetchSection]", err);
		return emptySection(category);
	}
}
async function fetchWriter(handle) {
	const sql = await getSql();
	const chrome = await readChrome(sql);
	const people = await sql`
    select display_name, handle, bio, status, coalesce(avatar_url,'') as avatar_url
    from profiles where handle = ${handle}
  `;
	if (!people[0] || text(people[0].status) !== "active") return null;
	const rows = await sql.query(`${CARD_SQL()} where ${LIVE_STATUS_SQL} ${tenantWhere("a")} and p.handle = $1 order by a.published_at desc limit 48`, [handle]);
	return {
		chrome,
		name: text(people[0].display_name),
		handle: text(people[0].handle),
		bio: text(people[0].bio),
		avatarUrl: text(people[0].avatar_url),
		stories: rows.map(card)
	};
}
async function fetchSearch(query) {
	const sql = await getSql();
	const chrome = await readChrome(sql);
	const q = clean(query, 80);
	if (q.length < 2) return {
		chrome,
		query: q,
		stories: []
	};
	const like = `%${q.replace(/[\\%_]/g, "")}%`;
	return {
		chrome,
		query: q,
		stories: (await sql.query(`${CARD_SQL()} where ${LIVE_STATUS_SQL} ${tenantWhere("a")} and (a.title ilike $1 or a.dek ilike $1 or a.body ilike $1)
     order by a.published_at desc limit 24`, [like])).map(card)
	};
}
async function fetchPage(key) {
	const titles = {
		about: "About the newsroom",
		guide: "Write for Ledgerline",
		corrections: "Corrections",
		terms: "Terms of Service",
		privacy: "Privacy Policy",
		contact: "Contact",
		ethics: "Editorial standards & ethics",
		copyright: "Copyright & takedown",
		"media-kit": "Media kit for advertisers",
		help: "Help & support",
		savings: "Fixed-term savings",
		join: "Why join"
	};
	if (!titles[key]) return fallbackPage(key);
	try {
		const { getCmsPage } = await import("./cms-pages-B_rkPyoc.js").then((n) => n.t);
		const site = await getCmsPage(key);
		if (site && site.body) {
			const settings = await readSettings(await getSql());
			return {
				title: site.title,
				summary: site.summary,
				body: site.body,
				chrome: mergeChrome(chromeOf(settings))
			};
		}
	} catch {}
	let sql;
	let settings;
	try {
		sql = await getSql();
		settings = await readSettings(sql);
	} catch (err) {
		console.error("[fetchPage db]", err);
		return fallbackPage(key);
	}
	const defaults = {
		ethics: `Editorial standards

Ledgerline publishes original reporting. Writers and editors share responsibility for accuracy.

Fact-checking
Claims that can be checked must be checked. Name sources when possible. When a source must stay anonymous, explain why and what was done to verify their account.

Plagiarism and originality
Copied work without attribution is rejected. Substantial rewriting of another outlet's exclusive is not original reporting. AI tools may assist with research or language, but the writer is accountable for every published sentence. AI-assisted stories must be disclosed when the desk requires it.

Conflicts of interest
Writers must tell editors about financial, family, or political ties that a reasonable reader would want to know. Editors decide whether disclosure or recusal is required.

Opinion vs reporting
News reports, analysis, and opinion are labelled. Sponsored and branded content is labelled and kept separate from independent reporting.

Corrections
Factual errors are corrected with a dated note on the story. See the Corrections page for how to report an error.

Harassment
Personal attacks, threats, and coordinated brigading in comments or stories are not published.`,
		copyright: `Copyright and takedown

Writers retain copyright in their original work and grant Ledgerline a licence to publish it, as described in the Terms of Service.

Images and media
Use only photographs and media you own or have a clear right to publish. Credit the creator. Stock and wire images must comply with their licence.

Infringement complaints
If you believe material on Ledgerline infringes your copyright, write to the contact address with:
• your contact details
• a description of the work
• the URL of the material on this site
• a statement that you believe the use is not authorised

The desk will review and may remove or restrict access while the claim is assessed. Repeat infringement can lead to account suspension.

Plagiarism reports
Readers and writers may report suspected plagiarism via the story “Report” form or the contact address. Editors investigate before acting.`,
		"media-kit": `Media kit

Ledgerline reaches readers who follow original local and national reporting.

What we offer
• Display placements on the homepage, section pages, and story pages (labelled advertising)
• Sponsored / branded content packages (clearly disclosed)
• Newsletter sponsorship when the list is active

Audience
Public metrics (unique readers, top sections, countries) are available to serious enquiries. We do not sell personal data.

How to buy
Use the Contact page or the sponsored claim flow on the site. Include your organisation, target dates, budget range, and creative format.

Standards
Advertising is labelled. We decline ads that conflict with our editorial standards or that mislead readers. Rates and available slots are set by the LedgerlinePress desk.`
	};
	let body = key === "about" ? settings.about : key === "guide" ? settings.guide : key === "corrections" ? settings.corrections : key === "terms" ? settings.terms : key === "privacy" ? settings.privacy : key === "ethics" ? settings.ethics || defaults.ethics : key === "copyright" ? settings.copyright || defaults.copyright : key === "media-kit" ? settings.mediaKit || defaults["media-kit"] : "Messages come to the desk. We reply to the address you leave.";
	return {
		key,
		title: titles[key],
		body,
		summary: body.replace(/\s+/g, " ").slice(0, 180),
		chrome: chromeOf(settings)
	};
}
async function fetchSitemap() {
	const sql = await getSql();
	const chrome = await readChrome(sql);
	let rows = [];
	try {
		await articlesHasTenantId(sql);
		if (_articlesHasTenantId === false) rows = await sql`
        select slug, title, category from articles where status in ('approved','published') order by published_at desc
      `;
		else rows = await sql`
        select slug, title, category from articles where status in ('approved','published') and tenant_id = ${tenantIdForRead()} order by published_at desc
      `;
	} catch (e) {
		const msg = String(e?.message || e || "");
		if (/tenant_id|column .* does not exist/i.test(msg)) {
			_articlesHasTenantId = false;
			rows = await sql`
        select slug, title, category from articles where status in ('approved','published') order by published_at desc
      `;
		} else throw e;
	}
	return {
		chrome,
		stories: rows.map((r) => ({
			slug: r.slug,
			title: r.title,
			category: r.category
		}))
	};
}
async function sitemapXml(origin) {
	const now = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	return `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
		"/sitemap/core.xml",
		"/sitemap/stories.xml",
		"/sitemap/writers.xml",
		"/sitemap/services.xml",
		"/sitemap/providers.xml",
		"/sitemap/categories.xml",
		"/sitemap/news.xml",
		"/sitemap/locations.xml",
		"/sitemap/landings.xml",
		"/sitemap/images.xml"
	].map((path) => `  <sitemap><loc>${origin}${path}</loc><lastmod>${now}</lastmod></sitemap>`).join("\n")}\n</sitemapindex>\n`;
}
function xmlUrl(loc, lastmod, changefreq, priority) {
	return `  <url><loc>${loc}</loc>${lastmod ? `<lastmod>${String(lastmod).slice(0, 10)}</lastmod>` : ""}${changefreq ? `<changefreq>${changefreq}</changefreq>` : ""}${priority ? `<priority>${priority}</priority>` : ""}</url>`;
}
async function sitemapCoreXml(origin) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${[
		"/",
		"/about",
		"/guide",
		"/corrections",
		"/terms",
		"/privacy",
		"/contact",
		"/ethics",
		"/copyright",
		"/media-kit",
		"/sitemap",
		"/jobs",
		"/companies",
		"/career-resources",
		"/careers",
		"/entertainment",
		"/entertainment/competitions",
		"/heartbridge",
		"/hope",
		"/recipes",
		"/classifieds",
		"/directory",
		"/events",
		"/courses",
		"/savings",
		"/premium",
		"/advertise",
		"/newsletter",
		"/reporters",
		"/reporters/join",
		"/football",
		"/spaces",
		"/spaces/search",
		"/compare",
		"/search",
		...(await fetchSitemap()).chrome.categories.map((c) => `/section/${c.slug}`)
	].map((path) => xmlUrl(`${origin}${path}`, null, "daily", "0.8")).join("\n")}\n</urlset>\n`;
}
async function sitemapStoriesXml(origin) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await fetchSitemap()).stories.map((s) => xmlUrl(`${origin}/story/${s.slug}`, s.updatedAt || null, "weekly", "0.7")).join("\n")}\n</urlset>\n`;
}
async function sitemapWritersXml(origin) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await (await getSql())`
    select distinct p.handle from profiles p
    join articles a on a.author_id = p.user_id
    where a.status = 'approved' and p.status = 'active'
  `).map((r) => xmlUrl(`${origin}/writer/${r.handle}`, null, "weekly", "0.5")).join("\n")}\n</urlset>\n`;
}
async function sitemapServicesXml(origin) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await (await getSql())`
    select sp.slug as space_slug, s.slug as service_slug, coalesce(s.updated_at, s.published_at, s.created_at) as updated_at
    from provider_services s
    join provider_spaces sp on sp.id = s.space_id
    where s.status = 'live' and sp.status = 'active'
    order by s.published_at desc nulls last
    limit 45000
  `).map((r) => xmlUrl(`${origin}/spaces/${r.space_slug}/${r.service_slug}`, r.updated_at, "weekly", "0.6")).join("\n")}\n</urlset>\n`;
}
async function sitemapProvidersXml(origin) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await (await getSql())`
    select slug, coalesce(updated_at, created_at) as updated_at
    from provider_spaces
    where status = 'active'
    order by created_at desc
    limit 45000
  `).map((r) => xmlUrl(`${origin}/spaces/${r.slug}`, r.updated_at, "weekly", "0.6")).join("\n")}\n</urlset>\n`;
}
async function sitemapCategoriesXml(origin) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await (await getSql())`
    select slug from space_categories where enabled = true order by sort_order, name limit 5000
  `).map((r) => xmlUrl(`${origin}/spaces/category/${r.slug}`, null, "daily", "0.7")).join("\n")}\n</urlset>\n`;
}
async function robotsTxt(origin) {
	const o = origin.replace(/\/$/, "");
	return `User-agent: *
Allow: /
Disallow: /desk
Disallow: /login
Disallow: /join
Disallow: /api/
Disallow: /reset-password
Disallow: /embed/
Disallow: /complete-profile
Disallow: /advertise/dashboard
Disallow: /wallet
Disallow: /author/

# Search engines
User-agent: Googlebot
Allow: /

User-agent: Googlebot-News
Allow: /

User-agent: Bingbot
Allow: /

Sitemap: ${o}/sitemap.xml
Sitemap: ${o}/sitemap/core.xml
Sitemap: ${o}/sitemap/news.xml
Sitemap: ${o}/sitemap/images.xml
Sitemap: ${o}/sitemap/stories.xml
Sitemap: ${o}/sitemap/categories.xml
Sitemap: ${o}/sitemap/locations.xml
Sitemap: ${o}/sitemap/landings.xml
Sitemap: ${o}/sitemap/services.xml
Sitemap: ${o}/sitemap/providers.xml
Sitemap: ${o}/google-news.xml
Sitemap: ${o}/rss.xml
Sitemap: ${o}/atom.xml
`;
}
async function adsTxt() {
	const settings = await readSettings(await getSql());
	const match = /^ca-pub-(\d{8,20})$/.exec(settings.adsenseClient);
	if (!match) return "# Ledgerline ads.txt\n# Add a valid AdSense publisher ID on the admin desk.\n";
	return `google.com, pub-${match[1]}, DIRECT, f08c47fec0942fa0\n`;
}
async function addSubscriber(emailRaw, nameRaw, trap) {
	if (trap) return "You are on the list.";
	const email = clean(emailRaw, 120).toLowerCase();
	const name = clean(nameRaw, 80);
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new DeskError("Enter a real email address.");
	await (await getSql())`
    insert into subscribers (id, email, name)
    values (${crypto.randomUUID()}, ${email}, ${name})
    on conflict (email) do update set name = excluded.name, status = 'active'
  `;
	return "You are on the list.";
}
async function addMessage(input) {
	if (input.trap) return "Message received.";
	const name = clean(input.name, 80);
	const email = clean(input.email, 120).toLowerCase();
	const body = clean(input.body, 4e3);
	if (name.length < 2) throw new DeskError("Add your name.");
	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new DeskError("Enter a real email address.");
	if (body.length < 20) throw new DeskError("Write at least a sentence or two.");
	const sql = await getSql();
	if (num((await sql`
    select count(*)::int as n from messages
    where email = ${email} and created_at > now() - interval '1 hour'
  `)[0]?.n) >= 5) throw new DeskError("That address has sent several messages. Try again later.");
	await sql`
    insert into messages (id, name, email, body) values (${crypto.randomUUID()}, ${name}, ${email}, ${body})
  `;
	return "Message received. The desk will read it.";
}
async function bumpView(sql, slug, viewerKey, payerId) {
	const article = await articleBySlug(sql, slug);
	if (!article || !isLiveArticleStatus(article.status)) return;
	const day = nairobi().date;
	if (!(await sql`
    insert into article_views (article_id, viewer_key, view_date)
    values (${article.id}, ${viewerKey}, ${day})
    on conflict do nothing
    returning article_id
  `).length) return;
	await sql`update articles set views = views + 1 where id = ${article.id}`;
	if (!payerId || payerId === article.author_id) return;
	const settings = await readSettings(sql);
	await award(sql, article.author_id, article.id, "view", settings.view, `view:${article.id}:${payerId}:${day}`, "Unique read");
}
async function anonView(slug, ip, ua) {
	await bumpView(await getSql(), slug, `h:${await sha(`${ip}|${ua}`)}`, null);
}
async function authedView(userId, slug) {
	await bumpView(await getSql(), slug, `u:${userId}`, userId);
}
async function myLike(userId, slug) {
	const sql = await getSql();
	const article = await articleBySlug(sql, slug);
	if (!article) return false;
	return (await sql`select 1 as ok from likes where article_id = ${article.id} and user_id = ${userId}`).length > 0;
}
async function toggleLike(userId, slug) {
	const sql = await getSql();
	const profile = await requireProfile(sql, userId);
	if (profile.role === "subscriber" || profile.role === "author" || profile.role === "editor" || profile.role === "admin") {}
	const article = await articleBySlug(sql, slug);
	if (!article || !isLiveArticleStatus(article.status)) throw new DeskError("That story is not published.");
	if ((await sql`select 1 as ok from likes where article_id = ${article.id} and user_id = ${userId}`).length) {
		await sql`delete from likes where article_id = ${article.id} and user_id = ${userId}`;
		await sql`delete from earnings where ref_key = ${`like:${article.id}:${userId}`}`;
		return false;
	}
	await sql`
    insert into likes (article_id, user_id) values (${article.id}, ${userId})
    on conflict do nothing
  `;
	if (userId !== article.author_id) {
		const settings = await readSettings(sql);
		await award(sql, article.author_id, article.id, "like", settings.like, `like:${article.id}:${userId}`, "Like");
	}
	return true;
}
async function addComment(userId, slug, bodyRaw) {
	const sql = await getSql();
	await requireProfile(sql, userId);
	const body = clean(bodyRaw, 1200);
	if (body.length < 2) throw new DeskError("Write a comment first.");
	const article = await articleBySlug(sql, slug);
	if (!article || !isLiveArticleStatus(article.status)) throw new DeskError("That story is not published.");
	if (num((await sql`
    select count(*)::int as n from comments
    where user_id = ${userId} and created_at > now() - interval '10 minutes'
  `)[0]?.n) >= 6) throw new DeskError("Slow down a little, then comment again.");
	await sql`
    insert into comments (id, article_id, user_id, body) values (${crypto.randomUUID()}, ${article.id}, ${userId}, ${body})
  `;
	try {
		const { claimReaderEarn } = await import("./reader-earn-CmDUerCs.js").then((n) => n.a);
		await claimReaderEarn({
			userId,
			articleId: article.id,
			kind: "comment",
			dwellSeconds: 0
		});
	} catch (err) {
		console.error("[comment reward] skipped", err);
	}
	if (userId !== article.author_id) {
		const settings = await readSettings(sql);
		await award(sql, article.author_id, article.id, "comment", settings.comment, `comment:${article.id}:${userId}`, "Comment");
	}
}
async function replyComment(userId, commentId, bodyRaw) {
	const sql = await getSql();
	const profile = await requireProfile(sql, userId);
	const body = clean(bodyRaw, 1200);
	if (body.length < 2) throw new DeskError("Write a reply first.");
	const parent = (await sql`
    select c.id, c.article_id, a.author_id, c.parent_id
    from comments c join articles a on a.id = c.article_id
    where c.id = ${commentId}
  `)[0];
	if (!parent || parent.parent_id) throw new DeskError("Reply to the original comment.");
	const staff = [
		"editor",
		"admin",
		"super_admin",
		"accountant",
		"support",
		"technical",
		"marketer"
	].includes(profile.role);
	if (parent.author_id !== userId && !staff) throw new DeskError("You can reply on your own stories.");
	await sql`
    insert into comments (id, article_id, user_id, parent_id, body)
    values (${crypto.randomUUID()}, ${parent.article_id}, ${userId}, ${parent.id}, ${body})
  `;
}
async function recordShare(userId, slug) {
	const sql = await getSql();
	await requireProfile(sql, userId);
	const article = await articleBySlug(sql, slug);
	if (!article || !isLiveArticleStatus(article.status)) return;
	if (!(await sql`
    insert into shares (article_id, user_id) values (${article.id}, ${userId})
    on conflict do nothing
    returning article_id
  `).length) return;
	await sql`update articles set shares = shares + 1 where id = ${article.id}`;
	if (userId === article.author_id) return;
	const settings = await readSettings(sql);
	await award(sql, article.author_id, article.id, "share", settings.share, `share:${article.id}:${userId}`, "Share");
}
/** Widen profiles.role check so employer / pathway roles never violate profiles_role_check.
* IMPORTANT: getSql() only exposes tagged templates + .query() — there is no .unsafe().
* All DDL must use sql.query().
*/
var _roleConstraintReady = false;
async function ensureProfilesRoleConstraint() {
	if (_roleConstraintReady) return;
	try {
		const sql = await getSql();
		try {
			const cons = await sql.query(`select conname from pg_constraint
         where conrelid = 'profiles'::regclass and contype = 'c'
           and pg_get_constraintdef(oid) ilike '%role%'`);
			for (const c of cons || []) {
				const name = String(c.conname || "").replace(/[^a-zA-Z0-9_]/g, "");
				if (!name) continue;
				try {
					await sql.query(`alter table profiles drop constraint if exists ${name}`);
				} catch (e) {
					console.error("[ensureProfilesRoleConstraint] drop", name, e);
				}
			}
		} catch (e) {
			console.error("[ensureProfilesRoleConstraint] list constraints", e);
		}
		try {
			await sql.query(`alter table profiles drop constraint if exists profiles_role_check`);
		} catch {}
		await sql.query(`
      alter table profiles add constraint profiles_role_check check (role in (
        'subscriber', 'author', 'editor', 'admin', 'super_admin',
        'accountant', 'support', 'technical', 'marketer',
        'career_adviser', 'football_analyst', 'columnist', 'specialist',
        'recipe_chef', 'employer',
        'community_reporter', 'hope_contributor', 'heartbridge',
        'soko_seller', 'open_feed', 'savings', 'seeker', 'business',
        'event_organizer', 'entertainment', 'advertiser'
      ))
    `);
		try {
			await sql.query(`alter table profiles add column if not exists job_role text not null default ''`);
			await sql.query(`alter table profiles add column if not exists account_type text not null default ''`);
			await sql.query(`alter table profiles add column if not exists company_name text not null default ''`);
		} catch {}
		_roleConstraintReady = true;
	} catch (e) {
		console.error("[ensureProfilesRoleConstraint]", e);
	}
}
async function ensureFoundingAdminProfile(userId) {
	const sql = await getSql();
	const pinned = typeof process !== "undefined" ? (process.env.FOUNDING_ADMIN_EMAIL || "kipkoechgilbert372@gmail.com").trim().toLowerCase() : "kipkoechgilbert372@gmail.com";
	if (!pinned) return false;
	const rawEmail = text((await sql`
    select "email" from "user" where "id" = ${userId} limit 1
  `)[0]?.email).toLowerCase();
	let human = rawEmail;
	try {
		const { fromServiceAuthEmail, isServiceAuthEmail } = await import("./service-identity-DhQDKQJF.js").then((n) => n.a);
		if (isServiceAuthEmail(rawEmail)) human = (fromServiceAuthEmail(rawEmail) || rawEmail).toLowerCase();
	} catch {}
	if (!rawEmail || !(human === pinned || rawEmail === pinned)) return false;
	const profile = await sql`
    select role, status from profiles where user_id = ${userId} limit 1
  `;
	if (!profile[0] || profile[0].status === "blocked") return false;
	if (profile[0].role === "admin" || profile[0].role === "super_admin") return true;
	if (!(await sql`
    update profiles
    set role = 'super_admin', application_status = 'approved',
        display_name = case when coalesce(display_name, '') = '' or display_name ilike '%author%' then 'Founding Administrator' else display_name end
    where user_id = ${userId} and status <> 'blocked'
    returning user_id
  `).length) return false;
	await audit(sql, userId, "founding-admin", userId, "Configured founding administrator assigned to existing profile as super_admin (synthetic-email aware).");
	return true;
}
async function ensureProfile(userId, referralCode, inviteCode, preferredRole, countryCode, phone) {
	try {
		await ensureProfilesRoleConstraint();
	} catch {}
	const sql = await getSql();
	const existing = await sql`select * from profiles where user_id = ${userId}`;
	if (existing[0]) {
		const p = mapProfile(existing[0]);
		const promoted = await ensureFoundingAdminProfile(userId);
		const cc = clean(countryCode || "", 8).toUpperCase();
		const ph = clean(phone || "", 24);
		if (cc || ph) try {
			await sql`
          update profiles set
            country_code = case when coalesce(nullif(country_code, ''), '') = '' and ${cc} <> '' then ${cc} else country_code end,
            country_name = case when coalesce(nullif(country_code, ''), '') = '' and ${cc} <> '' then ${cc} else country_name end,
            phone = case when coalesce(nullif(phone, ''), '') = '' and ${ph} <> '' then ${ph} else phone end
          where user_id = ${userId}
        `;
		} catch (e) {
			console.error("[ensureProfile] backfill country/phone", e);
		}
		const pref = clean(preferredRole || "", 32).toLowerCase();
		if (pref === "employer") try {
			await sql`
          update profiles set
            role = case
              when role in ('admin', 'super_admin', 'editor', 'author') then role
              else 'employer'
            end,
            job_role = 'employer',
            account_type = 'employer',
            application_status = case
              when application_status = 'approved' then application_status
              when role in ('admin', 'super_admin', 'editor', 'author') then 'approved'
              when application_status = 'none' or application_status = '' or application_status is null then 'pending'
              else application_status
            end
          where user_id = ${userId}
        `;
			const updated = await sql`
          select role, application_status, status, job_role, account_type from profiles where user_id = ${userId}
        `;
			if (updated[0]) {
				p.role = String(updated[0].role || p.role);
				p.applicationStatus = String(updated[0].application_status || "");
				existing[0].job_role = String(updated[0].job_role || "employer");
				existing[0].account_type = String(updated[0].account_type || "employer");
			}
		} catch (e) {
			console.error("[ensureProfile] apply employer preferredRole on existing", e);
		}
		if (pref === "author" || pref === "writer") try {
			if (await ensureFoundingAdminProfile(userId)) {
				p.role = "super_admin";
				p.applicationStatus = "approved";
			} else {
				const cur = String(p.role || "").toLowerCase();
				if (![
					"admin",
					"super_admin",
					"editor",
					"employer"
				].includes(cur)) {
					await sql`
              update profiles set
                role = 'author',
                application_status = case
                  when application_status = 'approved' then application_status
                  when application_status = 'declined' then application_status
                  else 'approved'
                end
              where user_id = ${userId} and status <> 'blocked'
            `;
					p.role = "author";
					p.applicationStatus = "approved";
				}
			}
		} catch (e) {
			console.error("[ensureProfile] apply author preferredRole on existing", e);
		}
		if (pref === "event_organizer" || pref === "organizer" || pref === "events") try {
			const cur = String(p.role || "").toLowerCase();
			if (![
				"admin",
				"super_admin",
				"editor"
			].includes(cur)) {
				await sql`
            update profiles set
              role = case
                when role in ('admin', 'super_admin', 'editor') then role
                else 'event_organizer'
              end,
              job_role = 'event_organizer',
              account_type = 'event_organizer',
              application_status = case
                when application_status = 'approved' then application_status
                when application_status = 'none' or application_status = '' or application_status is null then 'approved'
                else application_status
              end
            where user_id = ${userId}
          `;
				const updated = await sql`
            select role, application_status, status, job_role, account_type from profiles where user_id = ${userId}
          `;
				if (updated[0]) {
					p.role = String(updated[0].role || p.role);
					p.applicationStatus = String(updated[0].application_status || "");
					existing[0].job_role = String(updated[0].job_role || "event_organizer");
					existing[0].account_type = String(updated[0].account_type || "event_organizer");
				}
			}
		} catch (e) {
			console.error("[ensureProfile] apply event_organizer preferredRole on existing", e);
		}
		if (pref === "admin" || pref === "super_admin" || pref === "editor") try {
			const cur = String(p.role || "").toLowerCase();
			if (![
				"admin",
				"super_admin",
				"editor"
			].includes(cur)) {} else await sql`
            update profiles set application_status = 'approved'
            where user_id = ${userId} and role in ('admin', 'super_admin', 'editor')
          `;
		} catch (e) {
			console.error("[ensureProfile] apply admin preferredRole on existing", e);
		}
		const jobRoleOut = String(existing[0].job_role || p.jobRole || "").toLowerCase();
		const accountTypeOut = String(existing[0].account_type || p.accountType || "").toLowerCase();
		if (promoted) return {
			founding: true,
			role: "super_admin",
			status: p.status,
			displayName: p.displayName,
			jobRole: jobRoleOut,
			accountType: accountTypeOut
		};
		return {
			founding: false,
			role: p.role,
			status: p.status,
			displayName: p.displayName,
			jobRole: jobRoleOut || (String(p.role).toLowerCase() === "employer" ? "employer" : ""),
			accountType: accountTypeOut || (String(p.role).toLowerCase() === "employer" ? "employer" : "")
		};
	}
	const users = await sql`
    select "name", "email", "image" from "user" where "id" = ${userId}
  `;
	const name = clean(users[0]?.name || "Member", 80);
	const email = text(users[0]?.email).toLowerCase();
	const noAdminYet = num((await sql`
    select count(*)::int as n from profiles where role in ('admin', 'super_admin') and user_id <> ${DESK_ID}
  `)[0]?.n) === 0;
	const pinned = typeof process !== "undefined" ? (process.env.FOUNDING_ADMIN_EMAIL || "kipkoechgilbert372@gmail.com").trim().toLowerCase() : "kipkoechgilbert372@gmail.com";
	const founding = Boolean(email && email === pinned) || noAdminYet && !pinned;
	let role = founding ? "super_admin" : "subscriber";
	let markEmployer = false;
	const invite = clean(inviteCode, 32);
	if (!founding && invite) {
		const invites = await sql`
      select role from invites where code = ${invite} and used_by is null
    `;
		if (invites[0] && [
			"author",
			"editor",
			"admin",
			"super_admin",
			"accountant",
			"support",
			"technical",
			"marketer",
			"career_adviser",
			"football_analyst",
			"columnist",
			"specialist",
			"recipe_chef",
			"employer"
		].includes(invites[0].role)) {
			role = invites[0].role;
			if (String(invites[0].role).toLowerCase() === "employer") markEmployer = true;
		}
	}
	if (!founding && role === "subscriber") {
		const pref = clean(preferredRole || "", 32).toLowerCase();
		const allowed = {
			author: "author",
			writer: "author",
			community_reporter: "community_reporter",
			reporter: "community_reporter",
			hope_contributor: "hope_contributor",
			hope: "hope_contributor",
			heartbridge: "heartbridge",
			employer: "employer",
			event_organizer: "event_organizer",
			organizer: "event_organizer",
			events: "event_organizer",
			entertainment: "entertainment",
			creator: "entertainment"
		};
		if (pref && allowed[pref]) role = allowed[pref];
		if (pref === "employer") {
			markEmployer = true;
			role = "employer";
		}
	}
	let referredBy = null;
	const ref = clean(referralCode, 32);
	if (ref) {
		const refs = await sql`
      select user_id from profiles
      where referral_code = ${ref} and user_id <> ${userId} and status = 'active'
    `;
		if (refs[0]) referredBy = refs[0].user_id;
	}
	let handle = slugify(name);
	if (handle === "desk") handle = "member";
	if ((await sql`select 1 as ok from profiles where handle = ${handle}`).length) handle = `${handle}-${userId.replace(/[^a-z0-9]/gi, "").slice(0, 4).toLowerCase() || "x"}`;
	const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
	const appStatus = role === "subscriber" ? "none" : markEmployer || role === "employer" ? "pending" : "approved";
	const jobRoleVal = markEmployer || role === "employer" ? "employer" : role === "event_organizer" ? "event_organizer" : "";
	const accountTypeVal = markEmployer || role === "employer" ? "employer" : role === "event_organizer" ? "event_organizer" : "";
	let inserted = [];
	try {
		inserted = await sql`
      insert into profiles (
        user_id, display_name, handle, avatar_url, role, referral_code, referred_by, application_status,
        job_role, account_type, tenant_id, home_tenant_id
      ) values (
        ${userId}, ${name}, ${handle}, ${text(users[0]?.image)}, ${role}, ${code}, ${referredBy},
        ${appStatus},
        ${jobRoleVal},
        ${accountTypeVal},
        ${tenantIdForWrite()}, ${tenantIdForWrite()}
      )
      on conflict (user_id) do nothing
      returning user_id
    `;
	} catch (e) {
		const msg = String(e?.message || e || "");
		if (/tenant_id|home_tenant_id|column .* does not exist/i.test(msg)) try {
			inserted = await sql`
          insert into profiles (
            user_id, display_name, handle, avatar_url, role, referral_code, referred_by, application_status,
            job_role, account_type
          ) values (
            ${userId}, ${name}, ${handle}, ${text(users[0]?.image)}, ${role}, ${code}, ${referredBy},
            ${appStatus},
            ${jobRoleVal},
            ${accountTypeVal}
          )
          on conflict (user_id) do nothing
          returning user_id
        `;
		} catch (e2) {
			console.error("[ensureProfile] insert profile fallback", e2);
			throw e2;
		}
		else {
			console.error("[ensureProfile] insert profile", e);
			throw e;
		}
	}
	if (inserted.length && invite && !founding && role !== "subscriber") await sql`update invites set used_by = ${userId} where code = ${invite} and used_by is null`;
	if (inserted.length) {
		const cc = clean(countryCode || "", 8).toUpperCase();
		const ph = clean(phone || "", 24);
		const cname = {
			KE: "Kenya",
			UG: "Uganda",
			TZ: "Tanzania",
			RW: "Rwanda",
			ET: "Ethiopia",
			NG: "Nigeria",
			GH: "Ghana",
			ZA: "South Africa",
			US: "United States",
			GB: "United Kingdom",
			CA: "Canada",
			IN: "India",
			AE: "United Arab Emirates",
			DE: "Germany",
			FR: "France",
			AU: "Australia"
		}[cc] || cc;
		if (cc || ph) try {
			await sql`
          update profiles set
            country_code = coalesce(nullif(${cc}, ''), country_code),
            country_name = coalesce(nullif(${cname}, ''), country_name),
            phone = coalesce(nullif(${ph}, ''), phone)
          where user_id = ${userId}
        `;
		} catch (e) {
			console.error("[ensureProfile] set country/phone", e);
		}
	}
	if (markEmployer) {
		try {
			await sql`
        update profiles set
          role = case
            when role in ('admin', 'super_admin', 'editor', 'author') then role
            else 'employer'
          end,
          job_role = 'employer',
          account_type = case
            when account_type in ('employer') then account_type
            when role in ('admin', 'super_admin') then account_type
            else 'employer'
          end,
          application_status = case
            when application_status = 'approved' then application_status
            when role in ('admin', 'super_admin', 'editor') then 'approved'
            else 'pending'
          end
        where user_id = ${userId}
      `;
		} catch (e) {
			console.error("[ensureProfile] mark employer", e);
		}
		try {
			const { brandEmailFrom, brandSubject, brandBody } = await import("./ledgerlinepress-branding-Bfqut3NM.js").then((n) => n.s);
			const host = process.env.SMTP_HOST;
			const user = process.env.SMTP_USER;
			const pass = process.env.SMTP_PASS;
			const to = email;
			if (to && host && user) await (await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1))).createTransport({
				host,
				port: Number(process.env.SMTP_PORT || 587),
				auth: {
					user,
					pass
				}
			}).sendMail({
				from: brandEmailFrom(process.env.SMTP_FROM || user),
				to,
				subject: brandSubject("Your CareerBridge employer account"),
				text: brandBody(`Hello ${name},\n\nYour employer account on LedgerlinePress is registered.\n\nSign in: /login/employer\nHiring workspace: /employer/dashboard\n\nAccess opens after you verify your email or LedgerlinePress approves your company account.\nThis login is not the author desk.\n\n— LedgerlinePress`)
			});
		} catch (e) {
			console.error("[ensureProfile] employer welcome mail", e);
		}
	}
	if (inserted.length && founding) await audit(sql, userId, "founding-admin", userId, "First member became the founding admin.");
	if (inserted.length && referredBy) try {
		const { attachInvite } = await import("./reader-earn-CmDUerCs.js").then((n) => n.a);
		await attachInvite(userId, ref);
	} catch (e) {
		console.error("[ensureProfile] attachInvite", e);
	}
	try {
		await maybeSettle(userId, false);
	} catch (err) {
		console.error(err);
	}
	return {
		founding: Boolean(inserted.length > 0 && founding),
		role,
		status: "active",
		displayName: name,
		jobRole: markEmployer || role === "employer" ? "employer" : "",
		accountType: markEmployer || role === "employer" ? "employer" : ""
	};
}
async function settlePeriod(sql, settings, period, actorId) {
	const people = await sql`
    select user_id, display_name, payment_method, payment_details
    from profiles
    where status = 'active'
      and role in ('author', 'editor', 'admin')
      and user_id <> ${DESK_ID}
      and payment_method <> ''
      and payment_details <> ''
  `;
	let count = 0;
	for (const person of people) {
		const userId = text(person.user_id);
		const bal = await balanceOf(sql, userId);
		if (bal.balance < settings.minPayout) continue;
		const method = text(person.payment_method);
		if ((await sql`
      insert into payouts (id, user_id, amount_cents, method, status, period, detail)
      values (
        ${crypto.randomUUID()}, ${userId}, ${bal.balance}, ${method}, 'approved', ${period},
        ${destination(method, text(person.payment_details)).slice(0, 240)}
      )
      on conflict (user_id, period) do nothing
      returning id
    `).length) count += 1;
	}
	await sql`
    insert into payout_runs (id, period, paid_count, created_by)
    values (${crypto.randomUUID()}, ${period}, ${count}, ${actorId})
    on conflict (period) do nothing
  `;
	await audit(sql, actorId || "system", "payroll", period, `Approved ${count} payouts (awaiting transfer).`);
	return count;
}
async function maybeSettle(actorId, force) {
	const sql = await getSql();
	const settings = await readSettings(sql);
	const now = nairobi();
	if (!force) {
		if (!settings.autoPayout) return "Automatic approval is off.";
		if (now.day < settings.payoutDay) return `Payout day is the ${settings.payoutDay} (Nairobi). Today is the ${now.day}.`;
		if ((await sql`select id from payout_runs where period = ${now.period}`).length) return "This month has already been approved.";
		const count = await settlePeriod(sql, settings, now.period, actorId);
		return `Approved ${count} payout${count === 1 ? "" : "s"} for ${now.period}.`;
	}
	const count = await settlePeriod(sql, settings, `${now.period}-manual-${Date.now()}`, actorId);
	return `Approved ${count} payout${count === 1 ? "" : "s"} now.`;
}
function blankDesk(profile, chrome, blocked) {
	return {
		blocked,
		profile,
		chrome,
		balance: 0,
		earned: 0,
		paid: 0,
		breakdown: [],
		stories: [],
		ledger: [],
		payouts: [],
		threads: [],
		referrals: [],
		referralEarned: 0,
		queue: [],
		people: [],
		invites: [],
		moderation: [],
		subscribers: [],
		payroll: [],
		payables: [],
		messages: [],
		audit: [],
		pages: {
			siteName: chrome.siteName,
			tagline: chrome.tagline,
			contactEmail: chrome.contactEmail,
			contactPhone: chrome.contactPhone,
			contactAddress: chrome.contactAddress,
			about: "",
			guide: "",
			corrections: "",
			terms: "",
			privacy: "",
			logoUrl: chrome.logoUrl,
			showLogo: chrome.showLogo,
			showSiteName: chrome.showSiteName,
			showTagline: chrome.showTagline
		}
	};
}
/**
* Lightweight author dashboard payload — prioritizes first paint.
* Avoids heavy desk-wide queries that can hang on cold DB / missing tables.
*/
async function loadAuthorDashboardFast(userId) {
	const sql = await getSql();
	let rows = await sql`select * from profiles where user_id = ${userId}`;
	if (!rows[0]) try {
		await ensureProfile(userId, "", "");
		rows = await sql`select * from profiles where user_id = ${userId}`;
	} catch (e) {
		console.error("[loadAuthorDashboardFast] ensureProfile", e);
	}
	if (!rows[0]) throw new DeskError("Profile missing. Complete registration or try again.");
	const profile = mapProfile(rows[0]);
	let chrome;
	try {
		chrome = chromeOf(await readSettings(sql));
	} catch {
		chrome = chromeOf({});
	}
	if (profile.status === "blocked") return blankDesk(profile, chrome, true);
	const data = blankDesk(profile, chrome, false);
	const withTimeout = async (p, ms, fallback) => {
		let timer;
		try {
			return await Promise.race([p, new Promise((_, rej) => {
				timer = setTimeout(() => rej(/* @__PURE__ */ new Error("timeout")), ms);
			})]);
		} catch {
			return fallback;
		} finally {
			if (timer) clearTimeout(timer);
		}
	};
	const emptyMoney = {
		balance: 0,
		earned: 0,
		paid: 0
	};
	const AUTHOR_STORIES_SQL = `
    select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
      a.views, a.shares, a.minutes, a.status,
      to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
      a.author_id as author_id,
      coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
      coalesce(nullif(p.handle, ''), '') as author_handle,
      coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
      (select count(*)::int from likes l where l.article_id = a.id) as likes,
      (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
      a.photos, coalesce(a.share_image, '') as share_image,
      coalesce(a.is_premium, false) as is_premium,
      coalesce(a.has_video, false) as has_video,
      coalesce(a.editor_note, '') as editor_note,
      to_char(coalesce(a.updated_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as updated_on
    from articles a
    left join profiles p on p.user_id = a.author_id
    left join "user" u on u.id = a.author_id
    where a.author_id = $1
    order by coalesce(a.updated_at, a.created_at) desc
    limit 80
  `;
	const AUTHOR_STORIES_SQL_FALLBACK = `
    select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
      a.views, a.shares, a.minutes, a.status,
      to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
      a.author_id as author_id,
      coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
      coalesce(nullif(p.handle, ''), '') as author_handle,
      coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
      (select count(*)::int from likes l where l.article_id = a.id) as likes,
      (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
      a.photos, coalesce(a.share_image, '') as share_image,
      coalesce(a.is_premium, false) as is_premium,
      coalesce(a.has_video, false) as has_video,
      '' as editor_note,
      to_char(coalesce(a.updated_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as updated_on
    from articles a
    left join profiles p on p.user_id = a.author_id
    left join "user" u on u.id = a.author_id
    where a.author_id = $1
    order by coalesce(a.updated_at, a.created_at) desc
    limit 80
  `;
	const loadAuthorStories = async () => {
		try {
			if (typeof sql.query === "function") try {
				return await sql.query(AUTHOR_STORIES_SQL, [userId]);
			} catch {
				return await sql.query(AUTHOR_STORIES_SQL_FALLBACK, [userId]);
			}
			try {
				return await sql`
          select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
            a.views, a.shares, a.minutes, a.status,
            to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
            a.author_id as author_id,
            coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
            coalesce(nullif(p.handle, ''), '') as author_handle,
            coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
            (select count(*)::int from likes l where l.article_id = a.id) as likes,
            (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
            a.photos, coalesce(a.share_image, '') as share_image,
            coalesce(a.is_premium, false) as is_premium,
            coalesce(a.has_video, false) as has_video,
            coalesce(a.editor_note, '') as editor_note,
            to_char(coalesce(a.updated_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as updated_on
          from articles a
          left join profiles p on p.user_id = a.author_id
          left join "user" u on u.id = a.author_id
          where a.author_id = ${userId}
          order by coalesce(a.updated_at, a.created_at) desc
          limit 80
        `;
			} catch {
				return await sql`
          select a.id, a.title, a.slug, a.dek, a.category, a.monetized, a.featured,
            a.views, a.shares, a.minutes, a.status,
            to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
            a.author_id as author_id,
            coalesce(nullif(p.display_name, ''), nullif(u.name, ''), 'Staff') as author_name,
            coalesce(nullif(p.handle, ''), '') as author_handle,
            coalesce(nullif(p.avatar_url, ''), nullif(u.image, ''), '') as author_avatar,
            (select count(*)::int from likes l where l.article_id = a.id) as likes,
            (select count(*)::int from comments c where c.article_id = a.id and c.status = 'visible') as comments,
            a.photos, coalesce(a.share_image, '') as share_image,
            coalesce(a.is_premium, false) as is_premium,
            coalesce(a.has_video, false) as has_video,
            '' as editor_note,
            to_char(coalesce(a.updated_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as updated_on
          from articles a
          left join profiles p on p.user_id = a.author_id
          left join "user" u on u.id = a.author_id
          where a.author_id = ${userId}
          order by coalesce(a.updated_at, a.created_at) desc
          limit 80
        `;
			}
		} catch (e) {
			console.error("[loadAuthorDashboardFast] stories", e);
			return [];
		}
	};
	const [money, storyRows, ledgerRows, payoutRows, articleEarnRows, referralRows, refSum] = await Promise.all([
		withTimeout(balanceOf(sql, userId), 4e3, emptyMoney),
		withTimeout(loadAuthorStories(), 6e3, []),
		withTimeout(sql`
        select e.id, e.kind, e.amount_cents, e.note, e.article_id,
          to_char(e.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on,
          coalesce(a.title, '') as story_title
        from earnings e
        left join articles a on a.id = e.article_id
        where e.user_id = ${userId}
        order by e.created_at desc
        limit 40
      `.catch(() => []), 4e3, []),
		withTimeout(sql`
        select id, amount_cents, method, status, period, detail,
          to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
        from payouts where user_id = ${userId} order by created_at desc limit 12
      `.catch(() => []), 4e3, []),
		withTimeout(sql`
        select article_id, coalesce(sum(amount_cents), 0)::int as amount
        from earnings
        where user_id = ${userId} and article_id is not null
          and coalesce(reverse_reason, '') = ''
        group by article_id
      `.catch(() => []), 4e3, []),
		withTimeout(sql`
        select p.user_id, p.display_name, p.handle,
          to_char(p.created_at at time zone 'UTC', 'DD Mon YYYY') as joined_on,
          p.application_status
        from profiles p
        where p.referred_by = ${userId}
        order by p.created_at desc
        limit 30
      `.catch(() => []), 4e3, []),
		withTimeout(sql`
        select coalesce(sum(amount_cents), 0)::int as amount
        from earnings
        where user_id = ${userId} and kind = 'referral'
          and coalesce(reverse_reason, '') = ''
      `.catch(() => [{ amount: 0 }]), 3e3, [{ amount: 0 }])
	]);
	const earnByArticle = /* @__PURE__ */ new Map();
	for (const row of articleEarnRows || []) if (row?.article_id) earnByArticle.set(String(row.article_id), num(row.amount));
	data.balance = money.balance;
	data.earned = money.earned;
	data.paid = money.paid;
	data.stories = (storyRows || []).map((r) => {
		const id = text(r.id);
		return {
			...card(r),
			body: "",
			editorNote: text(r.editor_note),
			earned: earnByArticle.get(id) || 0,
			status: text(r.status),
			updatedOn: text(r.updated_on)
		};
	});
	data.ledger = (ledgerRows || []).map((r) => ({
		id: text(r.id),
		kind: text(r.kind),
		amount: num(r.amount_cents),
		note: text(r.note),
		createdOn: text(r.created_on),
		storyTitle: text(r.story_title) || "Untitled",
		articleId: text(r.article_id)
	}));
	try {
		data.payouts = (payoutRows || []).map(mapPayout);
	} catch {
		data.payouts = [];
	}
	data.breakdown = [];
	data.threads = [];
	data.referrals = (referralRows || []).map((r) => ({
		userId: text(r.user_id),
		displayName: text(r.display_name) || "Author",
		handle: text(r.handle),
		joinedOn: text(r.joined_on),
		applicationStatus: text(r.application_status)
	}));
	data.referralEarned = num(refSum?.[0]?.amount);
	data.referralRewardCents = chrome?.rates?.referral ?? 0;
	data.postRewardCents = chrome?.rates?.post ?? 0;
	data.showAuthorRatesTable = chrome?.rates?.showAuthorRatesTable !== false;
	try {
		const { getAuthorDailyArticleLimit, countAuthorArticlesToday } = await import("./author-daily-limit.server-Bc0qXMEJ.js");
		const dailyLimit = await getAuthorDailyArticleLimit();
		const usedToday = dailyLimit > 0 ? await countAuthorArticlesToday(userId) : 0;
		data.authorDaily = {
			limit: dailyLimit,
			used: usedToday,
			remaining: dailyLimit > 0 ? Math.max(0, dailyLimit - usedToday) : null
		};
	} catch {
		data.authorDaily = {
			limit: chrome?.rates?.authorDailyArticleLimit ?? 0,
			used: 0,
			remaining: null
		};
	}
	try {
		const { getAuthorTopics } = await import("./author-topics-jcz_t3FS.js").then((n) => n.t);
		const t = await getAuthorTopics(userId);
		data.authorTopics = {
			topics: t.topics || [],
			canEdit: t.canEdit,
			nextEditAt: t.nextEditAt,
			maxAuthorTopics: t.settings?.maxAuthorTopics ?? 4,
			topicEditDays: t.settings?.topicEditDays ?? 30,
			allowedCategories: t.settings?.allowedCategories || []
		};
	} catch {
		data.authorTopics = null;
	}
	return data;
}
async function loadDesk(userId) {
	const sql = await getSql();
	try {
		await ensureFoundingAdminProfile(userId);
	} catch (e) {
		console.error("[loadDesk] ensureFoundingAdminProfile", e);
	}
	let rows = await sql`select * from profiles where user_id = ${userId}`;
	if (!rows[0]) try {
		await ensureProfile(userId, "", "");
		rows = await sql`select * from profiles where user_id = ${userId}`;
	} catch (e) {
		console.error("[loadDesk] ensureProfile fallback", e);
	}
	if (!rows[0]) throw new DeskError("Profile missing.");
	const profile = mapProfile(rows[0]);
	const settings = await readSettings(sql);
	const chrome = chromeOf(settings);
	if (profile.status === "blocked") return blankDesk(profile, chrome, true);
	let authorsCanPostJobs = false;
	try {
		const rows = await (await getSql())`select authors_can_post_jobs from site_settings where id = 1`;
		authorsCanPostJobs = rows[0]?.authors_can_post_jobs === true || rows[0]?.authors_can_post_jobs === "t" || rows[0]?.authors_can_post_jobs === "true";
	} catch {}
	maybeSettle(userId, false).catch((err) => console.error("[loadDesk] maybeSettle", err));
	const [money, breakdownRows, storyRows, ledgerRows, payoutRows, threadRows, referralRows, refSum] = await Promise.all([
		balanceOf(sql, userId),
		sql`
      select kind, coalesce(sum(amount_cents), 0)::int as amount, count(*)::int as count
      from earnings where user_id = ${userId} group by kind
    `,
		sql.query(`${CARD_SQL().replace("as comments", "as comments, a.body, a.editor_note, coalesce((select sum(amount_cents)::int from earnings e where e.article_id = a.id and e.user_id = a.author_id), 0) as earned")}
       where a.author_id = $1 order by a.updated_at desc limit 20`, [userId]),
		sql`
      select e.id, e.kind, e.amount_cents, e.note,
        to_char(e.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on,
        coalesce(a.title, '') as story_title
      from earnings e
      left join articles a on a.id = e.article_id
      where e.user_id = ${userId}
      order by e.created_at desc
      limit 20
    `,
		sql`
      select id, amount_cents, method, status, period, detail,
        to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from payouts where user_id = ${userId} order by created_at desc limit 24
    `,
		sql`
      select c.id, c.body, a.title as story_title, a.slug as story_slug, p.display_name as author_name,
        to_char(c.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from comments c
      join articles a on a.id = c.article_id
      join profiles p on p.user_id = c.user_id
      where a.author_id = ${userId} and c.user_id <> ${userId} and c.parent_id is null and c.status = 'visible'
      order by c.created_at desc limit 15
    `,
		sql`
      select display_name, handle, to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as joined_on
      from profiles where referred_by = ${userId} order by created_at desc limit 40
    `,
		sql`
      select coalesce(sum(amount_cents), 0)::int as amount from earnings
      where user_id = ${userId} and kind = 'referral'
    `
	]);
	const breakdown = breakdownRows.map((r) => ({
		kind: r.kind,
		amount: num(r.amount),
		count: num(r.count)
	}));
	const stories = storyRows.map((r) => ({
		...card(r),
		body: text(r.body),
		editorNote: text(r.editor_note),
		earned: num(r.earned)
	}));
	const ledger = ledgerRows.map((r) => ({
		id: text(r.id),
		kind: text(r.kind),
		amount: num(r.amount_cents),
		note: text(r.note),
		createdOn: text(r.created_on),
		storyTitle: text(r.story_title) || "Untitled"
	}));
	const payouts = payoutRows.map(mapPayout);
	const threads = threadRows.map((r) => ({
		id: text(r.id),
		body: text(r.body),
		storyTitle: text(r.story_title) || "Untitled",
		storySlug: text(r.story_slug),
		authorName: text(r.author_name) || "Reader",
		createdOn: text(r.created_on)
	}));
	const data = blankDesk(profile, chrome, false);
	data.balance = money.balance;
	data.earned = money.earned;
	data.paid = money.paid;
	data.breakdown = breakdown;
	data.stories = stories;
	data.ledger = ledger;
	data.payouts = payouts;
	data.threads = threads;
	data.referrals = referralRows.map((r) => ({
		name: text(r.display_name),
		handle: text(r.handle),
		joinedOn: text(r.joined_on)
	}));
	data.referralEarned = num(refSum[0]?.amount);
	data.pages = {
		siteName: settings.siteName,
		tagline: settings.tagline,
		contactEmail: settings.contactEmail,
		contactPhone: settings.contactPhone,
		contactAddress: settings.contactAddress,
		about: settings.about,
		guide: settings.guide,
		corrections: settings.corrections,
		terms: settings.terms,
		privacy: settings.privacy,
		logoUrl: settings.logoUrl,
		showLogo: settings.showLogo,
		showSiteName: settings.showSiteName,
		showTagline: settings.showTagline
	};
	if ([
		"editor",
		"admin",
		"super_admin",
		"accountant",
		"support",
		"technical",
		"marketer"
	].includes(profile.role)) {
		const [queueRows, people, invites, mods] = await Promise.all([
			sql.query(`${CARD_SQL().replace("as comments", "as comments, a.body, a.editor_note, 0 as earned")} where a.status in ('pending', 'revision', 'review', 'submitted', 'under_review') order by a.updated_at asc limit 50`),
			sql`
        select p.user_id, p.display_name, p.handle, p.role, p.status, p.application_status,
          p.application_note, to_char(p.created_at at time zone 'UTC', 'DD Mon YYYY') as joined_on,
          coalesce(u.email, '') as email, coalesce(p.phone, '') as phone,
          coalesce(p.job_role, '') as job_role, coalesce(p.account_type, '') as account_type,
          coalesce(p.company_name, '') as company_name
        from profiles p
        left join "user" u on u.id = p.user_id
        where p.user_id <> ${DESK_ID}
        order by p.created_at desc
        limit 100
      `,
			sql`
        select code, role, used_by, to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
        from invites where created_by = ${userId} or ${profile.role} = 'admin'
        order by created_at desc limit 20
      `,
			sql`
        select c.id, c.body, c.status, a.title as story_title, p.display_name as author_name,
          to_char(c.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
        from comments c
        join articles a on a.id = c.article_id
        join profiles p on p.user_id = c.user_id
        order by c.created_at desc limit 15
      `
		]);
		data.queue = queueRows.map((r) => ({
			...card(r),
			body: text(r.body),
			editorNote: text(r.editor_note),
			earned: 0
		}));
		try {
			const publishedRows = await sql.query(`${CARD_SQL().replace("as comments", "as comments, a.body, a.editor_note, 0 as earned")} where a.status = 'approved' ${tenantWhere("a")} order by a.updated_at desc limit 25`);
			const ownIds = new Set(data.stories.map((s) => s.id));
			for (const r of publishedRows) {
				const c = card(r);
				if (ownIds.has(c.id)) continue;
				data.stories.push({
					...c,
					body: text(r.body),
					editorNote: text(r.editor_note),
					earned: 0
				});
			}
		} catch (e) {
			console.error("[loadDesk] published for edit", e);
		}
		data.people = people.map((r) => ({
			userId: text(r.user_id),
			displayName: text(r.display_name) || text(r.company_name) || "User",
			handle: text(r.handle),
			email: text(r.email),
			role: text(r.role),
			status: text(r.status),
			applicationStatus: text(r.application_status),
			applicationNote: text(r.application_note),
			joinedOn: text(r.joined_on),
			phone: text(r.phone),
			jobRole: text(r.job_role),
			accountType: text(r.account_type),
			companyName: text(r.company_name)
		}));
		data.invites = invites.map((r) => ({
			code: text(r.code),
			role: text(r.role),
			used: Boolean(r.used_by),
			createdOn: text(r.created_on)
		}));
		data.moderation = mods.map((r) => ({
			id: text(r.id),
			body: text(r.body),
			status: text(r.status),
			storyTitle: text(r.story_title) || "Untitled",
			authorName: text(r.author_name) || "User",
			createdOn: text(r.created_on)
		}));
	}
	if (profile.role === "admin") {
		data.subscribers = (await sql`
      select id, email, name, status, to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from subscribers order by created_at desc limit 40
    `).map((r) => ({
			id: text(r.id),
			email: text(r.email),
			name: text(r.name),
			status: text(r.status),
			createdOn: text(r.created_on)
		}));
		data.payroll = (await sql`
      select id, amount_cents, method, status, period, detail,
        to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from payouts order by created_at desc limit 40
    `).map(mapPayout);
		const earners = await sql`
      select user_id, display_name, payment_method, payment_details
      from profiles
      where role in ('author', 'editor', 'admin') and user_id <> ${DESK_ID} and status = 'active'
    `;
		const payables = [];
		for (const person of earners) {
			const bal = await balanceOf(sql, text(person.user_id));
			if (bal.balance <= 0) continue;
			payables.push({
				userId: text(person.user_id),
				name: text(person.display_name),
				balance: bal.balance,
				method: text(person.payment_method) || "Not set",
				destination: destination(text(person.payment_method), text(person.payment_details)) || "No payment details"
			});
		}
		data.payables = payables;
		data.messages = (await sql`
      select id, name, email, body, to_char(created_at at time zone 'UTC', 'DD Mon YYYY') as created_on
      from messages order by created_at desc limit 40
    `).map((r) => ({
			id: text(r.id),
			name: text(r.name),
			email: text(r.email),
			body: text(r.body),
			createdOn: text(r.created_on)
		}));
		data.audit = (await sql`
      select g.id, g.action, g.target, g.detail,
        to_char(g.created_at at time zone 'UTC', 'DD Mon YYYY') as created_on,
        coalesce(p.display_name, 'System') as actor
      from audit_log g
      left join profiles p on p.user_id = g.actor_id
      order by g.created_at desc limit 40
    `).map((r) => ({
			id: text(r.id),
			action: text(r.action),
			target: text(r.target),
			detail: text(r.detail),
			createdOn: text(r.created_on),
			actor: text(r.actor)
		}));
	}
	data.authorsCanPostJobs = authorsCanPostJobs;
	const arr = (v) => Array.isArray(v) ? v : [];
	data.breakdown = arr(data.breakdown);
	data.stories = arr(data.stories);
	data.ledger = arr(data.ledger);
	data.payouts = arr(data.payouts);
	data.threads = arr(data.threads);
	data.referrals = arr(data.referrals);
	data.queue = arr(data.queue);
	data.people = arr(data.people);
	data.invites = arr(data.invites);
	data.moderation = arr(data.moderation);
	data.subscribers = arr(data.subscribers);
	data.payroll = arr(data.payroll);
	data.payables = arr(data.payables);
	data.messages = arr(data.messages);
	data.audit = arr(data.audit);
	data.pages = data.pages || {};
	data.chrome = data.chrome || {};
	data.profile = data.profile || {};
	return data;
}
function mapPayout(r) {
	return {
		id: text(r.id),
		amount: num(r.amount_cents),
		method: text(r.method),
		status: text(r.status),
		period: text(r.period),
		detail: text(r.detail),
		createdOn: text(r.created_on)
	};
}
async function saveBio(userId, bioRaw) {
	const sql = await getSql();
	await requireProfile(sql, userId);
	await sql`update profiles set bio = ${clean(bioRaw, 400)} where user_id = ${userId}`;
	return "Bio saved.";
}
/** Best-effort: drop rigid category check when migrations have not run on this DB. */
var _categoryConstraintRelaxed = false;
async function ensureArticlesCategoryConstraintLoose(sql) {
	if (_categoryConstraintRelaxed) return;
	try {
		await sql`alter table articles drop constraint if exists articles_category_check`;
		_categoryConstraintRelaxed = true;
	} catch {}
}
async function saveStory(userId, input) {
	const sql = await getSql();
	await ensureArticlesCategoryConstraintLoose(sql);
	const profile = await requireProfile(sql, userId);
	const isDeskStaff = [
		"admin",
		"super_admin",
		"editor"
	].includes(String(profile.role || "").toLowerCase());
	if (profile.role === "subscriber") throw new DeskError("Apply to write, and wait for an editor, before filing a story.");
	if (!isDeskStaff && input.submit) try {
		const { assertAuthorDailyLimit } = await import("./author-daily-limit.server-Bc0qXMEJ.js");
		if (!String(input.id || "").trim()) await assertAuthorDailyLimit(userId);
	} catch (e) {
		if (e instanceof DeskError) throw e;
		if (e instanceof Error && /Daily article limit/i.test(e.message)) throw new DeskError(e.message);
		throw e;
	}
	let emailVerificationRequired = false;
	let emailVerified = true;
	if (!isDeskStaff) try {
		const requireEv = (await sql`select require_email_verification from site_settings where id = 1`)[0]?.require_email_verification;
		emailVerificationRequired = requireEv === true || requireEv === "t" || requireEv === "true" || requireEv === 1;
		if (emailVerificationRequired) {
			const u = await sql`select "emailVerified" as ev from "user" where id = ${userId} limit 1`;
			const p2 = await sql`select coalesce(email_verified, false) as ev from profiles where user_id = ${userId} limit 1`;
			emailVerified = u[0]?.ev === true || u[0]?.ev === "t" || p2[0]?.ev === true || p2[0]?.ev === "t";
		}
	} catch {}
	{
		const fmt = String(input.postFormat || "article");
		if (fmt === "recipe") try {
			const on = (await sql`select recipes_enabled from site_settings where id = 1`)[0]?.recipes_enabled;
			if (on === false || on === "f" || on === 0) throw new DeskError("Recipe publishing is disabled by LedgerlinePress.");
		} catch (e) {
			if (e instanceof DeskError) throw e;
		}
		if (fmt === "article") try {
			const on = (await sql`select article_format_enabled from site_settings where id = 1`)[0]?.article_format_enabled;
			if (on === false || on === "f" || on === 0) {}
		} catch {}
	}
	let title = clean(input.title, 140);
	const dek = clean(input.dek, 240);
	const body = clean(String(input.body || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">"), 2e4);
	if (!title && !input.submit) title = "Untitled draft";
	let category = String(input.category || "").trim().toLowerCase();
	{
		const cats = ((await readChrome(sql)).categories || []).filter((c) => c && c.slug && String(c.slug).toLowerCase() !== "jobs");
		if (isDeskStaff) {
			if (!category || category === "jobs") category = cats[0]?.slug || "general";
		} else {
			const allow = (profile.categoryAllowlist || []).map((s) => String(s).toLowerCase()).filter((s) => s && s !== "jobs");
			const pool = allow.length ? cats.filter((c) => allow.includes(String(c.slug).toLowerCase())) : cats;
			const effective = pool.length ? pool : cats;
			if (!effective.length) throw new DeskError("No story sections are configured yet. Ask an admin to add categories in Settings.");
			if (!category || category === "jobs" || !effective.some((c) => c.slug === category)) {
				if (!input.submit) category = effective[0].slug;
				else if (!category || category === "jobs") throw new DeskError("Pick a section for your story (Politics, Business, Sports, …).");
				else throw new DeskError("That section is not available. Choose one of: " + effective.map((c) => c.label || c.slug).join(", ") + ".");
			}
			if (allow.length && !allow.includes(category)) throw new DeskError("Your role is limited to these sections: " + allow.join(", ") + ". Ask an admin to change your categories.");
		}
	}
	{
		const { sanitizeArticleCategory } = await import("./article-categories-allowed-B991uxcc.js");
		category = sanitizeArticleCategory(category);
	}
	{
		const et = String(input.editorType || "markdown").toLowerCase();
		const allowed = isDeskStaff ? [
			"markdown",
			"richtext",
			"block",
			"tinymce",
			"quill"
		] : profile.allowedEditors?.length ? profile.allowedEditors.map((e) => e.toLowerCase()) : [
			"markdown",
			"richtext",
			"block",
			"quill"
		];
		if (!isDeskStaff && !allowed.includes(et)) throw new DeskError("Your account may only use these editors: " + allowed.join(", "));
	}
	const photoCount = (input.photos ?? []).filter(Boolean).length;
	if (!input.submit) {
		if (title.length < 1 && body.length < 1 && photoCount < 1) throw new DeskError("Add a headline, body, or image before saving a draft.");
	} else {
		if (title.length < 8) throw new DeskError("Add a headline of at least 8 characters before sending to the editor.");
		if (!isDeskStaff && photoCount < 1) throw new DeskError("Attach at least one image before submitting. LedgerlinePress requires a photo on every author submission so editors can review visuals with the copy.");
		if (body.length < 40 && photoCount < 1) throw new DeskError("Add story text (or at least one image) before sending to the editor.");
		if (String(input.postFormat || "article").toLowerCase() === "recipe") {
			const { parseRecipe, validateRecipeForPublish } = await import("./recipes-Dvzm0NIU.js").then((n) => n.a);
			const v = validateRecipeForPublish(parseRecipe(input.recipe ?? input.recipeJson ?? {}), {
				title,
				imageCount: photoCount,
				description: String(input.dek || input.dek || "")
			});
			const errs = v.issues.filter((i) => i.severity === "error").map((i) => i.message);
			if (!v.ok) throw new DeskError("Recipe failed SEO structured-data checks: " + errs.join("; "));
		}
	}
	let status = input.submit ? isDeskStaff ? "approved" : "pending" : "draft";
	let qualityReport = "";
	let qualityScore = 0;
	let originalityScore = 0;
	let autoApproved = false;
	if (input.submit && isDeskStaff) {
		const s = (await sql`select min_words, max_words, banned_words, auto_approve_threshold, politics_fresh_hours, enable_premium from site_settings where id = 1`)[0] || {};
		const analysis = runQualityCheck({
			title,
			body,
			minWords: Number(s.min_words) || 150,
			maxWords: Number(s.max_words) || 5e3,
			bannedWords: String(s.banned_words || ""),
			isPolitics: category === "politics" || /\b(election|parliament|governor|president)\b/i.test(body),
			eventDate: null,
			politicsFreshHours: Number(s.politics_fresh_hours) || 72
		});
		qualityReport = JSON.stringify(analysis);
		qualityScore = analysis.qualityScore ?? 0;
		originalityScore = analysis.originalityScore ?? 0;
		if (!analysis.passed) throw new DeskError("Article failed quality checks: " + analysis.issues.filter((i) => i.severity === "error").map((i) => i.message).join("; "));
		const spellCount = (analysis.issues || []).filter((i) => /spell/i.test(String(i.code || "")) || /spell/i.test(String(i.message || ""))).length;
		const { evaluateContentGates } = await import("./content-apis-0wvEedU-.js").then((n) => n.t);
		const gates = await evaluateContentGates({
			body,
			photos: (input.photos ?? []).filter(Boolean),
			spellIssueCount: spellCount
		});
		qualityReport = JSON.stringify({
			local: analysis,
			gates
		});
		if (!gates.passed) throw new DeskError("Article failed content gates: " + gates.messages.join("; "));
		if (String(input.postFormat || "").toLowerCase() === "recipe") {
			const { parseRecipe, validateRecipeForPublish } = await import("./recipes-Dvzm0NIU.js").then((n) => n.a);
			const recipeParsed = parseRecipe(input.recipe ?? input.recipeJson ?? {});
			const photoN = (input.photos ?? []).filter(Boolean).length;
			const v = validateRecipeForPublish(recipeParsed, {
				title,
				imageCount: photoN,
				description: String(input.dek || "")
			});
			if (!v.ok) throw new DeskError("Recipe failed SEO structured-data checks: " + v.issues.filter((i) => i.severity === "error").map((i) => i.message).join("; "));
		}
		if (gates.external.uniquenessPct != null) originalityScore = Math.max(originalityScore, Math.round(gates.external.uniquenessPct));
		try {
			const { runAiEditorialReview } = await import("./ai-partners.server-B6W6EP8c.js");
			const wc = body.trim().split(/\s+/).filter(Boolean).length;
			const reviewArticleId = input.id || "";
			if (reviewArticleId) {
				const aiRev = await runAiEditorialReview({
					articleId: reviewArticleId,
					title,
					body,
					category,
					authorName: profile.displayName || profile.handle || "",
					photos: (input.photos ?? []).filter(Boolean),
					sources: JSON.stringify(input.sources || []),
					wordCount: wc,
					minWords: Number(s.min_words) || 150,
					maxWords: Number(s.max_words) || 5e3
				});
				if (aiRev.ran && aiRev.decision) {
					qualityReport = JSON.stringify({
						local: analysis,
						gates,
						editorialDecision: aiRev.decision
					});
					if (aiRev.applyStatus === "approved") {
						status = "approved";
						autoApproved = true;
					} else if (aiRev.applyStatus === "rejected") status = "rejected";
					else if (aiRev.applyStatus === "revision") status = "revision";
				}
			}
		} catch (e) {
			console.error("[saveStory] ai editorial", e);
		}
		const threshold = Number(s.auto_approve_threshold) || 85;
		const reviewMode = (profile.reviewMode || "queue").toLowerCase();
		if (reviewMode === "auto") {
			status = "approved";
			autoApproved = true;
		} else if (gates.autoApproveEligible || analysis.autoApproveEligible || qualityScore >= threshold && originalityScore >= Math.max(50, threshold - 20)) {
			if (reviewMode !== "admin" && reviewMode !== "editor") {
				status = "approved";
				autoApproved = true;
			}
		}
		if (reviewMode === "admin" || reviewMode === "editor") {
			status = "pending";
			autoApproved = false;
		}
		if (isDeskStaff && input.submit) {
			status = "approved";
			autoApproved = true;
		} else if (!isDeskStaff && input.submit && status === "approved" && emailVerificationRequired && !emailVerified) {
			status = "pending";
			autoApproved = false;
		}
		input.__contentGates = gates;
		input.__reviewMode = reviewMode;
	}
	const mins = minutesOf(body);
	const existingId = String(input.id || "").trim();
	if (!existingId) {
		let slug = slugify(title);
		if ((await sql`select 1 as ok from articles where slug = ${slug}`).length) slug = `${slug}-${crypto.randomUUID().slice(0, 4)}`;
		const id = crypto.randomUUID();
		const photosJson = JSON.stringify((input.photos ?? []).filter(Boolean).slice(0, isDeskStaff ? 24 : 12));
		const video = clean(input.videoUrl ?? "", 500);
		const seoTitle = isDeskStaff ? clean(input.seoTitle ?? "", 160) : "";
		const seoDescription = isDeskStaff ? clean(input.seoDescription ?? "", 300) : "";
		const isPremium = isDeskStaff ? Boolean(input.isPremium) : false;
		const tagsJson = JSON.stringify((input.tags || "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 12));
		const scheduledAt = input.scheduledAt ? input.scheduledAt : null;
		const insertArticle = async (cat, withTenant) => {
			if (withTenant) await sql`
          insert into articles (id, author_id, title, slug, dek, body, category, status, minutes, photos, video_url, has_video, word_count, seo_title, seo_description, is_premium, scheduled_at, tags, published_at, tenant_id)
          values (${id}, ${userId}, ${title}, ${slug}, ${dek}, ${body}, ${cat}, ${status}, ${mins},
            ${photosJson}, ${video}, ${Boolean(video)}, ${body.trim().split(/\s+/).filter(Boolean).length}, ${seoTitle}, ${seoDescription}, ${isPremium}, ${scheduledAt}, ${tagsJson},
            ${status === "approved" ? /* @__PURE__ */ new Date() : null}, ${tenantIdForWrite()})
        `;
			else await sql`
          insert into articles (id, author_id, title, slug, dek, body, category, status, minutes, photos, video_url, has_video, word_count, seo_title, seo_description, is_premium, scheduled_at, tags, published_at)
          values (${id}, ${userId}, ${title}, ${slug}, ${dek}, ${body}, ${cat}, ${status}, ${mins},
            ${photosJson}, ${video}, ${Boolean(video)}, ${body.trim().split(/\s+/).filter(Boolean).length}, ${seoTitle}, ${seoDescription}, ${isPremium}, ${scheduledAt}, ${tagsJson},
            ${status === "approved" ? /* @__PURE__ */ new Date() : null})
        `;
		};
		try {
			await insertArticle(category, true);
		} catch (insErr) {
			const msg = String(insErr?.message || insErr || "");
			if (/tenant_id|column .* does not exist/i.test(msg)) {
				_articlesHasTenantId = false;
				try {
					await insertArticle(category, false);
				} catch (e2) {
					const msg2 = String(e2?.message || e2 || "");
					if (/articles_category_check|category_check/i.test(msg2)) {
						category = "news";
						await insertArticle("news", false);
					} else throw e2;
				}
			} else if (/articles_category_check|category_check/i.test(msg)) {
				category = "news";
				try {
					await insertArticle("news", true);
				} catch (e3) {
					if (/tenant_id|column .* does not exist/i.test(String(e3?.message || e3 || ""))) {
						_articlesHasTenantId = false;
						await insertArticle("news", false);
					} else throw e3;
				}
			} else throw insErr;
		}
		if (input.submit) {
			const gates = input.__contentGates;
			const imgCount = gates?.imageCount ?? 0;
			const checkStatus = gates?.passed ? "passed" : "failed";
			await sql`
        update articles set quality_score = ${qualityScore}, originality_score = ${originalityScore},
          quality_report = ${qualityReport}, auto_approved = ${autoApproved},
          published_at = case when ${autoApproved} then now() else published_at end,
          status = ${status},
          content_check_status = ${checkStatus},
          content_check_score = ${JSON.stringify(gates || {})}::jsonb,
          content_check_at = now(),
          content_image_count = ${imgCount}
        where id = ${id}
      `;
			try {
				const sourcesJson = JSON.stringify((input.sources || []).filter((s) => s && (s.label || s.url))).slice(0, 4e3);
				const tagsArr = String(input.tags || "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 20);
				const editorType = String(input.editorType || "markdown").slice(0, 20);
				await sql`
          update articles set
            sources = ${sourcesJson}::jsonb,
            tags = ${JSON.stringify(tagsArr)}::jsonb,
            editor_type = ${editorType}
          where id = ${id}
        `;
			} catch {}
			try {
				const { runAiEditorialReview } = await import("./ai-partners.server-B6W6EP8c.js");
				const wcNew = body.trim().split(/\s+/).filter(Boolean).length;
				await runAiEditorialReview({
					articleId: id,
					title,
					body,
					category,
					authorName: profile.displayName || profile.handle || "",
					photos: (input.photos ?? []).filter(Boolean),
					sources: JSON.stringify(input.sources || []),
					wordCount: wcNew,
					minWords: 150,
					maxWords: 5e3
				});
			} catch (e) {
				console.error("[saveStory] ai editorial after insert", e);
			}
			try {
				const fmt = String(input.postFormat || "article").slice(0, 20);
				const { parseRecipe } = await import("./recipes-Dvzm0NIU.js").then((n) => n.a);
				const recipe = parseRecipe(input.recipe);
				await sql`
        update articles set post_format = ${fmt}, recipe_json = ${JSON.stringify(fmt === "recipe" ? recipe : {})}::jsonb
        where id = ${id}
      `;
			} catch (e) {
				console.error("[saveStory] recipe", e);
			}
			if (autoApproved) {
				try {
					const { runSeoQualityGate, persistSeoGate, notifyIndexNowUrls } = await import("./growth-revenue-seo.server-DJivPHr5.js");
					const gate = runSeoQualityGate({
						entityType: "article",
						title,
						summary: dek,
						body,
						imageUrl: (input.photos || [])[0] || ""
					});
					await persistSeoGate("article", id, gate).catch(() => void 0);
					if (!gate.passed) {
						await sql`
            update articles
            set status = 'pending', auto_approved = false, updated_at = now(),
                editor_note = ${"SEO quality gate requires fixes before publish: " + (gate.blockers || []).join("; ")}
            where id = ${id}
          `;
						return "Sent to the editor — SEO quality gate blocked auto-publish: " + (gate.blockers || []).join("; ");
					}
					const slug = (await sql`select slug from articles where id = ${id}`)[0]?.slug;
					if (slug) await notifyIndexNowUrls([`${(process.env.BETTER_AUTH_URL || process.env.SITE_URL || "https://www.ledgerlinepress.com").replace(/\/$/, "")}/story/${slug}`]);
				} catch (e) {
					console.error("[saveStory] SEO/IndexNow auto-approve", e);
				}
				return "Auto-approved — high quality original story.";
			}
		}
		return input.submit ? isDeskStaff ? "Published." : "Sent to the editor." : "Draft saved.";
	}
	const deskEditor = profile.role === "admin" || profile.role === "super_admin" || profile.role === "editor";
	const owned = await sql`
    select status, author_id, slug from articles where id = ${existingId}
  `;
	if (!owned[0]) throw new DeskError("Story not found.");
	if (owned[0].author_id !== userId && !deskEditor) throw new DeskError("That story is not yours.");
	if (!deskEditor && (owned[0].status === "approved" || owned[0].status === "pending")) throw new DeskError("This story is locked until an editor returns it for revision.");
	let next;
	if (deskEditor) {
		if (input.submit) next = "approved";
		else if (owned[0].status === "approved") next = "approved";
		else if (owned[0].status === "pending" || owned[0].status === "revision") next = owned[0].status;
		else next = "draft";
	} else next = input.submit ? "pending" : "draft";
	const photosJson = JSON.stringify((input.photos ?? []).filter(Boolean).slice(0, isDeskStaff ? 24 : 12));
	const video = clean(input.videoUrl ?? "", 500);
	{
		const { sanitizeArticleCategory } = await import("./article-categories-allowed-B991uxcc.js");
		category = sanitizeArticleCategory(category);
	}
	try {
		await sql`
    update articles
    set title = ${title}, dek = ${dek}, body = ${body}, category = ${category},
      status = ${next}, minutes = ${mins}, updated_at = now(),
      photos = ${photosJson}, video_url = ${video}, has_video = ${Boolean(video)},
      word_count = ${body.trim().split(/\s+/).filter(Boolean).length},
      published_at = case
        when ${next} = 'approved' and published_at is null then now()
        when ${next} = 'approved' then published_at
        else published_at
      end
    where id = ${existingId}
  `;
	} catch (upErr) {
		const msg = String(upErr?.message || upErr || "");
		if (/articles_category_check|category_check/i.test(msg)) {
			category = "news";
			await sql`
        update articles
        set title = ${title}, dek = ${dek}, body = ${body}, category = ${category},
          status = ${next}, minutes = ${mins}, updated_at = now(),
          photos = ${photosJson}, video_url = ${video}, has_video = ${Boolean(video)},
          word_count = ${body.trim().split(/\s+/).filter(Boolean).length}
        where id = ${existingId}
      `;
		} else throw upErr;
	}
	try {
		const fmt = String(input.postFormat || "article").slice(0, 20);
		const { parseRecipe } = await import("./recipes-Dvzm0NIU.js").then((n) => n.a);
		const recipe = parseRecipe(input.recipe);
		await sql`
      update articles set post_format = ${fmt}, recipe_json = ${JSON.stringify(fmt === "recipe" ? recipe : {})}::jsonb
      where id = ${existingId}
    `;
	} catch (e) {
		console.error("[saveStory] recipe update", e);
	}
	await sql`
    insert into article_versions (id, article_id, user_id, title, dek, body)
    values (${crypto.randomUUID()}, ${existingId}, ${userId}, ${title}, ${dek}, ${body})
  `;
	return input.submit ? isDeskStaff ? "Published." : "Sent to the editor." : "Draft saved.";
}
async function applyAuthor(userId, pitchRaw) {
	const sql = await getSql();
	const profile = await requireProfile(sql, userId);
	if (profile.role !== "subscriber") throw new DeskError("You already have a writing role.");
	if (profile.applicationStatus === "pending") throw new DeskError("Your application is already with the desk.");
	const pitch = clean(pitchRaw, 800);
	if (pitch.length < 40) throw new DeskError("Tell the desk what you report on, in at least a few sentences.");
	await sql`
    update profiles set application_note = ${pitch}, application_status = 'pending' where user_id = ${userId}
  `;
	return "Application sent.";
}
async function savePayment(userId, input) {
	const sql = await getSql();
	await requireProfile(sql, userId);
	const method = input.method;
	if (method !== "bank" && method !== "mpesa" && method !== "paypal" && method !== "usdt" && method !== "other") {
		const { methodsForCountry, getProfileCountry } = await import("./payment-gateways-DhkN_F7m.js").then((n) => n.r);
		if (!(await methodsForCountry(await getProfileCountry(userId) || "KE")).some((m) => m.code === method)) throw new DeskError("Choose a supported payment method.");
	}
	const accountName = clean(input.accountName, 80);
	if (accountName.length < 2) throw new DeskError("Enter the name on the account.");
	const details = {
		method,
		accountName,
		bankName: clean(input.bankName, 80),
		accountNumber: clean(input.accountNumber, 40),
		branch: clean(input.branch, 80),
		phone: clean(input.phone, 20),
		paypalEmail: clean(input.paypalEmail, 120).toLowerCase()
	};
	if (method === "bank") {
		if (details.bankName.length < 2 || !/^[A-Za-z0-9\-\s]{5,40}$/.test(details.accountNumber)) throw new DeskError("Add the bank name and account number.");
	}
	if (method === "mpesa" && !/^[0-9+\s-]{9,18}$/.test(details.phone)) throw new DeskError("Enter an M-Pesa number, for example 2547XXXXXXXX.");
	if (method === "paypal" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(details.paypalEmail)) throw new DeskError("Enter the PayPal email.");
	if (/^(airtel|airtel_money|mtn_momo)$/.test(method) && !/^[0-9+\s-]{9,18}$/.test(details.phone)) throw new DeskError("Enter the mobile money phone number.");
	if (!details.phone && !details.accountNumber && !details.paypalEmail) throw new DeskError("Add the phone, account number or email to pay you on.");
	await sql`
    update profiles set payment_method = ${method}, payment_details = ${JSON.stringify(details)}
    where user_id = ${userId}
  `;
	return "Payment details saved.";
}
async function reviewStory(userId, input) {
	const sql = await getSql();
	const actor = await requireRole(sql, userId, ["editor", "admin"]);
	const decision = input.decision;
	if (decision !== "approved" && decision !== "rejected" && decision !== "revision") throw new DeskError("Choose approve, revision, or decline.");
	const note = clean(input.note, 800);
	if (decision !== "approved" && note.length < 8) throw new DeskError("Tell the writer what to change.");
	const article = (await sql`
    select author_id, status, title from articles where id = ${input.id}
  `)[0];
	if (!article) throw new DeskError("Story not found.");
	if (article.author_id === userId && actor.role !== "admin") throw new DeskError("Ask another editor to decide on your own story.");
	if (decision === "approved") try {
		const row = (await sql`
        select title, slug, coalesce(dek,'') as dek, coalesce(body,'') as body,
               coalesce(cover_url,'') as cover_url
        from articles where id = ${input.id}
      `)[0];
		if (row) {
			const { runSeoQualityGate, persistSeoGate } = await import("./growth-revenue-seo.server-DJivPHr5.js");
			const gate = runSeoQualityGate({
				entityType: "article",
				title: row.title,
				summary: row.dek,
				body: row.body,
				imageUrl: row.cover_url
			});
			await persistSeoGate("article", input.id, gate).catch(() => void 0);
			if (!gate.passed && actor.role !== "admin" && actor.role !== "super_admin") throw new DeskError("SEO quality gate blocked publish. Fix: " + (gate.blockers || []).join("; ") + (gate.warnings?.length ? " Warnings: " + gate.warnings.join("; ") : ""));
		}
	} catch (e) {
		if (e instanceof DeskError) throw e;
		console.error("[reviewStory] SEO pre-gate", e);
	}
	await sql`
    update articles
    set status = ${decision}, editor_id = ${userId}, editor_note = ${note}, monetized = ${decision === "approved" && input.monetized},
      published_at = case when ${decision} = 'approved' then coalesce(published_at, now()) else published_at end,
      updated_at = now()
    where id = ${input.id}
  `;
	if (decision === "approved") {
		const settings = await readSettings(sql);
		const prior = await sql`
      select id from earnings where user_id = ${article.author_id} and kind = 'post' limit 1
    `;
		await award(sql, article.author_id, input.id, "post", settings.post, `post:${input.id}`, "Approved story");
		if (!prior.length) {
			const referrer = (await sql`
        select referred_by from profiles where user_id = ${article.author_id}
      `)[0]?.referred_by;
			if (referrer) await award(sql, referrer, input.id, "referral", settings.referral, `referral:${article.author_id}`, "First approved story from a referral");
		}
	}
	await audit(sql, userId, `story-${decision}`, input.id, article.title);
	if (decision === "approved") try {
		const row = (await sql`select slug from articles where id = ${input.id}`)[0];
		if (row?.slug) {
			const { notifyIndexNowUrls } = await import("./growth-revenue-seo.server-DJivPHr5.js");
			await notifyIndexNowUrls([`${(process.env.BETTER_AUTH_URL || process.env.SITE_URL || "https://www.ledgerlinepress.com").replace(/\/$/, "")}/story/${row.slug}`]);
		}
	} catch (e) {
		console.error("[reviewStory] IndexNow", e);
	}
	if (decision === "approved" || decision === "rejected") try {
		const { invalidatePublicPages } = await import("./page-cache-xenDTy7m.js");
		invalidatePublicPages();
	} catch (e) {
		console.error("[reviewStory] cache invalidate", e);
	}
	try {
		if (decision === "approved" || decision === "rejected") {
			const { notifyArticleDecision } = await import("./notifications-DOLot1I8.js").then((n) => n.r);
			await notifyArticleDecision({
				authorId: article.author_id,
				articleId: input.id,
				title: article.title,
				decision,
				note
			});
		}
	} catch (e) {
		console.error("[reviewStory] notify", e);
	}
	return decision === "approved" ? "Story approved." : "Decision saved.";
}
async function featureStory(userId, id) {
	const sql = await getSql();
	await requireRole(sql, userId, ["editor", "admin"]);
	const rows = await sql`select status from articles where id = ${id}`;
	if (!rows[0] || rows[0].status !== "approved") throw new DeskError("Only an approved story can lead.");
	await sql`update articles set featured = false where featured = true`;
	await sql`update articles set featured = true where id = ${id}`;
	await audit(sql, userId, "feature", id, "Homepage lead");
	try {
		const { invalidatePublicPages } = await import("./page-cache-xenDTy7m.js");
		invalidatePublicPages();
	} catch (e) {
		console.error("[featureStory] cache invalidate", e);
	}
	return "It now leads the homepage.";
}
async function hideComment(userId, id, hide) {
	const sql = await getSql();
	await requireRole(sql, userId, ["editor", "admin"]);
	await sql`update comments set status = ${hide ? "hidden" : "visible"} where id = ${id}`;
	if (hide) await sql`delete from earnings where ref_key = ${`comment:${id}`}`;
	return hide ? "Comment hidden." : "Comment restored.";
}
async function createInvite(userId, role) {
	const sql = await getSql();
	const rows = await sql`select role from profiles where user_id = ${userId} limit 1`;
	const actorRole = String(rows[0]?.role || "").toLowerCase();
	const want = clean(role, 32).toLowerCase() || "author";
	if ([
		"author",
		"columnist",
		"specialist",
		"recipe_chef",
		"career_adviser",
		"football_analyst",
		"community_reporter",
		"hope_contributor"
	].includes(actorRole)) {
		if (want !== "author") throw new DeskError("Authors can only invite other people as authors.");
		const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
		await sql`
      insert into invites (code, role, created_by) values (${code}, ${"author"}, ${userId})
    `;
		await audit(sql, userId, "invite", code, "author");
		return code;
	}
	const actor = await requireRole(sql, userId, [
		"editor",
		"admin",
		"super_admin"
	]);
	if (![
		"author",
		"editor",
		"career_adviser",
		"football_analyst",
		"columnist",
		"specialist",
		"recipe_chef",
		"community_reporter",
		"support",
		"accountant",
		"marketer",
		"technical",
		"employer"
	].includes(want)) throw new DeskError("Unknown invite role.");
	if ([
		"editor",
		"support",
		"accountant",
		"marketer",
		"technical"
	].includes(want) && actor.role !== "admin" && actor.role !== "super_admin") throw new DeskError("Only an admin can invite staff roles.");
	const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
	await sql`
    insert into invites (code, role, created_by) values (${code}, ${want}, ${userId})
  `;
	await audit(sql, userId, "invite", code, want);
	return code;
}
async function promoteByEmail(userId, emailRaw) {
	const sql = await getSql();
	await requireRole(sql, userId, [
		"editor",
		"admin",
		"super_admin"
	]);
	const email = clean(emailRaw, 120).toLowerCase();
	const users = await sql`select id from "user" where lower(email) = ${email}`;
	if (!users[0]) throw new DeskError("No account with that email yet. Send an invite code instead.");
	const profiles = await sql`
    select role, status from profiles where user_id = ${users[0].id}
  `;
	if (!profiles[0]) throw new DeskError("They have signed up but not opened the desk yet.");
	if (profiles[0].status === "blocked") throw new DeskError("That account is blocked.");
	if (profiles[0].role !== "subscriber") throw new DeskError("They are already more than a reader.");
	await sql`
    update profiles set role = 'author', application_status = 'approved' where user_id = ${users[0].id}
  `;
	await audit(sql, userId, "promote", users[0].id, email);
	return "They can file stories now.";
}
async function decideApplication(userId, targetId, approve) {
	const sql = await getSql();
	await requireRole(sql, userId, [
		"editor",
		"admin",
		"super_admin"
	]);
	const target = (await sql`
    select role, application_status, coalesce(job_role, '') as job_role
    from profiles where user_id = ${targetId} limit 1
  `)[0];
	if (!target) throw new DeskError("Member not found.");
	if (approve) {
		const nextRole = target.role === "employer" || target.role === "author" || target.role === "community_reporter" || target.role === "hope_contributor" || target.role === "heartbridge" || target.job_role === "employer" ? target.role === "subscriber" && target.job_role === "employer" ? "employer" : target.role === "subscriber" ? "author" : target.role : "author";
		await sql`
      update profiles set
        role = ${nextRole},
        application_status = 'approved',
        job_role = case when ${nextRole} = 'employer' or job_role = 'employer' then 'employer' else job_role end,
        account_type = case when ${nextRole} = 'employer' or account_type = 'employer' then 'employer' else account_type end
      where user_id = ${targetId}
    `;
		await audit(sql, userId, "application-approve", targetId, nextRole);
		return nextRole === "employer" ? "Employer approved." : "Application approved.";
	}
	await sql`
    update profiles set application_status = 'declined'
    where user_id = ${targetId}
  `;
	await audit(sql, userId, "application-decline", targetId, target.role);
	return "Application declined.";
}
async function setMember(userId, input) {
	try {
		await ensureProfilesRoleConstraint();
	} catch {}
	const sql = await getSql();
	const actor = await requireRole(sql, userId, [
		"editor",
		"admin",
		"super_admin"
	]);
	const target = (await sql`
    select role, status from profiles where user_id = ${input.targetId}
  `)[0];
	if (!target || input.targetId === "newsroom-desk") throw new DeskError("Member not found.");
	if (input.targetId === userId) throw new DeskError("You cannot change your own role or block yourself.");
	const role = input.role;
	const status = input.status;
	if (![
		"subscriber",
		"author",
		"employer",
		"editor",
		"admin",
		"super_admin",
		"accountant",
		"support",
		"technical",
		"marketer",
		"career_adviser",
		"football_analyst",
		"columnist",
		"specialist",
		"recipe_chef",
		"community_reporter",
		"hope_contributor",
		"heartbridge"
	].includes(role)) throw new DeskError("Unknown role.");
	if (status !== "active" && status !== "blocked") throw new DeskError("Unknown status.");
	if (actor.role === "editor") {
		if (target.role === "admin" || target.role === "editor" || target.role === "super_admin") throw new DeskError("Editors cannot change editors or admins.");
		if (role === "editor" || role === "admin" || role === "super_admin") throw new DeskError("Only an admin can appoint editors or admins.");
	}
	if ((target.role === "admin" || target.role === "super_admin") && (role !== target.role || status !== "active")) {
		if (num((await sql`
      select count(*)::int as n from profiles where role in ('admin', 'super_admin') and status = 'active'
    `)[0]?.n) <= 1) throw new DeskError("The newsroom needs at least one active admin.");
	}
	const isEmployer = role === "employer";
	const runUpdate = async () => {
		await sql`
      update profiles set
        role = ${role},
        status = ${status},
        application_status = case
          when ${role} = 'subscriber' then application_status
          when ${role} = 'employer' and application_status in ('none', '', 'pending') then 'approved'
          else 'approved'
        end,
        job_role = case when ${isEmployer} then 'employer' else coalesce(nullif(job_role, ''), '') end,
        account_type = case when ${isEmployer} then 'employer' else coalesce(nullif(account_type, ''), '') end
      where user_id = ${input.targetId}
    `;
	};
	try {
		await runUpdate();
	} catch (e) {
		const msg = String(e?.message || e || "");
		if (/profiles_role_check|check constraint/i.test(msg)) {
			_roleConstraintReady = false;
			await ensureProfilesRoleConstraint();
			await runUpdate();
		} else throw e;
	}
	await audit(sql, userId, "member", input.targetId, `${role}/${status}`);
	return "Member updated.";
}
function centsField(value, label) {
	const n = Number(value);
	if (!Number.isInteger(n) || n < 0 || n > 5e6) throw new DeskError(`${label} must be a whole number of cents from 0 to 5000000.`);
	return n;
}
async function saveRates(userId, input) {
	const sql = await getSql();
	await requireRole(sql, userId, ["admin"]);
	const currency = clean(input.currency, 3).toUpperCase();
	if (!/^[A-Z]{3}$/.test(currency)) throw new DeskError("Currency is a code such as KES or USD.");
	const payoutDay = Number(input.payoutDay);
	if (!Number.isInteger(payoutDay) || payoutDay < 1 || payoutDay > 28) throw new DeskError("Payout day must be from 1 to 28.");
	try {
		const { ensureAuthorDailyLimitColumn } = await import("./author-daily-limit.server-Bc0qXMEJ.js");
		await ensureAuthorDailyLimitColumn();
	} catch {}
	const dailyLimit = Math.max(0, Math.floor(Number(input.authorDailyArticleLimit ?? 0) || 0));
	const showRatesTable = input.showAuthorRatesTable !== false;
	try {
		await sql`alter table site_settings add column if not exists show_author_rates_table boolean not null default true`;
	} catch {}
	await sql`
    update site_settings set
      currency = ${currency},
      rate_post_cents = ${centsField(input.post, "Approved story")},
      rate_view_cents = ${centsField(input.view, "Read")},
      rate_like_cents = ${centsField(input.like, "Like")},
      rate_share_cents = ${centsField(input.share, "Share")},
      rate_comment_cents = ${centsField(input.comment, "Comment")},
      rate_referral_cents = ${centsField(input.referral, "Referral")},
      payout_day = ${payoutDay},
      auto_payout = ${Boolean(input.autoPayout)},
      min_payout_cents = ${centsField(input.minPayout, "Minimum payout")},
      author_daily_article_limit = ${dailyLimit},
      show_author_rates_table = ${showRatesTable},
      updated_at = now()
    where id = 1
  `;
	await audit(sql, userId, "rates", "settings", currency);
	return "Rates saved. New credits use these numbers. Old ledger lines stay.";
}
async function savePages(userId, input) {
	const sql = await getSql();
	await requireRole(sql, userId, ["admin"]);
	const siteName = clean(input.siteName, 40);
	if (siteName.length < 2) throw new DeskError("The newsroom needs a name.");
	const logoUrl = clean(input.logoUrl ?? "/logo.svg", 2e3) || "/logo.svg";
	const showLogo = input.showLogo !== false;
	const showSiteName = input.showSiteName !== false;
	input.showTagline;
	const showContactPhone = input.showContactPhone !== false;
	const brandDomain = clean(input.brandDomain ?? "", 120);
	const brandFromEmail = clean(input.brandFromEmail ?? "", 120);
	await sql`
    update site_settings set
      site_name = ${siteName},
      tagline = ${clean(input.tagline, 140)},
      contact_email = ${clean(input.contactEmail, 120)},
      contact_phone = ${clean(input.contactPhone, 40)},
      show_contact_phone = ${showContactPhone},
      brand_domain = ${brandDomain},
      brand_from_email = ${brandFromEmail},
      contact_address = ${clean(input.contactAddress, 200)},
      about_text = ${clean(input.about, 2e4)},
      guide_text = ${clean(input.guide, 2e4)},
      corrections_text = ${clean(input.corrections, 8e3)},
      terms_text = ${clean(input.terms, 2e4)},
      privacy_text = ${clean(input.privacy, 2e4)},
      logo_url = ${logoUrl},
      show_logo = ${showLogo},
      show_site_name = ${showSiteName},
      show_tagline = ${input.showTagline !== false},
      updated_at = now()
    where id = 1
  `;
	await audit(sql, userId, "pages", "settings", siteName);
	return "Pages saved.";
}
async function saveAds(userId, input) {
	const sql = await getSql();
	await requireRole(sql, userId, ["admin"]);
	const client = clean(input.client, 32);
	const home = clean(input.home, 20);
	const story = clean(input.story, 20);
	const rail = clean(input.rail, 20);
	if (client && !/^ca-pub-\d{8,20}$/.test(client)) throw new DeskError("Publisher ID must look like ca-pub-0000000000000000.");
	for (const slot of [
		home,
		story,
		rail
	]) if (slot && !/^\d{6,14}$/.test(slot)) throw new DeskError("Ad slot IDs are numbers only.");
	if (input.enabled && !client) throw new DeskError("Add a publisher ID before turning ads on.");
	await sql`
    update site_settings set
      ads_enabled = ${Boolean(input.enabled)},
      adsense_client = ${client},
      ad_slot_home = ${home},
      ad_slot_story = ${story},
      ad_slot_rail = ${rail},
      updated_at = now()
    where id = 1
  `;
	await audit(sql, userId, "ads", client || "off", input.enabled ? "on" : "off");
	return "Advertising settings saved.";
}
async function setSubscriber(userId, id, status) {
	const sql = await getSql();
	await requireRole(sql, userId, ["admin"]);
	if (status !== "active" && status !== "unsubscribed") throw new DeskError("Unknown status.");
	await sql`update subscribers set status = ${status} where id = ${id}`;
	return "Subscriber updated.";
}
async function runPayroll(userId, force) {
	await requireRole(await getSql(), userId, ["admin"]);
	return maybeSettle(userId, force);
}
/** Save writer's country (registration or profile). */
async function saveCountry(userId, countryCode, countryName) {
	await (await getSql())`
    update profiles set country_code = ${clean(countryCode, 4).toUpperCase()}, country_name = ${clean(countryName, 80)}
    where user_id = ${userId}
  `;
}
/** Admin: members by country. */
async function countryStats() {
	return (await (await getSql())`
    select
      coalesce(nullif(country_code, ''), 'XX') as code,
      coalesce(nullif(country_name, ''), 'Unknown') as name,
      count(*)::int as total,
      count(*) filter (where role in ('author', 'editor', 'admin'))::int as authors,
      count(*) filter (where status = 'active')::int as active
    from profiles
    where user_id <> ${DESK_ID}
    group by 1, 2
    order by total desc
  `).map((r) => ({
		code: String(r.code),
		name: String(r.name),
		total: Number(r.total) || 0,
		authors: Number(r.authors) || 0,
		active: Number(r.active) || 0
	}));
}
/** Approval reward for an author's franchise story (paid once per story). */
async function payFranchisePost(articleId) {
	const { getSql } = await import("./db-dGiGG_k4.js").then((n) => n.t);
	const sql = await getSql();
	const found = await sql`select author_id from articles where id = ${articleId} and status = 'approved'`;
	if (!found[0]) return;
	const settings = await readSettings(sql);
	if (settings.earnEnabled === false) return;
	await award(sql, found[0].author_id, articleId, "post", settings.post, `post:${articleId}`, "Approved franchise story");
}
//#endregion
export { saveAds as A, maybeSettle as C, replyComment as D, recordShare as E, saveStory as F, setMember as I, setSubscriber as L, savePages as M, savePayment as N, reviewStory as O, saveRates as P, store_server_exports as R, loadDesk as S, promoteByEmail as T, fetchSitemap as _, anonView as a, hideComment as b, createInvite as c, ensureProfile as d, featureStory as f, fetchSection as g, fetchSearch as h, addSubscriber as i, saveBio as j, runPayroll as k, decideApplication as l, fetchPage as m, addComment as n, applyAuthor as o, fetchHome as p, addMessage as r, authedView as s, DeskError as t, ensureFoundingAdminProfile as u, fetchStory as v, myLike as w, loadAuthorDashboardFast as x, fetchWriter as y, toggleLike as z };

//# sourceMappingURL=store.server-COp-TwTH.js.map