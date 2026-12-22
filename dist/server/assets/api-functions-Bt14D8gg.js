import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { a as toggleFollow, i as toggleBookmark, n as listBookmarks, r as listNotifications, t as createNotification } from "./reader-HcKvkEKb.js";
import { i as fallbackPage, n as emptySection, r as emptyStory, t as emptyHome } from "./safe-chrome-rMaH-chR.js";
import { DeskError, addComment, addMessage, addSubscriber, anonView, applyAuthor, authedView, createInvite, decideApplication, ensureFoundingAdminProfile, ensureProfile, featureStory, fetchHome, fetchPage, fetchSearch, fetchSection, fetchSitemap, fetchStory, fetchWriter, hideComment, loadAuthorDashboardFast, loadDesk, maybeSettle, myLike, promoteByEmail, recordShare, replyComment, reviewStory, runPayroll, saveAds, saveBio, savePages, savePayment, saveRates, saveStory, setMember, setSubscriber, toggleLike } from "./store.server-Dkd3lNZw.js";
import { n as resolveClaim, r as searchClaimByCode, t as listClaims } from "./claims-BhzAnov4.js";
import { activatePremiumSubscription, getPremiumSettings, markArticlePremium, savePremiumSettings } from "./premium-Ceqvmozl.js";
import { a as readExtraSettings, i as listCountryCpm, o as saveCountryCpm, r as cpmForCountry, s as saveExtraSettings } from "./settings-extra-B617sOen.js";
import { SOCIAL_ICON_OPTIONS, deleteSocialLink, listSocialLinks, saveSocialLink } from "./social-BVU6WRMC.js";
import { i as saveAffiliateLink, n as listAffiliateLinks, t as deleteAffiliateLink } from "./affiliates-DMMIkkzC.js";
import { applyToJob, getJobBySlug, listAllJobsAdmin, listApplicationsForCompany, listInterviews, listJobCategories, listJobCities, listMyApplications, listMyJobs, saveJob, saveJobCategory, saveJobCity, scheduleInterview, searchJobs, searchResumes, setApplicationStatus, updateCompanyProfile, updateSeekerProfile } from "./jobs-BJcRC7sp.js";
//#region src/lib/news/competitions.ts
/**
* Writing competitions — admin creates topics, authors enter, top performers rewarded.
*/
function text$5(v) {
	return v == null ? "" : String(v);
}
function num$3(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
async function listCompetitions(forAuthors = false) {
	const sql = await getSql();
	return (forAuthors ? await sql`select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count from competitions c where c.visible_to_authors = true and c.status in ('open','closed','judged') order by c.created_at desc` : await sql`select c.*, (select count(*)::int from competition_entries e where e.competition_id = c.id) as entry_count from competitions c order by c.created_at desc`).map((r) => ({
		id: text$5(r.id),
		title: text$5(r.title),
		description: text$5(r.description),
		topic: text$5(r.topic),
		rewardCents: num$3(r.reward_cents),
		currency: text$5(r.currency) || "KES",
		maxWinners: num$3(r.max_winners) || 3,
		status: text$5(r.status),
		startsAt: r.starts_at ? String(r.starts_at) : null,
		endsAt: r.ends_at ? String(r.ends_at) : null,
		visibleToAuthors: Boolean(r.visible_to_authors),
		entryCount: num$3(r.entry_count)
	}));
}
async function createCompetition(actorId, input) {
	const sql = await getSql();
	const id = crypto.randomUUID();
	await sql`
    insert into competitions (id, title, description, topic, reward_cents, max_winners, status, starts_at, ends_at, visible_to_authors, created_by)
    values (${id}, ${input.title.slice(0, 120)}, ${input.description.slice(0, 2e3)}, ${input.topic.slice(0, 200)},
      ${Math.max(0, input.rewardCents)}, ${Math.max(1, input.maxWinners)}, 'open',
      ${input.startsAt || null}, ${input.endsAt || null}, ${Boolean(input.visibleToAuthors)}, ${actorId})
  `;
	return id;
}
async function setCompetitionVisibility(id, visible) {
	await (await getSql())`update competitions set visible_to_authors = ${visible} where id = ${id}`;
}
async function enterCompetition(userId, competitionId, articleId) {
	const sql = await getSql();
	const comp = await sql`select status, ends_at from competitions where id = ${competitionId}`;
	if (!comp[0] || text$5(comp[0].status) !== "open") throw new Error("Competition is not open.");
	const art = await sql`select author_id, status from articles where id = ${articleId}`;
	if (!art[0] || text$5(art[0].author_id) !== userId) throw new Error("Not your article.");
	if (text$5(art[0].status) !== "approved") throw new Error("Article must be approved first.");
	await sql`
    insert into competition_entries (id, competition_id, article_id, user_id)
    values (${crypto.randomUUID()}, ${competitionId}, ${articleId}, ${userId})
    on conflict (competition_id, article_id) do nothing
  `;
	return "Entered competition.";
}
//#endregion
//#region src/lib/news/analytics.ts
/** Daily visitor tracking + admin reports */
function text$4(v) {
	return v == null ? "" : String(v);
}
function num$2(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
async function recordVisit(input) {
	try {
		await (await getSql())`
      insert into site_visits (id, visitor_key, path, country, region, city, user_agent)
      values (${crypto.randomUUID()}, ${input.visitorKey.slice(0, 64)}, ${input.path.slice(0, 200)},
        ${(input.country || "").slice(0, 60)}, ${(input.region || "").slice(0, 60)}, ${(input.city || "").slice(0, 60)},
        ${(input.userAgent || "").slice(0, 200)})
    `;
	} catch {}
}
async function dailyReport(days = 14) {
	const sql = await getSql();
	const rows = await sql`
    select created_at::date as day,
      count(*)::int as visits,
      count(distinct visitor_key)::int as uniques
    from site_visits
    where created_at > now() - (${days} || ' days')::interval
    group by 1 order by 1 desc
  `;
	const out = [];
	for (const r of rows) {
		const day = String(r.day);
		const countries = await sql`
      select country, count(*)::int as c from site_visits
      where created_at::date = ${day}::date and country <> ''
      group by country order by c desc limit 5
    `;
		out.push({
			day,
			visits: num$2(r.visits),
			uniqueVisitors: num$2(r.uniques),
			topCountries: countries.map((c) => ({
				country: text$4(c.country),
				count: num$2(c.c)
			}))
		});
	}
	return out;
}
async function indexedArticles() {
	return (await (await getSql())`
    select a.id, a.title, a.slug, a.status, a.views,
      to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
      p.display_name as author_name
    from articles a join profiles p on p.user_id = a.author_id
    where a.status in ('approved','pending')
    order by a.published_at desc nulls last limit 100
  `).map((r) => ({
		id: text$4(r.id),
		title: text$4(r.title),
		slug: text$4(r.slug),
		status: text$4(r.status),
		publishedOn: text$4(r.published_on),
		views: num$2(r.views),
		authorName: text$4(r.author_name)
	}));
}
/** Admin moderation: counts + filtered post list + traffic snapshot. */
async function adminSiteSnapshot() {
	const sql = await getSql();
	const [users, posts, traffic, countries] = await Promise.all([
		sql`
      select count(*)::int as total,
        count(*) filter (where status = 'active')::int as active,
        count(*) filter (where role in ('author','editor','admin','super_admin','columnist','specialist','community_reporter','recipe_chef'))::int as authors
      from profiles where user_id <> 'newsroom-desk'
    `.catch(() => [{
			total: 0,
			active: 0,
			authors: 0
		}]),
		sql`
      select
        count(*) filter (where status = 'approved')::int as published,
        count(*) filter (where status = 'pending')::int as pending,
        count(*) filter (where status = 'revision')::int as revision,
        count(*) filter (where status = 'draft')::int as draft
      from articles
    `.catch(() => [{
			published: 0,
			pending: 0,
			revision: 0,
			draft: 0
		}]),
		sql`
      select count(*)::int as visits, count(distinct visitor_key)::int as uniques
      from site_visits where created_at > now() - interval '7 days'
    `.catch(() => [{
			visits: 0,
			uniques: 0
		}]),
		sql`
      select coalesce(nullif(country,''), 'Unknown') as country, count(*)::int as c
      from site_visits
      where created_at > now() - interval '7 days'
      group by 1 order by c desc limit 12
    `.catch(() => [])
	]);
	const u = users[0] || {
		total: 0,
		active: 0,
		authors: 0
	};
	const p = posts[0] || {
		published: 0,
		pending: 0,
		revision: 0,
		draft: 0
	};
	const t = traffic[0] || {
		visits: 0,
		uniques: 0
	};
	return {
		usersTotal: num$2(u.total),
		usersActive: num$2(u.active),
		authorsTotal: num$2(u.authors),
		postsPublished: num$2(p.published),
		postsPending: num$2(p.pending),
		postsRevision: num$2(p.revision),
		postsDraft: num$2(p.draft),
		visits7d: num$2(t.visits),
		uniques7d: num$2(t.uniques),
		topCountries: countries.map((c) => ({
			country: text$4(c.country),
			count: num$2(c.c)
		}))
	};
}
async function adminListPosts(input) {
	const sql = await getSql();
	const status = (input.status || "all").toLowerCase();
	const q = (input.q || "").trim().slice(0, 80);
	const limit = Math.min(Math.max(input.limit || 80, 1), 200);
	const statusValue = status === "published" || status === "approved" ? "approved" : status === "pending" ? "pending" : status === "revision" || status === "review" ? "revision" : status === "draft" ? "draft" : null;
	const params = [];
	let where = "a.status in ('approved','pending','revision','draft')";
	if (statusValue) {
		params.push(statusValue);
		where = `a.status = $${params.length}`;
	}
	if (q) {
		params.push("%" + q + "%");
		const searchParam = `$${params.length}`;
		where += ` and (
      a.title ilike ${searchParam}
      or p.display_name ilike ${searchParam}
      or p.handle ilike ${searchParam}
      or coalesce(u.email,'') ilike ${searchParam}
    )`;
	}
	params.push(limit);
	const limitParam = `$${params.length}`;
	return (await sql.query(`
    select a.id, a.title, a.slug, a.status, a.category, a.views, a.dek, a.body,
      coalesce(a.photos::text, '[]') as photos,
      coalesce(a.video_url, '') as video_url,
      coalesce(a.seo_title, '') as seo_title,
      coalesce(a.seo_description, '') as seo_description,
      coalesce(a.is_premium, false) as is_premium,
      to_char(coalesce(a.published_at, a.updated_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
      a.author_id, p.display_name, p.handle, coalesce(u.email,'') as email
    from articles a
    join profiles p on p.user_id = a.author_id
    left join "user" u on u.id = a.author_id
    where ${where}
    order by a.updated_at desc
    limit ${limitParam}
  `, params)).map((r) => {
		let photos = [];
		try {
			const raw = r.photos;
			photos = typeof raw === "string" ? JSON.parse(raw) : Array.isArray(raw) ? raw : [];
		} catch {
			photos = [];
		}
		return {
			id: text$4(r.id),
			title: text$4(r.title),
			slug: text$4(r.slug),
			status: text$4(r.status),
			category: text$4(r.category),
			views: num$2(r.views),
			publishedOn: text$4(r.published_on),
			authorId: text$4(r.author_id),
			authorName: text$4(r.display_name) || "Author",
			authorHandle: text$4(r.handle),
			authorEmail: text$4(r.email),
			dek: text$4(r.dek),
			body: text$4(r.body),
			photos,
			videoUrl: text$4(r.video_url),
			seoTitle: text$4(r.seo_title),
			seoDescription: text$4(r.seo_description),
			isPremium: Boolean(r.is_premium)
		};
	});
}
//#endregion
//#region src/lib/news/security.ts
/** Security event logging + optional email alert hooks */
async function recentSecurityEvents(limit = 50) {
	return (await (await getSql())`
    select id, event_type, ip, path, detail, email_sent, created_at
    from security_events order by created_at desc limit ${limit}
  `).map((r) => ({
		id: String(r.id),
		eventType: String(r.event_type),
		ip: String(r.ip),
		path: String(r.path),
		detail: String(r.detail),
		emailSent: Boolean(r.email_sent),
		createdAt: String(r.created_at)
	}));
}
//#endregion
//#region src/lib/news/system.ts
/**
* System health, maintenance mode, and safe troubleshooting for Ledgerline admin.
*/
function text$3(v) {
	return v == null ? "" : String(v);
}
function flag$2(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function getSystemHealth() {
	const checks = [];
	let maintenanceMode = false;
	let maintenanceMessage = "";
	let systemVersion = "1.0.0";
	const nodeVersion = typeof process !== "undefined" && process.version ? process.version : "unknown";
	const stats = {
		articles: 0,
		authors: 0,
		pending: 0,
		visitsToday: 0,
		claimsPending: 0
	};
	const major = Number(String(nodeVersion).replace(/^v/, "").split(".")[0] || 0);
	if (major >= 22) checks.push({
		name: "Node.js",
		status: "ok",
		detail: `${nodeVersion} (preferred 22+)`
	});
	else if (major >= 20) checks.push({
		name: "Node.js",
		status: "warn",
		detail: `${nodeVersion} — Node 22 preferred`
	});
	else checks.push({
		name: "Node.js",
		status: "fail",
		detail: `${nodeVersion} — use Node 20 or 22`
	});
	try {
		const sql = await getSql();
		await sql`select 1 as ok`;
		checks.push({
			name: "Database",
			status: "ok",
			detail: "Connected"
		});
		const settings = await sql`select maintenance_mode, maintenance_message, system_version from site_settings where id = 1`;
		if (settings[0]) {
			maintenanceMode = flag$2(settings[0].maintenance_mode);
			maintenanceMessage = text$3(settings[0].maintenance_message);
			systemVersion = text$3(settings[0].system_version) || "1.0.0";
			checks.push({
				name: "Site settings",
				status: "ok",
				detail: `v${systemVersion}`
			});
		} else checks.push({
			name: "Site settings",
			status: "fail",
			detail: "Missing row id=1"
		});
		const arts = await sql`select count(*)::int as n from articles`;
		const authors = await sql`select count(*)::int as n from profiles where role in ('author','editor','admin')`;
		const pending = await sql`select count(*)::int as n from articles where status = 'pending'`;
		stats.articles = Number(arts[0]?.n ?? 0);
		stats.authors = Number(authors[0]?.n ?? 0);
		stats.pending = Number(pending[0]?.n ?? 0);
		checks.push({
			name: "Articles",
			status: "ok",
			detail: `${stats.articles} total, ${stats.pending} pending`
		});
		checks.push({
			name: "Writers",
			status: "ok",
			detail: `${stats.authors} active roles`
		});
		try {
			const visits = await sql`select count(*)::int as n from site_visits where created_at::date = current_date`;
			stats.visitsToday = Number(visits[0]?.n ?? 0);
			checks.push({
				name: "Analytics",
				status: "ok",
				detail: `${stats.visitsToday} visits today`
			});
		} catch {
			checks.push({
				name: "Analytics",
				status: "warn",
				detail: "site_visits table not ready — run migrations"
			});
		}
		try {
			const claims = await sql`select count(*)::int as n from payment_claims where status = 'pending'`;
			stats.claimsPending = Number(claims[0]?.n ?? 0);
			checks.push({
				name: "Payment claims",
				status: stats.claimsPending > 20 ? "warn" : "ok",
				detail: `${stats.claimsPending} pending`
			});
		} catch {
			checks.push({
				name: "Payment claims",
				status: "warn",
				detail: "Table not ready"
			});
		}
		try {
			await sql`select 1 from "user" limit 1`;
			checks.push({
				name: "Auth",
				status: "ok",
				detail: "User table reachable"
			});
		} catch {
			checks.push({
				name: "Auth",
				status: "warn",
				detail: "Auth schema check skipped or missing"
			});
		}
	} catch (e) {
		checks.push({
			name: "Database",
			status: "fail",
			detail: e instanceof Error ? e.message : "Unreachable"
		});
	}
	return {
		ok: checks.every((c) => c.status !== "fail"),
		maintenanceMode,
		maintenanceMessage,
		systemVersion,
		nodeVersion,
		checks,
		stats
	};
}
async function setMaintenance(enabled, message) {
	const sql = await getSql();
	if (message != null && message.trim()) await sql`
      update site_settings set maintenance_mode = ${enabled}, maintenance_message = ${message.slice(0, 500)}, updated_at = now()
      where id = 1
    `;
	else await sql`update site_settings set maintenance_mode = ${enabled}, updated_at = now() where id = 1`;
	return enabled ? "Website is now in maintenance mode. Only admins can use the desk." : "Website is live again.";
}
/** Safe “update” — bumps version stamp and re-checks health. Does not delete data. */
async function runSafeUpdate(versionNote) {
	const sql = await getSql();
	const next = (versionNote || "").trim() || `1.0.${Date.now().toString(36)}`;
	await sql`update site_settings set system_version = ${next.slice(0, 40)}, updated_at = now() where id = 1`;
	const health = await getSystemHealth();
	return {
		message: `System stamp updated to ${next}. Data, stories, and users were not changed.`,
		health
	};
}
async function isMaintenanceMode() {
	try {
		const rows = await (await getSql())`select maintenance_mode, maintenance_message from site_settings where id = 1`;
		if (!rows[0]) return {
			on: false,
			message: ""
		};
		return {
			on: flag$2(rows[0].maintenance_mode),
			message: text$3(rows[0].maintenance_message) || "The newsroom is briefly offline for maintenance."
		};
	} catch {
		return {
			on: false,
			message: ""
		};
	}
}
//#endregion
//#region src/lib/news/fraud.ts
function text$2(v) {
	return v == null ? "" : String(v);
}
async function listFraudFlags(limit = 50) {
	return (await (await getSql())`select * from fraud_flags order by created_at desc limit ${limit}`).map((r) => ({
		id: text$2(r.id),
		userId: text$2(r.user_id),
		articleId: text$2(r.article_id),
		flagType: text$2(r.flag_type),
		detail: text$2(r.detail),
		status: text$2(r.status),
		createdAt: String(r.created_at)
	}));
}
//#endregion
//#region src/lib/news/paid-views.ts
/**
* Paid-view protection: dwell time, unique visitor, IP caps, VPN/AdBlock/JS checks.
*/
function text$1(v) {
	return v == null ? "" : String(v);
}
function num$1(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function flag$1(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function registerPaidView(input) {
	const sql = await getSql();
	const s = (await sql`
    select paid_view_min_seconds, paid_view_max_per_ip, paid_view_require_js,
      paid_view_block_vpn, paid_view_block_adblock, recaptcha_secret_key, recaptcha_min_score,
      recaptcha_on_view, cpm_enabled
    from site_settings where id = 1
  `)[0] || {};
	const minSec = num$1(s.paid_view_min_seconds) || 15;
	const maxPerIp = num$1(s.paid_view_max_per_ip) || 3;
	const art = await sql`select id, author_id, status from articles where id = ${input.articleId}`;
	if (!art[0] || text$1(art[0].status) !== "approved") return {
		ok: false,
		message: "Article not payable."
	};
	const authorId = text$1(art[0].author_id);
	const author = await sql`select earnings_disabled, status from profiles where user_id = ${authorId}`;
	if (author[0] && (flag$1(author[0].earnings_disabled) || text$1(author[0].status) === "blocked")) {
		await logView(sql, input, authorId, 0, "author_earnings_disabled");
		return {
			ok: false,
			message: "Earnings disabled for this author."
		};
	}
	if (input.dwellSeconds < minSec) {
		await logView(sql, input, authorId, 0, "dwell_too_short");
		return {
			ok: false,
			message: `Read at least ${minSec}s for a paid view.`
		};
	}
	if (flag$1(s.paid_view_require_js) && !input.jsEnabled) {
		await logView(sql, input, authorId, 0, "no_js");
		return {
			ok: false,
			message: "JavaScript required."
		};
	}
	if (!input.cookiesEnabled) {
		await logView(sql, input, authorId, 0, "no_cookies");
		return {
			ok: false,
			message: "Cookies required."
		};
	}
	if (flag$1(s.paid_view_block_adblock) && input.adblockDetected) {
		await logView(sql, input, authorId, 0, "adblock");
		return {
			ok: false,
			message: "Disable ad blocker for this view to count."
		};
	}
	if (flag$1(s.paid_view_block_vpn) && input.isProxy) {
		await logView(sql, input, authorId, 0, "vpn_proxy");
		return {
			ok: false,
			message: "Proxy/VPN views are excluded."
		};
	}
	if ((await sql`
    select 1 as ok from paid_view_log
    where article_id = ${input.articleId} and visitor_key = ${input.visitorKey}
      and blocked_reason = '' and created_at > now() - interval '24 hours'
    limit 1
  `)[0]) {
		await logView(sql, input, authorId, 0, "duplicate_visitor");
		return {
			ok: false,
			message: "Already counted for this visitor today."
		};
	}
	if (num$1((await sql`
    select count(*)::int as n from paid_view_log
    where ip = ${input.ip} and blocked_reason = '' and created_at > now() - interval '24 hours'
  `)[0]?.n) >= maxPerIp) {
		await logView(sql, input, authorId, 0, "ip_cap");
		return {
			ok: false,
			message: "IP daily paid-view limit reached."
		};
	}
	if (flag$1(s.recaptcha_on_view) && text$1(s.recaptcha_secret_key)) {
		if (await verifyRecaptcha(text$1(s.recaptcha_secret_key), input.recaptchaToken || "") < (Number(s.recaptcha_min_score) || .5)) {
			await logView(sql, input, authorId, 0, "recaptcha_low");
			return {
				ok: false,
				message: "Failed bot check."
			};
		}
	}
	const cpm = await cpmForCountry(input.country || "");
	const finalAmount = cpm > 0 ? Math.max(0, Math.floor(cpm / 1e3)) : 0;
	await logView(sql, input, authorId, finalAmount, "");
	if (finalAmount > 0) {
		const ref = `pv-${input.articleId}-${input.visitorKey}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`;
		await sql`
      insert into earnings (id, user_id, article_id, kind, amount_cents, ref_key, note, status, available_at)
      values (
        ${crypto.randomUUID()}, ${authorId}, ${input.articleId}, 'view', ${finalAmount}, ${ref},
        ${"Paid view"}, 'pending', now() + interval '24 hours'
      )
      on conflict (ref_key) do nothing
    `;
	}
	return {
		ok: true,
		message: "Paid view recorded.",
		amountCents: finalAmount
	};
}
async function logView(sql, input, authorId, amount, blocked) {
	await sql`
    insert into paid_view_log (id, article_id, author_id, visitor_key, ip, country, dwell_seconds, amount_cents, blocked_reason)
    values (
      ${crypto.randomUUID()}, ${input.articleId}, ${authorId}, ${input.visitorKey.slice(0, 64)},
      ${input.ip.slice(0, 60)}, ${(input.country || "").slice(0, 8)}, ${input.dwellSeconds},
      ${amount}, ${blocked.slice(0, 40)}
    )
  `;
}
async function verifyRecaptcha(secret, token) {
	if (!token) return 0;
	try {
		const data = await (await fetch("https://www.google.com/recaptcha/api/siteverify", {
			method: "POST",
			headers: { "Content-Type": "application/x-www-form-urlencoded" },
			body: `secret=${encodeURIComponent(secret)}&response=${encodeURIComponent(token)}`
		})).json();
		if (!data.success) return 0;
		return typeof data.score === "number" ? data.score : .9;
	} catch {
		return 0;
	}
}
function looksLikeProxy(headers) {
	const via = (headers["via"] || headers["forwarded"] || "").toLowerCase();
	if (via.includes("proxy") || via.includes("tor")) return true;
	if ((headers["x-forwarded-for"] || "").split(",").length > 6) return true;
	return false;
}
//#endregion
//#region src/lib/news/withdrawals.ts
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
async function listWithdrawalMethods(enabledOnly = false) {
	const sql = await getSql();
	return (enabledOnly ? await sql`select * from withdrawal_methods where enabled = true order by sort_order, name` : await sql`select * from withdrawal_methods order by sort_order, name`).map((r) => ({
		id: text(r.id),
		name: text(r.name),
		code: text(r.code),
		minCents: num(r.min_cents),
		instructions: text(r.instructions),
		fieldsJson: text(r.fields_json),
		enabled: flag(r.enabled),
		sortOrder: num(r.sort_order)
	}));
}
async function upsertWithdrawalMethod(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	await sql`
    insert into withdrawal_methods (id, name, code, min_cents, instructions, fields_json, enabled, sort_order)
    values (
      ${id}, ${input.name.slice(0, 80)}, ${input.code.toLowerCase().slice(0, 30)},
      ${Math.max(0, input.minCents)}, ${input.instructions.slice(0, 500)},
      ${input.fieldsJson.slice(0, 1e3)}, ${input.enabled}, ${input.sortOrder}
    )
    on conflict (code) do update set
      name = excluded.name, min_cents = excluded.min_cents, instructions = excluded.instructions,
      fields_json = excluded.fields_json, enabled = excluded.enabled, sort_order = excluded.sort_order
  `;
	return id;
}
async function setPayoutStatus(adminId, payoutId, status, note) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new Error("Admins only.");
	if (![
		"pending",
		"approved",
		"complete",
		"cancelled",
		"paid"
	].includes(status)) throw new Error("Invalid status.");
	await sql`update payouts set status = ${status}, admin_note = ${note.slice(0, 500)} where id = ${payoutId}`;
	return `Payout marked ${status}.`;
}
async function setUserEarningsDisabled(adminId, userId, disabled) {
	const sql = await getSql();
	const me = await sql`select role from profiles where user_id = ${adminId}`;
	if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) throw new Error("Admins only.");
	await sql`update profiles set earnings_disabled = ${disabled} where user_id = ${userId}`;
	return disabled ? "Earnings disabled for user." : "Earnings re-enabled.";
}
//#endregion
//#region src/lib/news/api-functions.ts?tss-serverfn-split
async function originOf() {
	try {
		const { getRequest } = await import("./server-rt3GH4fa.js").then((n) => n.t);
		return new URL(getRequest().url).origin;
	} catch {
		return "";
	}
}
async function guard(fn) {
	try {
		return {
			ok: true,
			message: await fn()
		};
	} catch (err) {
		if (err instanceof DeskError) return {
			ok: false,
			error: err.message
		};
		console.error(err);
		return {
			ok: false,
			error: err instanceof Error && err.message ? err.message : "Could not save. Please try again."
		};
	}
}
var getHome_createServerFn_handler = createServerRpc({
	id: "6397fa32159256cb7c175ee7b5dc249348ca829f253bf3c3aece76e3d5ad256f",
	name: "getHome",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => getHome.__executeServer(opts));
var getHome = createServerFn({ method: "GET" }).handler(getHome_createServerFn_handler, async () => {
	try {
		const data = await fetchHome();
		if (!data || !data.chrome) return emptyHome();
		return data;
	} catch (err) {
		console.error("[getHome]", err);
		return emptyHome();
	}
});
var getStory_createServerFn_handler = createServerRpc({
	id: "a934de5e54acf056ee058d1375332e1ed343ac4e066cd23bad3f07216b20360f",
	name: "getStory",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => getStory.__executeServer(opts));
var getStory = createServerFn({ method: "GET" }).validator((slug) => slug).handler(getStory_createServerFn_handler, async ({ data, context }) => {
	try {
		const userId = context?.userId || context?.user?.id || context?.session?.userId || null;
		return await fetchStory(data, await originOf(), userId);
	} catch (err) {
		console.error("[getStory]", err);
		return emptyStory();
	}
});
var getSection_createServerFn_handler = createServerRpc({
	id: "3572d75e3655487798f584572d39d64ef16b86d555f9035d3971b61f160556e5",
	name: "getSection",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => getSection.__executeServer(opts));
var getSection = createServerFn({ method: "GET" }).validator((category) => category).handler(getSection_createServerFn_handler, async ({ data }) => {
	try {
		return await fetchSection(data) || emptySection(data);
	} catch (err) {
		console.error("[getSection]", err);
		return emptySection(data);
	}
});
var getWriter_createServerFn_handler = createServerRpc({
	id: "f94177360fd6461fa6f69e81c3f1c8b101663bfd8a8eb24e0659ebd62a995fa8",
	name: "getWriter",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => getWriter.__executeServer(opts));
var getWriter = createServerFn({ method: "GET" }).validator((handle) => handle).handler(getWriter_createServerFn_handler, ({ data }) => fetchWriter(data));
var getSearch_createServerFn_handler = createServerRpc({
	id: "dfed2cd9975eda742ddf3d048135e3400deb651a7fcec7466ab7c3c97add661c",
	name: "getSearch",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => getSearch.__executeServer(opts));
var getSearch = createServerFn({ method: "GET" }).validator((query) => query).handler(getSearch_createServerFn_handler, ({ data }) => fetchSearch(data));
var getPage_createServerFn_handler = createServerRpc({
	id: "d33418605c919a43b792fe06dda921c8815923fb196209936c09957c51e190bb",
	name: "getPage",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => getPage.__executeServer(opts));
var getPage = createServerFn({ method: "GET" }).validator((key) => key).handler(getPage_createServerFn_handler, async ({ data }) => {
	try {
		return await fetchPage(data) || fallbackPage(data);
	} catch (err) {
		console.error("[getPage]", err);
		return fallbackPage(data);
	}
});
var getSitemap_createServerFn_handler = createServerRpc({
	id: "2bea6156d6deead994f31472946ec516dbbf4a59a2d02a9030ff743903e14d5c",
	name: "getSitemap",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => getSitemap.__executeServer(opts));
var getSitemap = createServerFn({ method: "GET" }).handler(getSitemap_createServerFn_handler, () => fetchSitemap());
var subscribeFn_createServerFn_handler = createServerRpc({
	id: "4859619dd56d0a1aa8800c8327c7cd00fc276af6d52d8da321e3f951b48676a8",
	name: "subscribeFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => subscribeFn.__executeServer(opts));
var subscribeFn = createServerFn({ method: "POST" }).validator((input) => input).handler(subscribeFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			message: await addSubscriber(data.email, data.name, data.trap ?? "")
		};
	} catch (err) {
		if (err instanceof DeskError) return {
			ok: false,
			error: err.message
		};
		console.error(err);
		return {
			ok: false,
			error: "Could not join the list."
		};
	}
});
var messageFn_createServerFn_handler = createServerRpc({
	id: "b4a7b990649589a4f93a080838a02524fd501d2a5827c2fef010088697d59fb9",
	name: "messageFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => messageFn.__executeServer(opts));
var messageFn = createServerFn({ method: "POST" }).validator((input) => input).handler(messageFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			message: await addMessage(data)
		};
	} catch (err) {
		if (err instanceof DeskError) return {
			ok: false,
			error: err.message
		};
		console.error(err);
		return {
			ok: false,
			error: "Could not send that."
		};
	}
});
var anonViewFn_createServerFn_handler = createServerRpc({
	id: "8885a44d20b97e842df6a696cf55301488cb8cd833e0709c3e3a89f7c28abd9c",
	name: "anonViewFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => anonViewFn.__executeServer(opts));
var anonViewFn = createServerFn({ method: "POST" }).validator((slug) => slug).handler(anonViewFn_createServerFn_handler, async ({ data }) => {
	try {
		const { getRequest } = await import("./server-rt3GH4fa.js").then((n) => n.t);
		const req = getRequest();
		const ip = (req.headers.get("cf-connecting-ip") ?? req.headers.get("x-forwarded-for") ?? "local").split(",")[0]?.trim() || "local";
		await anonView(data, ip.slice(0, 80), (req.headers.get("user-agent") ?? "").slice(0, 180));
	} catch (err) {
		console.error(err);
	}
	return { ok: true };
});
var ensureProfileFn_createServerFn_handler = createServerRpc({
	id: "1c39c63b8eee8acd8aae980c0010260d5ecc081ebd5272fb6816c40489ab5575",
	name: "ensureProfileFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => ensureProfileFn.__executeServer(opts));
var ensureProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => ({
	referralCode: String(input?.referralCode ?? "").slice(0, 32),
	inviteCode: String(input?.inviteCode ?? "").slice(0, 32),
	preferredRole: String(input?.preferredRole ?? "").slice(0, 32),
	countryCode: String(input?.countryCode ?? "").slice(0, 8).toUpperCase(),
	phone: String(input?.phone ?? "").replace(/[^\d+\s-]/g, "").slice(0, 24)
})).handler(ensureProfileFn_createServerFn_handler, ({ context, data }) => ensureProfile(context.userId, data.referralCode, data.inviteCode, data.preferredRole, data.countryCode, data.phone));
var loadDeskFn_createServerFn_handler = createServerRpc({
	id: "64363c7a502414f2883d6a32e2923587316cb88587a1115108bf3df9bb64f4e8",
	name: "loadDeskFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => loadDeskFn.__executeServer(opts));
var loadDeskFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadDeskFn_createServerFn_handler, ({ context }) => loadDesk(context.userId));
var loadAuthorDashboardFn_createServerFn_handler = createServerRpc({
	id: "aabae8dd9518e9fbf5c8c1a3eaa3ab8aa792a2186fb465677961700c638c76a6",
	name: "loadAuthorDashboardFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => loadAuthorDashboardFn.__executeServer(opts));
var loadAuthorDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadAuthorDashboardFn_createServerFn_handler, ({ context }) => loadAuthorDashboardFast(context.userId));
var authedViewFn_createServerFn_handler = createServerRpc({
	id: "9321fde5861e68842b4c9155ff20a6f0ab0a965002759bb8753e464f457cce69",
	name: "authedViewFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => authedViewFn.__executeServer(opts));
var authedViewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((slug) => slug).handler(authedViewFn_createServerFn_handler, async ({ context, data }) => {
	await authedView(context.userId, data);
	return { ok: true };
});
var myLikeFn_createServerFn_handler = createServerRpc({
	id: "ccf100474c19d12dbe02980dc2e5d1e7a4cacfc260c719e7e1ae63f0d9b76c02",
	name: "myLikeFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => myLikeFn.__executeServer(opts));
var myLikeFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((slug) => slug).handler(myLikeFn_createServerFn_handler, ({ context, data }) => myLike(context.userId, data));
var toggleLikeFn_createServerFn_handler = createServerRpc({
	id: "8b5d151bf5d05f69df7d9f10e01eb8e91f7b2e249924fc57b7830d2cf7d2de15",
	name: "toggleLikeFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => toggleLikeFn.__executeServer(opts));
var toggleLikeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((slug) => slug).handler(toggleLikeFn_createServerFn_handler, async ({ context, data }) => {
	try {
		return {
			ok: true,
			liked: await toggleLike(context.userId, data)
		};
	} catch (err) {
		if (err instanceof DeskError) return {
			ok: false,
			error: err.message,
			liked: false
		};
		console.error(err);
		return {
			ok: false,
			error: "Could not save that like.",
			liked: false
		};
	}
});
var commentFn_createServerFn_handler = createServerRpc({
	id: "c370a3e0d35abc2a1faf6203c4b784005be5a2f4d4817794d882eb03561614f8",
	name: "commentFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => commentFn.__executeServer(opts));
var commentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(commentFn_createServerFn_handler, ({ context, data }) => guard(() => addComment(context.userId, data.slug, data.body)));
var replyFn_createServerFn_handler = createServerRpc({
	id: "3081db5a51733e8bc66c321a8743a721e9ce8a5a8ded2723ac0b1a2a995dc655",
	name: "replyFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => replyFn.__executeServer(opts));
var replyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(replyFn_createServerFn_handler, ({ context, data }) => guard(() => replyComment(context.userId, data.commentId, data.body)));
var shareFn_createServerFn_handler = createServerRpc({
	id: "542e0d244feabc5a6b3cdf3c76cad2d3b3c3e2bccfc7a177e4395b1c7a0990b1",
	name: "shareFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => shareFn.__executeServer(opts));
var shareFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((slug) => slug).handler(shareFn_createServerFn_handler, ({ context, data }) => guard(() => recordShare(context.userId, data).then(() => "Shared.")));
var saveStoryFn_createServerFn_handler = createServerRpc({
	id: "f292a59fb7b35135b359d79d0ea1cc0dde3c71904f8bbac45bdae1387aa943c5",
	name: "saveStoryFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveStoryFn.__executeServer(opts));
var saveStoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveStoryFn_createServerFn_handler, ({ context, data }) => guard(() => saveStory(context.userId, data)));
var applyFn_createServerFn_handler = createServerRpc({
	id: "49b026ec42b7c359800114e0f438d5c2e23792ad268aa91c8c142dee14ccec2b",
	name: "applyFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => applyFn.__executeServer(opts));
var applyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((pitch) => pitch).handler(applyFn_createServerFn_handler, ({ context, data }) => guard(() => applyAuthor(context.userId, data)));
var paymentFn_createServerFn_handler = createServerRpc({
	id: "8d2c6335816fb0a7ef3c3aa8368dce6bce525725a7aba22d31d10fa4c32031ab",
	name: "paymentFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => paymentFn.__executeServer(opts));
var paymentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(paymentFn_createServerFn_handler, ({ context, data }) => guard(() => savePayment(context.userId, data)));
var reviewFn_createServerFn_handler = createServerRpc({
	id: "cc9dfbda629afd3b6a0ee8890c9e916f652564350d3181bb98714d0c72fbfd1f",
	name: "reviewFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => reviewFn.__executeServer(opts));
var reviewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(reviewFn_createServerFn_handler, ({ context, data }) => guard(() => reviewStory(context.userId, data)));
var featureFn_createServerFn_handler = createServerRpc({
	id: "9dcd75f0a0f1ba4612b827f95b9bc78bd22d4e4dfcba62b093c7e681d729d4af",
	name: "featureFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => featureFn.__executeServer(opts));
var featureFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => id).handler(featureFn_createServerFn_handler, ({ context, data }) => guard(() => featureStory(context.userId, data)));
var hideCommentFn_createServerFn_handler = createServerRpc({
	id: "3870c85176f1c609fffa3a1b4a8d4b15d05530b33b8149ad4f00caebdfba1e8a",
	name: "hideCommentFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => hideCommentFn.__executeServer(opts));
var hideCommentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(hideCommentFn_createServerFn_handler, ({ context, data }) => guard(() => hideComment(context.userId, data.id, data.hide)));
var inviteFn_createServerFn_handler = createServerRpc({
	id: "8af41a2fa359f87f9045ffd7e979d5cb75a34e989f20b4f45ed34f1e9da09e2f",
	name: "inviteFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => inviteFn.__executeServer(opts));
var inviteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((role) => role).handler(inviteFn_createServerFn_handler, async ({ context, data }) => {
	try {
		const code = await createInvite(context.userId, data);
		return {
			ok: true,
			message: `Invite code ${code}`,
			code
		};
	} catch (err) {
		if (err instanceof DeskError) return {
			ok: false,
			error: err.message,
			code: ""
		};
		console.error(err);
		return {
			ok: false,
			error: "Could not create an invite.",
			code: ""
		};
	}
});
var promoteFn_createServerFn_handler = createServerRpc({
	id: "96014243599116a394cb190bab311f55eaec48da884a3e5c52895ac347d9ba91",
	name: "promoteFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => promoteFn.__executeServer(opts));
var promoteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((email) => email).handler(promoteFn_createServerFn_handler, ({ context, data }) => guard(() => promoteByEmail(context.userId, data)));
var applicationFn_createServerFn_handler = createServerRpc({
	id: "c43d0bf57d2814b774aace08d1ad22e201bef37e9605d59da098063fede082ba",
	name: "applicationFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => applicationFn.__executeServer(opts));
var applicationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(applicationFn_createServerFn_handler, ({ context, data }) => guard(() => decideApplication(context.userId, data.targetId, data.approve)));
var memberFn_createServerFn_handler = createServerRpc({
	id: "7075127ee1fe1c6c5d5b04da05007e3a692d1104961c11fb9ad2bdd3a9756054",
	name: "memberFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => memberFn.__executeServer(opts));
var memberFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(memberFn_createServerFn_handler, ({ context, data }) => guard(() => setMember(context.userId, data)));
var ratesFn_createServerFn_handler = createServerRpc({
	id: "fb104ad8755b5d25c805873022615b8acf4a3180f46f3b3b4c80437330c3035b",
	name: "ratesFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => ratesFn.__executeServer(opts));
var ratesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(ratesFn_createServerFn_handler, ({ context, data }) => guard(() => saveRates(context.userId, data)));
var bioFn_createServerFn_handler = createServerRpc({
	id: "56b15dd09a10ccb149eed0cd95ee79af07f4c4d9858e3d38b302d0945899047f",
	name: "bioFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => bioFn.__executeServer(opts));
var bioFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((bio) => bio).handler(bioFn_createServerFn_handler, ({ context, data }) => guard(() => saveBio(context.userId, data)));
var pagesFn_createServerFn_handler = createServerRpc({
	id: "af498c6aed962e97343a7efca9f568aa8f251777c5433d1b30b03a1f6c578286",
	name: "pagesFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => pagesFn.__executeServer(opts));
var pagesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(pagesFn_createServerFn_handler, ({ context, data }) => guard(() => savePages(context.userId, data)));
var adsFn_createServerFn_handler = createServerRpc({
	id: "b682d709c8cac464da91fe3439fad57f3c509a8f5ca13b27f89cf1f75bd0d80a",
	name: "adsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => adsFn.__executeServer(opts));
var adsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(adsFn_createServerFn_handler, ({ context, data }) => guard(() => saveAds(context.userId, data)));
var subscriberFn_createServerFn_handler = createServerRpc({
	id: "f6ab28e4c83d7fc56fc21aa4315c4da4673949c978b2ae2817e607495d1f3098",
	name: "subscriberFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => subscriberFn.__executeServer(opts));
var subscriberFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(subscriberFn_createServerFn_handler, ({ context, data }) => guard(() => setSubscriber(context.userId, data.id, data.status)));
var payrollFn_createServerFn_handler = createServerRpc({
	id: "e336c960da8d6bb107e5492450086412417c3510ec120e590c59201148e658cd",
	name: "payrollFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => payrollFn.__executeServer(opts));
var payrollFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((force) => force).handler(payrollFn_createServerFn_handler, ({ context, data }) => guard(() => runPayroll(context.userId, data)));
var settleNoteFn_createServerFn_handler = createServerRpc({
	id: "3e19bce672eaecfbefd3cf179ff8423adb3accb4369041fbeb4b133d3d21ce06",
	name: "settleNoteFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => settleNoteFn.__executeServer(opts));
var settleNoteFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(settleNoteFn_createServerFn_handler, ({ context }) => maybeSettle(context.userId, false));
var competitionsFn_createServerFn_handler = createServerRpc({
	id: "3884c7485c6d9e45994ad15f60d5e0eb00264e6816f2706e56086e1ae5d19efb",
	name: "competitionsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => competitionsFn.__executeServer(opts));
var competitionsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(competitionsFn_createServerFn_handler, async ({ context }) => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	return listCompetitions(!(me[0] && ["admin", "editor"].includes(String(me[0].role))));
});
var createCompetitionFn_createServerFn_handler = createServerRpc({
	id: "b0a8145ee90530e962c375b21f5575fd04fd32b10cbc0dd7708d08c866347a27",
	name: "createCompetitionFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => createCompetitionFn.__executeServer(opts));
var createCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createCompetitionFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	return `Competition created (${await createCompetition(context.userId, data)}).`;
}));
var toggleCompetitionFn_createServerFn_handler = createServerRpc({
	id: "18715d56964f02785fd834c7af110c0383e0308b5bd75a2e088a4ef8612471f2",
	name: "toggleCompetitionFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => toggleCompetitionFn.__executeServer(opts));
var toggleCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(toggleCompetitionFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	await setCompetitionVisibility(data.id, data.visible);
	return data.visible ? "Visible to authors." : "Hidden from authors.";
}));
var enterCompetitionFn_createServerFn_handler = createServerRpc({
	id: "92aea045c27fb0088e86d0123a9e73a94e52fdb2b0f68ec3956117c6db5b90c9",
	name: "enterCompetitionFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => enterCompetitionFn.__executeServer(opts));
var enterCompetitionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(enterCompetitionFn_createServerFn_handler, ({ context, data }) => guard(() => enterCompetition(context.userId, data.competitionId, data.articleId)));
var analyticsFn_createServerFn_handler = createServerRpc({
	id: "91b79fd9e90a8f3e7ba9f5e6a19ed574cda890343369220b2fa171faf60bacdf",
	name: "analyticsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => analyticsFn.__executeServer(opts));
var analyticsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(analyticsFn_createServerFn_handler, async () => ({
	days: await dailyReport(14),
	indexed: await indexedArticles()
}));
var securityEventsFn_createServerFn_handler = createServerRpc({
	id: "75e9edbf80b08b0999f2a77175ba86fa2cd34296469c1d18bc15d16770cdfd15",
	name: "securityEventsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => securityEventsFn.__executeServer(opts));
var securityEventsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(securityEventsFn_createServerFn_handler, async ({ context }) => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	return recentSecurityEvents(50);
});
var claimsFn_createServerFn_handler = createServerRpc({
	id: "7aa9f4c09a94defa6702436b84ef891778755d0ad03274653391edf4bacbe70e",
	name: "claimsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => claimsFn.__executeServer(opts));
var claimsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(claimsFn_createServerFn_handler, async ({ context }) => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins or editors only.");
	return listClaims();
});
var resolveClaimFn_createServerFn_handler = createServerRpc({
	id: "f14a074ab1c7220e80024a10c65638090b6f64f0cd87a5f5575811da7fc261be",
	name: "resolveClaimFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => resolveClaimFn.__executeServer(opts));
var resolveClaimFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(resolveClaimFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	await resolveClaim(data.id, data.status, data.note);
	return "Claim updated.";
}));
var searchClaimFn_createServerFn_handler = createServerRpc({
	id: "81b06cd96b08c5cab7b713950225e4fcb9dcbc2e32882a8e641bd6db76656d19",
	name: "searchClaimFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => searchClaimFn.__executeServer(opts));
var searchClaimFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((code) => code).handler(searchClaimFn_createServerFn_handler, async ({ context, data }) => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins or editors only.");
	return searchClaimByCode(data);
});
var recordVisitFn_createServerFn_handler = createServerRpc({
	id: "34de898a1ee65976dea080fbfff4dca4114254872867d569c2b1bd435b127b96",
	name: "recordVisitFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => recordVisitFn.__executeServer(opts));
var recordVisitFn = createServerFn({ method: "POST" }).validator((input) => input).handler(recordVisitFn_createServerFn_handler, async ({ data }) => {
	await recordVisit(data);
	return { ok: true };
});
var systemHealthFn_createServerFn_handler = createServerRpc({
	id: "2141b02558d68eb8bfaecad98d4fcbc7c36de8c409923cf5657607322213b84c",
	name: "systemHealthFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => systemHealthFn.__executeServer(opts));
var systemHealthFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(systemHealthFn_createServerFn_handler, async () => getSystemHealth());
var maintenanceFn_createServerFn_handler = createServerRpc({
	id: "8c1b644776df88faa3e3d77e285b07e3962154556753750da2f207b206c06dab",
	name: "maintenanceFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => maintenanceFn.__executeServer(opts));
var maintenanceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(maintenanceFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	const role = me[0] ? String(me[0].role) : "";
	if (role !== "admin" && role !== "super_admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	return setMaintenance(data.enabled, data.message);
}));
var safeUpdateFn_createServerFn_handler = createServerRpc({
	id: "b3cbd898f77b33838374824102cdc26f1766a4bab601f5dcca68b79ea2901799",
	name: "safeUpdateFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => safeUpdateFn.__executeServer(opts));
var safeUpdateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((note) => note ?? "").handler(safeUpdateFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	const role2 = me[0] ? String(me[0].role) : "";
	if (role2 !== "admin" && role2 !== "super_admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	return (await runSafeUpdate(data || void 0)).message;
}));
var maintenanceStatusFn_createServerFn_handler = createServerRpc({
	id: "f59acc3014c5839a9a7a589f0a47c3d31e62d1d6d5134cd55dd9c066a0aa7650",
	name: "maintenanceStatusFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => maintenanceStatusFn.__executeServer(opts));
var maintenanceStatusFn = createServerFn({ method: "GET" }).handler(maintenanceStatusFn_createServerFn_handler, async () => isMaintenanceMode());
var maintenanceAdminAccessFn_createServerFn_handler = createServerRpc({
	id: "43dbb748764c1e9f96e5d39f193437294440d094a3ddfd8263dc33c8b161d745",
	name: "maintenanceAdminAccessFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => maintenanceAdminAccessFn.__executeServer(opts));
var maintenanceAdminAccessFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(maintenanceAdminAccessFn_createServerFn_handler, async ({ context }) => {
	await ensureFoundingAdminProfile(context.userId);
	const rows = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId} limit 1`;
	const role = rows[0] ? String(rows[0].role || "") : "";
	return role === "admin" || role === "super_admin";
});
var bookmarksFn_createServerFn_handler = createServerRpc({
	id: "adf787bf076f3d8796c386d7439259e0a4a5e34819473366a511d56af4ef69a8",
	name: "bookmarksFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => bookmarksFn.__executeServer(opts));
var bookmarksFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(bookmarksFn_createServerFn_handler, ({ context }) => listBookmarks(context.userId));
var toggleBookmarkFn_createServerFn_handler = createServerRpc({
	id: "e1c5c01c75505725dd2a29c6f608e7fbb3a9f95b7fe51214c07071cf287ebae3",
	name: "toggleBookmarkFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => toggleBookmarkFn.__executeServer(opts));
var toggleBookmarkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((articleId) => articleId).handler(toggleBookmarkFn_createServerFn_handler, ({ context, data }) => toggleBookmark(context.userId, data));
var toggleFollowFn_createServerFn_handler = createServerRpc({
	id: "f71f43e78b8f34e7342af930eb56fa66bb729e199b1d3f91ea906820b0790cff",
	name: "toggleFollowFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => toggleFollowFn.__executeServer(opts));
var toggleFollowFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(toggleFollowFn_createServerFn_handler, ({ context, data }) => toggleFollow(context.userId, data.type, data.key));
var notificationsFn_createServerFn_handler = createServerRpc({
	id: "a7a03fb3107332ec6432487b078cd74414de64948f690929d1ab65e9d5a1461a",
	name: "notificationsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => notificationsFn.__executeServer(opts));
var notificationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(notificationsFn_createServerFn_handler, ({ context }) => listNotifications(context.userId));
var premiumSettingsFn_createServerFn_handler = createServerRpc({
	id: "96c602194c9b0f7e87428816b4b6a1856f8add9854ed65866b4b45c43efa6484",
	name: "premiumSettingsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => premiumSettingsFn.__executeServer(opts));
var premiumSettingsFn = createServerFn({ method: "GET" }).handler(premiumSettingsFn_createServerFn_handler, () => getPremiumSettings());
var savePremiumSettingsFn_createServerFn_handler = createServerRpc({
	id: "323e41074ff0ed9cc02661b7264d222f2aed6c723b1dae2dc406dbfa71640c03",
	name: "savePremiumSettingsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => savePremiumSettingsFn.__executeServer(opts));
var savePremiumSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(savePremiumSettingsFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	await savePremiumSettings(data);
	return "Premium settings saved.";
}));
var markPremiumFn_createServerFn_handler = createServerRpc({
	id: "f375cdaf44a78540704b797035913ae7422c79bbd7d43a907a209363573ebb29",
	name: "markPremiumFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => markPremiumFn.__executeServer(opts));
var markPremiumFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(markPremiumFn_createServerFn_handler, ({ context, data }) => guard(() => markArticlePremium(context.userId, data.articleId, data.isPremium)));
var activatePremiumFn_createServerFn_handler = createServerRpc({
	id: "30c8ce483ed0b139ae9b6cb58be27de482b688ed3c82ad467866b40310ae3833",
	name: "activatePremiumFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => activatePremiumFn.__executeServer(opts));
var activatePremiumFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(activatePremiumFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const settings = await getPremiumSettings();
	if (!settings.enabled) throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Premium is disabled.");
	const amount = data.plan === "day" ? settings.dayCents : data.plan === "week" ? settings.weekCents : settings.monthCents;
	const ref = (data.paymentRef || "").trim();
	if (!ref) throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("A verified payment reference is required.");
	const sql = await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql();
	let verified = false;
	try {
		if ((await sql`
        select id from payment_claims
        where (payment_ref = ${ref} or id = ${ref})
          and status in ('verified', 'funded', 'completed', 'paid')
        limit 1
      `)[0]) verified = true;
	} catch {}
	if (!verified) try {
		if ((await sql`
          select id from service_orders
          where (payment_ref = ${ref} or id = ${ref})
            and status = 'paid'
            and (user_id = ${context.userId} or user_id is null)
          limit 1
        `)[0]) verified = true;
	} catch {}
	if (!verified) throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Payment reference not verified. Complete M-Pesa payment first, or wait for LedgerlinePress confirmationation.");
	const id = await activatePremiumSubscription({
		userId: context.userId,
		plan: data.plan,
		amountCents: amount,
		paymentRef: ref,
		paymentMethod: data.paymentMethod || "mpesa"
	});
	await createNotification(context.userId, "premium", "Premium activated", `Your ${data.plan} plan is active.`, "/desk");
	return `Premium ${data.plan} plan activated (${id}).`;
}));
var fraudFlagsFn_createServerFn_handler = createServerRpc({
	id: "9a7ba88262a86d8726f945de226bbcc8cd073ab37a9fa0d42fa944e106f09555",
	name: "fraudFlagsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => fraudFlagsFn.__executeServer(opts));
var fraudFlagsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(fraudFlagsFn_createServerFn_handler, async ({ context }) => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins or editors only.");
	return listFraudFlags(50);
});
var extraSettingsFn_createServerFn_handler = createServerRpc({
	id: "abd2565de9bf1da336c9eaa28acecf26db7bcbfa2b2114fb62cd8ecbed2c2292",
	name: "extraSettingsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => extraSettingsFn.__executeServer(opts));
var extraSettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(extraSettingsFn_createServerFn_handler, async () => ({
	settings: await readExtraSettings(),
	countryCpm: await listCountryCpm()
}));
var saveExtraSettingsFn_createServerFn_handler = createServerRpc({
	id: "3e353387e5d003c89df76014e0d3ba8c567253ee7478db8cc088944f2f2396ca",
	name: "saveExtraSettingsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveExtraSettingsFn.__executeServer(opts));
var saveExtraSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveExtraSettingsFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	await saveExtraSettings(data);
	return "Settings saved.";
}));
var saveCountryCpmFn_createServerFn_handler = createServerRpc({
	id: "496d7aa01ef3dd2cf74fc3f357a1422c125394da510402c71ad6207f35650af2",
	name: "saveCountryCpmFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveCountryCpmFn.__executeServer(opts));
var saveCountryCpmFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveCountryCpmFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	await saveCountryCpm(data.code, data.name, data.cpmCents, data.tier);
	return "Country CPM saved.";
}));
var paidViewFn_createServerFn_handler = createServerRpc({
	id: "dd340bc02be281b52f520b5cf38ff7f14fb04c200f2702d68c2256fc18060310",
	name: "paidViewFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => paidViewFn.__executeServer(opts));
var paidViewFn = createServerFn({ method: "POST" }).validator((input) => input).handler(paidViewFn_createServerFn_handler, async ({ data, request }) => {
	try {
		const headers = {};
		try {
			const h = request?.headers;
			if (h && typeof h.get === "function") {
				headers["via"] = h.get("via") || void 0;
				headers["forwarded"] = h.get("forwarded") || void 0;
				headers["x-forwarded-for"] = h.get("x-forwarded-for") || void 0;
				headers["cf-connecting-ip"] = h.get("cf-connecting-ip") || void 0;
			}
		} catch {}
		const cfIp = (headers["cf-connecting-ip"] || "").trim();
		const hops = (headers["x-forwarded-for"] || "").split(",").map((s) => s.trim()).filter(Boolean);
		const ip = cfIp || (hops.length ? hops[hops.length - 1] : "0.0.0.0");
		const dwellSeconds = Math.min(Math.max(0, Number(data.dwellSeconds) || 0), 600);
		return await registerPaidView({
			...data,
			dwellSeconds,
			ip,
			isProxy: looksLikeProxy(headers)
		});
	} catch (e) {
		return {
			ok: false,
			message: e instanceof Error ? e.message : "Failed."
		};
	}
});
var withdrawalMethodsFn_createServerFn_handler = createServerRpc({
	id: "3ba92740d7e975d38c9ad6d8607d254b1e45fef4ef33713acaf3b3ae30903d9f",
	name: "withdrawalMethodsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => withdrawalMethodsFn.__executeServer(opts));
var withdrawalMethodsFn = createServerFn({ method: "GET" }).handler(withdrawalMethodsFn_createServerFn_handler, async () => listWithdrawalMethods(false));
var saveWithdrawalMethodFn_createServerFn_handler = createServerRpc({
	id: "0e5c6af7a7cec905c326d12127f87675644b05237b2e62c13b228b2b0bd48271",
	name: "saveWithdrawalMethodFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveWithdrawalMethodFn.__executeServer(opts));
var saveWithdrawalMethodFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveWithdrawalMethodFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	await upsertWithdrawalMethod(data);
	return "Withdrawal method saved.";
}));
var socialLinksFn_createServerFn_handler = createServerRpc({
	id: "e76025323d1c9d27cdbf13283a4c86106a84bda8d3b49d985cb2b8fdc95aa848",
	name: "socialLinksFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => socialLinksFn.__executeServer(opts));
var socialLinksFn = createServerFn({ method: "GET" }).handler(socialLinksFn_createServerFn_handler, async () => listSocialLinks(true));
var adminSocialLinksFn_createServerFn_handler = createServerRpc({
	id: "ddfd77baaa26637cd7822ecd7fe9fc4cf2a373ee378451c1230658d4644ed4bc",
	name: "adminSocialLinksFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => adminSocialLinksFn.__executeServer(opts));
var adminSocialLinksFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminSocialLinksFn_createServerFn_handler, async ({ context }) => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || !["admin", "editor"].includes(String(me[0].role))) throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins or editors only.");
	return {
		links: await listSocialLinks(false),
		icons: SOCIAL_ICON_OPTIONS
	};
});
var saveSocialLinkFn_createServerFn_handler = createServerRpc({
	id: "8495f2a4368fbbeed141a46f15fb3cc26f8fa6332906076cdf0bfe735dc144de",
	name: "saveSocialLinkFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveSocialLinkFn.__executeServer(opts));
var saveSocialLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveSocialLinkFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	return {
		message: "Social link saved.",
		link: await saveSocialLink(data)
	};
}));
var deleteSocialLinkFn_createServerFn_handler = createServerRpc({
	id: "2aa99b1d5341f8839e0ebe3fee99bb7c6b457028635143ee54efb4eae89b830f",
	name: "deleteSocialLinkFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => deleteSocialLinkFn.__executeServer(opts));
var deleteSocialLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => id).handler(deleteSocialLinkFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	await deleteSocialLink(data);
	return "Social link deleted.";
}));
var setPayoutStatusFn_createServerFn_handler = createServerRpc({
	id: "33e9270c489c33928832cd2cc98d68d7bb2083933bf9eaa0bd8765890b90a5f6",
	name: "setPayoutStatusFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => setPayoutStatusFn.__executeServer(opts));
var setPayoutStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(setPayoutStatusFn_createServerFn_handler, ({ context, data }) => guard(() => setPayoutStatus(context.userId, data.payoutId, data.status, data.note)));
var setEarningsDisabledFn_createServerFn_handler = createServerRpc({
	id: "46bf63ebf5702f242bea54fd30cbd8b891c0e07d53b20172ff141e8220d04371",
	name: "setEarningsDisabledFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => setEarningsDisabledFn.__executeServer(opts));
var setEarningsDisabledFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(setEarningsDisabledFn_createServerFn_handler, ({ context, data }) => guard(() => setUserEarningsDisabled(context.userId, data.userId, data.disabled)));
var affiliateLinksFn_createServerFn_handler = createServerRpc({
	id: "c385db3db7db3bd87193525caa050809109023bcc8eaef7a246d3296f0f5b357",
	name: "affiliateLinksFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => affiliateLinksFn.__executeServer(opts));
var affiliateLinksFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(affiliateLinksFn_createServerFn_handler, async () => listAffiliateLinks());
var saveAffiliateLinkFn_createServerFn_handler = createServerRpc({
	id: "dbcb8ac1b51dfe4e053788c4d135160ed9ca3091c7995ed67d6a30075becd2d4",
	name: "saveAffiliateLinkFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveAffiliateLinkFn.__executeServer(opts));
var saveAffiliateLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveAffiliateLinkFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	return {
		message: "Affiliate link saved.",
		link: await saveAffiliateLink(data)
	};
}));
var deleteAffiliateLinkFn_createServerFn_handler = createServerRpc({
	id: "0f3efd2e8bdcf0655a5633623f051f7b994b19c212c76abab427c4baa9f54fae",
	name: "deleteAffiliateLinkFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => deleteAffiliateLinkFn.__executeServer(opts));
var deleteAffiliateLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => id).handler(deleteAffiliateLinkFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (!me[0] || String(me[0].role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	await deleteAffiliateLink(data);
	return "Affiliate link deleted.";
}));
var jobsSearchFn_createServerFn_handler = createServerRpc({
	id: "3ce53127af2d0c66e70e49276e97239dfe5b2f545bef62892cece45081a8fd61",
	name: "jobsSearchFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => jobsSearchFn.__executeServer(opts));
var jobsSearchFn = createServerFn({ method: "GET" }).validator((input = {}) => input).handler(jobsSearchFn_createServerFn_handler, async ({ data }) => {
	try {
		const { withResolvedTenant } = await import("./bootstrap.server-ByY5UNsL.js");
		return await withResolvedTenant({ tenantId: data?.tenantId }, async (tenantId) => {
			return await searchJobs({
				...data || {},
				tenantId
			});
		});
	} catch (err) {
		console.error("[jobsSearchFn]", err);
		return [];
	}
});
var jobBySlugFn_createServerFn_handler = createServerRpc({
	id: "182475eac55135bf1cb7dd5e4b1a78c015a3a5570f40145d7cf432e8016f48f8",
	name: "jobBySlugFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => jobBySlugFn.__executeServer(opts));
var jobBySlugFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(jobBySlugFn_createServerFn_handler, async ({ data }) => {
	const { withResolvedTenant } = await import("./bootstrap.server-ByY5UNsL.js");
	return withResolvedTenant({}, async () => getJobBySlug(data));
});
var jobMetaFn_createServerFn_handler = createServerRpc({
	id: "b3d312d7ed62ce4379c3be8807effe7651c41d16187b01e2a615888f72f5826a",
	name: "jobMetaFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => jobMetaFn.__executeServer(opts));
var jobMetaFn = createServerFn({ method: "GET" }).handler(jobMetaFn_createServerFn_handler, async () => {
	try {
		const { getJobsBoardMonetization } = await import("./jobs-BJcRC7sp.js");
		return {
			categories: await listJobCategories().catch(() => []),
			cities: await listJobCities().catch(() => []),
			monetization: await getJobsBoardMonetization().catch(() => ({}))
		};
	} catch (err) {
		console.error("[jobMetaFn]", err);
		return {
			categories: [],
			cities: [],
			monetization: {}
		};
	}
});
var saveJobFn_createServerFn_handler = createServerRpc({
	id: "09568c20d3f671be6a1748053e7339c032cc19b05a3e1b0a7b2b9b26026350d6",
	name: "saveJobFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveJobFn.__executeServer(opts));
var saveJobFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveJobFn_createServerFn_handler, ({ context, data }) => guard(() => saveJob(context.userId, data)));
var myJobsFn_createServerFn_handler = createServerRpc({
	id: "464838468b3d6bdc2ae10abea55d6905f5888b2db7d00b56e46f253301683c47",
	name: "myJobsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => myJobsFn.__executeServer(opts));
var myJobsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myJobsFn_createServerFn_handler, ({ context }) => listMyJobs(context.userId));
var adminJobsFn_createServerFn_handler = createServerRpc({
	id: "989dc99c0a975e14358d5355def990e4b9bd740bf371e0f9518dd27a92c68e4c",
	name: "adminJobsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => adminJobsFn.__executeServer(opts));
var adminJobsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminJobsFn_createServerFn_handler, ({ context }) => listAllJobsAdmin());
var applyJobFn_createServerFn_handler = createServerRpc({
	id: "69be8e83702b032aa44ab68c73f1ad9a7b30f865baf1d2e32919dd9a18bc305e",
	name: "applyJobFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => applyJobFn.__executeServer(opts));
var applyJobFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(applyJobFn_createServerFn_handler, ({ context, data }) => guard(() => applyToJob(context.userId, data)));
var companyApplicationsFn_createServerFn_handler = createServerRpc({
	id: "940d0c53b88fcff3a8071ce6b4e67cc2f137f8573e31f9d3267c9133ac0828d6",
	name: "companyApplicationsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => companyApplicationsFn.__executeServer(opts));
var companyApplicationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(companyApplicationsFn_createServerFn_handler, ({ context }) => listApplicationsForCompany(context.userId));
var myApplicationsFn_createServerFn_handler = createServerRpc({
	id: "56313baf07623be85f096236e51ff74dedda95cea18c7242e6114f798c79f92a",
	name: "myApplicationsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => myApplicationsFn.__executeServer(opts));
var myApplicationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myApplicationsFn_createServerFn_handler, ({ context }) => listMyApplications(context.userId));
var setAppStatusFn_createServerFn_handler = createServerRpc({
	id: "250b54a2348dec3c4bea246f95fde0afc298beb2dd217d66076abd56c1d80548",
	name: "setAppStatusFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => setAppStatusFn.__executeServer(opts));
var setAppStatusFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(setAppStatusFn_createServerFn_handler, ({ context, data }) => guard(() => setApplicationStatus(context.userId, data.applicationId, data.status, data.notes)));
var scheduleInterviewFn_createServerFn_handler = createServerRpc({
	id: "23fb5a2d9c11bdeded359978c1b4c48c37770abca12d3005ee2d71f698c63386",
	name: "scheduleInterviewFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => scheduleInterviewFn.__executeServer(opts));
var scheduleInterviewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(scheduleInterviewFn_createServerFn_handler, ({ context, data }) => guard(() => scheduleInterview(context.userId, data)));
var interviewsFn_createServerFn_handler = createServerRpc({
	id: "c920a475383480e6c8004b65700cfab67abf2c60739660a61690b70f33ac5d62",
	name: "interviewsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => interviewsFn.__executeServer(opts));
var interviewsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((as = "company") => as).handler(interviewsFn_createServerFn_handler, ({ context, data }) => listInterviews(context.userId, data || "company"));
var companyProfileFn_createServerFn_handler = createServerRpc({
	id: "60f7ea3628892fb230be3b702a884c6688a1627296bacffdda689e4622838075",
	name: "companyProfileFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => companyProfileFn.__executeServer(opts));
var companyProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(companyProfileFn_createServerFn_handler, ({ context, data }) => guard(() => updateCompanyProfile(context.userId, data)));
var seekerProfileFn_createServerFn_handler = createServerRpc({
	id: "b802479ace5c28923b156f354bff64c2d713b89eb1a20f1040ed8d899d8c9046",
	name: "seekerProfileFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => seekerProfileFn.__executeServer(opts));
var seekerProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(seekerProfileFn_createServerFn_handler, ({ context, data }) => guard(() => updateSeekerProfile(context.userId, data)));
var resumeSearchFn_createServerFn_handler = createServerRpc({
	id: "b9796bc2dafe120e7836b5b22890d11cea22696ea2110849e497f5eb2bfcd31e",
	name: "resumeSearchFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => resumeSearchFn.__executeServer(opts));
var resumeSearchFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((q) => q).handler(resumeSearchFn_createServerFn_handler, ({ context, data }) => searchResumes(context.userId, data || ""));
var saveJobCategoryFn_createServerFn_handler = createServerRpc({
	id: "a31d4b0073c24e2ff01677061b832d0d7f2801ab492c285a32087ab9fdece212",
	name: "saveJobCategoryFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveJobCategoryFn.__executeServer(opts));
var saveJobCategoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveJobCategoryFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	const role = String(me[0]?.role || "").toLowerCase();
	if (role !== "admin" && role !== "super_admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	return saveJobCategory(data.name, data.slug, {
		id: data.id,
		sortOrder: data.sortOrder,
		active: data.active
	});
}));
var deleteJobCategoryFn_createServerFn_handler = createServerRpc({
	id: "cc87e8f37aeafa72ba620ff2ef72d0fc15b621c3ef098d3e3668955d2bbb5373",
	name: "deleteJobCategoryFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => deleteJobCategoryFn.__executeServer(opts));
var deleteJobCategoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(deleteJobCategoryFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	const role = String(me[0]?.role || "").toLowerCase();
	if (role !== "admin" && role !== "super_admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	const { deleteJobCategory } = await import("./jobs-BJcRC7sp.js");
	return deleteJobCategory(data.id);
}));
var setJobCategoryActiveFn_createServerFn_handler = createServerRpc({
	id: "3e299d6b12d295dadabaea3bb61580daab6149da1d161e11412e2c8a3557b9a2",
	name: "setJobCategoryActiveFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => setJobCategoryActiveFn.__executeServer(opts));
var setJobCategoryActiveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(setJobCategoryActiveFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	const role = String(me[0]?.role || "").toLowerCase();
	if (role !== "admin" && role !== "super_admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	const { setJobCategoryActive } = await import("./jobs-BJcRC7sp.js");
	return setJobCategoryActive(data.id, data.active);
}));
var saveJobCityFn_createServerFn_handler = createServerRpc({
	id: "250b0050782778aa321c34b6d618230419a85e115dd08d786b569ef485d28bef",
	name: "saveJobCityFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveJobCityFn.__executeServer(opts));
var saveJobCityFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveJobCityFn_createServerFn_handler, ({ context, data }) => guard(async () => {
	const me = await (await (await import("./db-DOpDkRS7.js").then((n) => n.t)).getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(me[0]?.role) !== "admin") throw new (await (import("./store.server-Dkd3lNZw.js"))).DeskError("Admins only.");
	return saveJobCity(data.name, data.country);
}));
var countryStatsFn_createServerFn_handler = createServerRpc({
	id: "e9d20e5648a48b058a40a7a3ae10ac521beef7d8f0cd8d5ea1d69e6c6d71a62e",
	name: "countryStatsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => countryStatsFn.__executeServer(opts));
var countryStatsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(countryStatsFn_createServerFn_handler, async ({ context }) => {
	const { countryStats } = await import("./store.server-Dkd3lNZw.js");
	return countryStats();
});
var saveCountryFn_createServerFn_handler = createServerRpc({
	id: "22e42ab01cb919704fedd66f3b6430b0b9fdfb32bfc6549d26f5cb17695d7454",
	name: "saveCountryFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => saveCountryFn.__executeServer(opts));
var saveCountryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveCountryFn_createServerFn_handler, async ({ context, data }) => {
	const { saveCountry } = await import("./store.server-Dkd3lNZw.js");
	await saveCountry(context.userId, data.countryCode, data.countryName);
	return { ok: true };
});
var adminSiteSnapshotFn_createServerFn_handler = createServerRpc({
	id: "5589055a206ca60738d7d6b9b65106a4f4c55f7ed14d6654eb8d99ce71bbd90c",
	name: "adminSiteSnapshotFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => adminSiteSnapshotFn.__executeServer(opts));
var adminSiteSnapshotFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminSiteSnapshotFn_createServerFn_handler, async ({ context }) => {
	String(context.role || "");
	return adminSiteSnapshot();
});
var adminListPostsFn_createServerFn_handler = createServerRpc({
	id: "7c00da61262ec12d5a2d8b72b5597593cb9f2f2c66bd91d49bc796b36df3a1e8",
	name: "adminListPostsFn",
	filename: "src/lib/news/api-functions.ts"
}, (opts) => adminListPostsFn.__executeServer(opts));
var adminListPostsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminListPostsFn_createServerFn_handler, async ({ data }) => adminListPosts(data || {}));
//#endregion
export { activatePremiumFn_createServerFn_handler, adminJobsFn_createServerFn_handler, adminListPostsFn_createServerFn_handler, adminSiteSnapshotFn_createServerFn_handler, adminSocialLinksFn_createServerFn_handler, adsFn_createServerFn_handler, affiliateLinksFn_createServerFn_handler, analyticsFn_createServerFn_handler, anonViewFn_createServerFn_handler, applicationFn_createServerFn_handler, applyFn_createServerFn_handler, applyJobFn_createServerFn_handler, authedViewFn_createServerFn_handler, bioFn_createServerFn_handler, bookmarksFn_createServerFn_handler, claimsFn_createServerFn_handler, commentFn_createServerFn_handler, companyApplicationsFn_createServerFn_handler, companyProfileFn_createServerFn_handler, competitionsFn_createServerFn_handler, countryStatsFn_createServerFn_handler, createCompetitionFn_createServerFn_handler, deleteAffiliateLinkFn_createServerFn_handler, deleteJobCategoryFn_createServerFn_handler, deleteSocialLinkFn_createServerFn_handler, ensureProfileFn_createServerFn_handler, enterCompetitionFn_createServerFn_handler, extraSettingsFn_createServerFn_handler, featureFn_createServerFn_handler, fraudFlagsFn_createServerFn_handler, getHome_createServerFn_handler, getPage_createServerFn_handler, getSearch_createServerFn_handler, getSection_createServerFn_handler, getSitemap_createServerFn_handler, getStory_createServerFn_handler, getWriter_createServerFn_handler, hideCommentFn_createServerFn_handler, interviewsFn_createServerFn_handler, inviteFn_createServerFn_handler, jobBySlugFn_createServerFn_handler, jobMetaFn_createServerFn_handler, jobsSearchFn_createServerFn_handler, loadAuthorDashboardFn_createServerFn_handler, loadDeskFn_createServerFn_handler, maintenanceAdminAccessFn_createServerFn_handler, maintenanceFn_createServerFn_handler, maintenanceStatusFn_createServerFn_handler, markPremiumFn_createServerFn_handler, memberFn_createServerFn_handler, messageFn_createServerFn_handler, myApplicationsFn_createServerFn_handler, myJobsFn_createServerFn_handler, myLikeFn_createServerFn_handler, notificationsFn_createServerFn_handler, pagesFn_createServerFn_handler, paidViewFn_createServerFn_handler, paymentFn_createServerFn_handler, payrollFn_createServerFn_handler, premiumSettingsFn_createServerFn_handler, promoteFn_createServerFn_handler, ratesFn_createServerFn_handler, recordVisitFn_createServerFn_handler, replyFn_createServerFn_handler, resolveClaimFn_createServerFn_handler, resumeSearchFn_createServerFn_handler, reviewFn_createServerFn_handler, safeUpdateFn_createServerFn_handler, saveAffiliateLinkFn_createServerFn_handler, saveCountryCpmFn_createServerFn_handler, saveCountryFn_createServerFn_handler, saveExtraSettingsFn_createServerFn_handler, saveJobCategoryFn_createServerFn_handler, saveJobCityFn_createServerFn_handler, saveJobFn_createServerFn_handler, savePremiumSettingsFn_createServerFn_handler, saveSocialLinkFn_createServerFn_handler, saveStoryFn_createServerFn_handler, saveWithdrawalMethodFn_createServerFn_handler, scheduleInterviewFn_createServerFn_handler, searchClaimFn_createServerFn_handler, securityEventsFn_createServerFn_handler, seekerProfileFn_createServerFn_handler, setAppStatusFn_createServerFn_handler, setEarningsDisabledFn_createServerFn_handler, setJobCategoryActiveFn_createServerFn_handler, setPayoutStatusFn_createServerFn_handler, settleNoteFn_createServerFn_handler, shareFn_createServerFn_handler, socialLinksFn_createServerFn_handler, subscribeFn_createServerFn_handler, subscriberFn_createServerFn_handler, systemHealthFn_createServerFn_handler, toggleBookmarkFn_createServerFn_handler, toggleCompetitionFn_createServerFn_handler, toggleFollowFn_createServerFn_handler, toggleLikeFn_createServerFn_handler, withdrawalMethodsFn_createServerFn_handler };

//# sourceMappingURL=api-functions-Bt14D8gg.js.map