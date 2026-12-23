import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-CBaIh_i5.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/varient-parity.ts?tss-serverfn-split
/**
* Varient parity features: quizzes, events, galleries, audio, widgets,
* nav builder, badges, email blacklist, author applications, pay-per-post,
* bulk CSV import, AI writer scaffold, Google News feed, i18n helpers.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function slugify(s) {
	return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 120) || "item";
}
function mapQuiz(r) {
	let questions = [];
	let results = [];
	try {
		questions = typeof r.questions_json === "string" ? JSON.parse(r.questions_json) : r.questions_json || [];
	} catch {
		questions = [];
	}
	try {
		results = typeof r.results_json === "string" ? JSON.parse(r.results_json) : r.results_json || [];
	} catch {
		results = [];
	}
	return {
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		description: text(r.description),
		quizType: text(r.quiz_type) === "personality" ? "personality" : "trivia",
		questions,
		results,
		coverImage: text(r.cover_image),
		status: text(r.status),
		authorId: text(r.author_id),
		views: num(r.views),
		plays: num(r.plays),
		publishedAt: text(r.published_at)
	};
}
async function listQuizzes(publishedOnly = true) {
	const sql = await getSql();
	return (publishedOnly ? await sql`select * from quizzes where status = 'published' order by published_at desc nulls last limit 50` : await sql`select * from quizzes order by created_at desc limit 100`).map((r) => mapQuiz(r));
}
async function getQuizBySlug(slug) {
	const rows = await (await getSql())`select * from quizzes where slug = ${slug} limit 1`;
	if (!rows[0]) return null;
	return mapQuiz(rows[0]);
}
async function saveQuiz(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	const title = input.title.trim().slice(0, 200);
	if (title.length < 3) throw new Error("Quiz title too short.");
	let slug = (input.slug || slugify(title)).slice(0, 120);
	if ((await sql`select id from quizzes where slug = ${slug} and id <> ${id} limit 1`)[0]) slug = `${slug}-${id.slice(0, 6)}`;
	const publishedAt = input.status === "published" ? (/* @__PURE__ */ new Date()).toISOString() : null;
	await sql`
    insert into quizzes (id, title, slug, description, quiz_type, questions_json, results_json, cover_image, status, author_id, published_at)
    values (
      ${id}, ${title}, ${slug}, ${input.description.slice(0, 2e3)}, ${input.quizType},
      ${JSON.stringify(input.questions || [])}::jsonb,
      ${JSON.stringify(input.results || [])}::jsonb,
      ${(input.coverImage || "").slice(0, 500)}, ${input.status}, ${input.authorId || null},
      ${publishedAt}
    )
    on conflict (id) do update set
      title = excluded.title,
      slug = excluded.slug,
      description = excluded.description,
      quiz_type = excluded.quiz_type,
      questions_json = excluded.questions_json,
      results_json = excluded.results_json,
      cover_image = excluded.cover_image,
      status = excluded.status,
      published_at = coalesce(quizzes.published_at, excluded.published_at)
  `;
	return {
		id,
		slug
	};
}
async function submitQuizAttempt(input) {
	const quiz = await (async () => {
		const rows = await (await getSql())`select * from quizzes where id = ${input.quizId} limit 1`;
		return rows[0] ? mapQuiz(rows[0]) : null;
	})();
	if (!quiz || quiz.status !== "published") throw new Error("Quiz not found.");
	let score = 0;
	let resultId = "";
	if (quiz.quizType === "trivia") {
		for (const q of quiz.questions) {
			const chosen = input.answers[q.id];
			const correct = q.options.find((o) => o.correct);
			if (correct && chosen === correct.id) score += 1;
		}
		const total = quiz.questions.length || 1;
		const pct = Math.round(score / total * 100);
		resultId = quiz.results.find((r) => (r.minScore ?? 0) <= pct && pct <= (r.maxScore ?? 100))?.id || "";
	} else {
		const traitScores = {};
		for (const q of quiz.questions) {
			const chosen = input.answers[q.id];
			const opt = q.options.find((o) => o.id === chosen);
			if (opt?.scores) for (const [trait, n] of Object.entries(opt.scores)) traitScores[trait] = (traitScores[trait] || 0) + Number(n || 0);
		}
		let best = "";
		let bestN = -Infinity;
		for (const [t, n] of Object.entries(traitScores)) if (n > bestN) {
			bestN = n;
			best = t;
		}
		score = bestN;
		resultId = (quiz.results.find((r) => r.trait === best) || quiz.results[0])?.id || "";
	}
	const sql = await getSql();
	await sql`
    insert into quiz_attempts (id, quiz_id, voter_key, answers_json, score, result_id)
    values (${crypto.randomUUID()}, ${input.quizId}, ${input.voterKey.slice(0, 120)}, ${JSON.stringify(input.answers)}::jsonb, ${score}, ${resultId})
  `;
	await sql`update quizzes set plays = plays + 1 where id = ${input.quizId}`;
	const result = quiz.results.find((r) => r.id === resultId) || null;
	return {
		score,
		resultId,
		result,
		totalQuestions: quiz.questions.length
	};
}
function mapEvent(r) {
	return {
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		description: text(r.description),
		body: text(r.body),
		coverImage: text(r.cover_image),
		locationName: text(r.location_name),
		locationAddress: text(r.location_address),
		latitude: r.latitude != null ? num(r.latitude) : null,
		longitude: r.longitude != null ? num(r.longitude) : null,
		startsAt: text(r.starts_at),
		endsAt: text(r.ends_at),
		registrationUrl: text(r.registration_url),
		registrationLabel: text(r.registration_label) || "Register",
		isOnline: flag(r.is_online),
		status: text(r.status),
		authorId: text(r.author_id),
		publishedAt: text(r.published_at)
	};
}
async function listEvents(publishedOnly = true) {
	const sql = await getSql();
	return (publishedOnly ? await sql`select * from events where status = 'published' order by starts_at asc limit 50` : await sql`select * from events order by starts_at desc limit 100`).map((r) => mapEvent(r));
}
async function getEventBySlug(slug) {
	const rows = await (await getSql())`select * from events where slug = ${slug} limit 1`;
	if (!rows[0]) return null;
	return mapEvent(rows[0]);
}
async function saveEvent(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	const title = input.title.trim().slice(0, 200);
	if (title.length < 3) throw new Error("Event title too short.");
	let slug = (input.slug || slugify(title)).slice(0, 120);
	if ((await sql`select id from events where slug = ${slug} and id <> ${id} limit 1`)[0]) slug = `${slug}-${id.slice(0, 6)}`;
	const publishedAt = input.status === "published" ? (/* @__PURE__ */ new Date()).toISOString() : null;
	await sql`
    insert into events (
      id, title, slug, description, body, cover_image, location_name, location_address,
      latitude, longitude, starts_at, ends_at, registration_url, registration_label,
      is_online, status, author_id, published_at
    ) values (
      ${id}, ${title}, ${slug}, ${(input.description || "").slice(0, 2e3)}, ${(input.body || "").slice(0, 5e4)},
      ${(input.coverImage || "").slice(0, 500)}, ${(input.locationName || "").slice(0, 200)},
      ${(input.locationAddress || "").slice(0, 400)},
      ${input.latitude ?? null}, ${input.longitude ?? null},
      ${input.startsAt}, ${input.endsAt || null},
      ${(input.registrationUrl || "").slice(0, 500)}, ${(input.registrationLabel || "Register").slice(0, 80)},
      ${Boolean(input.isOnline)}, ${input.status || "draft"}, ${input.authorId || null}, ${publishedAt}
    )
    on conflict (id) do update set
      title = excluded.title, slug = excluded.slug, description = excluded.description,
      body = excluded.body, cover_image = excluded.cover_image,
      location_name = excluded.location_name, location_address = excluded.location_address,
      latitude = excluded.latitude, longitude = excluded.longitude,
      starts_at = excluded.starts_at, ends_at = excluded.ends_at,
      registration_url = excluded.registration_url, registration_label = excluded.registration_label,
      is_online = excluded.is_online, status = excluded.status,
      published_at = coalesce(events.published_at, excluded.published_at)
  `;
	return {
		id,
		slug
	};
}
async function listGalleries(publishedOnly = true) {
	const sql = await getSql();
	return (publishedOnly ? await sql`select * from galleries where status = 'published' order by published_at desc nulls last limit 50` : await sql`select * from galleries order by created_at desc limit 100`).map((r) => ({
		id: text(r.id),
		title: text(r.title),
		slug: text(r.slug),
		description: text(r.description),
		coverImage: text(r.cover_image),
		status: text(r.status),
		authorId: text(r.author_id),
		publishedAt: text(r.published_at),
		items: []
	}));
}
async function getGalleryBySlug(slug) {
	const sql = await getSql();
	const rows = await sql`select * from galleries where slug = ${slug} limit 1`;
	if (!rows[0]) return null;
	const g = rows[0];
	const items = await sql`
    select * from gallery_items where gallery_id = ${text(g.id)} order by sort_order asc, created_at asc
  `;
	return {
		id: text(g.id),
		title: text(g.title),
		slug: text(g.slug),
		description: text(g.description),
		coverImage: text(g.cover_image),
		status: text(g.status),
		authorId: text(g.author_id),
		publishedAt: text(g.published_at),
		items: items.map((it) => ({
			id: text(it.id),
			imageUrl: text(it.image_url),
			caption: text(it.caption),
			altText: text(it.alt_text),
			sortOrder: num(it.sort_order)
		}))
	};
}
async function saveGallery(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	const title = input.title.trim().slice(0, 200);
	if (title.length < 2) throw new Error("Gallery title too short.");
	let slug = (input.slug || slugify(title)).slice(0, 120);
	if ((await sql`select id from galleries where slug = ${slug} and id <> ${id} limit 1`)[0]) slug = `${slug}-${id.slice(0, 6)}`;
	const publishedAt = input.status === "published" ? (/* @__PURE__ */ new Date()).toISOString() : null;
	await sql`
    insert into galleries (id, title, slug, description, cover_image, status, author_id, published_at)
    values (
      ${id}, ${title}, ${slug}, ${(input.description || "").slice(0, 2e3)},
      ${(input.coverImage || "").slice(0, 500)}, ${input.status || "draft"},
      ${input.authorId || null}, ${publishedAt}
    )
    on conflict (id) do update set
      title = excluded.title, slug = excluded.slug, description = excluded.description,
      cover_image = excluded.cover_image, status = excluded.status,
      published_at = coalesce(galleries.published_at, excluded.published_at)
  `;
	if (input.items) {
		await sql`delete from gallery_items where gallery_id = ${id}`;
		let order = 0;
		for (const it of input.items) {
			if (!it.imageUrl?.trim()) continue;
			await sql`
        insert into gallery_items (id, gallery_id, image_url, caption, alt_text, sort_order)
        values (
          ${it.id || crypto.randomUUID()}, ${id}, ${it.imageUrl.slice(0, 500)},
          ${(it.caption || "").slice(0, 500)}, ${(it.altText || "").slice(0, 200)}, ${it.sortOrder ?? order}
        )
      `;
			order += 1;
		}
	}
	return {
		id,
		slug
	};
}
async function listWidgets(placement) {
	const sql = await getSql();
	return (placement ? await sql`select * from site_widgets where active = true and placement = ${placement} order by sort_order asc` : await sql`select * from site_widgets order by placement, sort_order asc`).map((r) => {
		let config = {};
		try {
			config = typeof r.config_json === "string" ? JSON.parse(r.config_json) : r.config_json || {};
		} catch {
			config = {};
		}
		return {
			id: text(r.id),
			title: text(r.title),
			widgetType: text(r.widget_type),
			htmlContent: text(r.html_content),
			config,
			placement: text(r.placement),
			sortOrder: num(r.sort_order),
			active: flag(r.active)
		};
	});
}
async function saveWidget(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	await sql`
    insert into site_widgets (id, title, widget_type, html_content, config_json, placement, sort_order, active)
    values (
      ${id}, ${(input.title || "").slice(0, 120)}, ${input.widgetType || "html"},
      ${input.htmlContent || ""}, ${JSON.stringify(input.config || {})}::jsonb,
      ${input.placement || "sidebar"}, ${input.sortOrder ?? 0}, ${input.active !== false}
    )
    on conflict (id) do update set
      title = excluded.title, widget_type = excluded.widget_type,
      html_content = excluded.html_content, config_json = excluded.config_json,
      placement = excluded.placement, sort_order = excluded.sort_order, active = excluded.active
  `;
	return id;
}
async function deleteWidget(id) {
	await (await getSql())`delete from site_widgets where id = ${id}`;
}
async function listNavItems() {
	return (await (await getSql())`select * from nav_items where active = true order by sort_order asc`).map((r) => ({
		id: text(r.id),
		label: text(r.label),
		href: text(r.href),
		parentId: text(r.parent_id),
		sortOrder: num(r.sort_order),
		openNewTab: flag(r.open_new_tab),
		isMega: flag(r.is_mega),
		megaHtml: text(r.mega_html),
		active: flag(r.active)
	}));
}
async function saveNavItem(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	await sql`
    insert into nav_items (id, label, href, parent_id, sort_order, open_new_tab, is_mega, mega_html, active)
    values (
      ${id}, ${input.label.slice(0, 80)}, ${(input.href || "").slice(0, 500)},
      ${input.parentId || null}, ${input.sortOrder ?? 0},
      ${Boolean(input.openNewTab)}, ${Boolean(input.isMega)},
      ${input.megaHtml || ""}, ${input.active !== false}
    )
    on conflict (id) do update set
      label = excluded.label, href = excluded.href, parent_id = excluded.parent_id,
      sort_order = excluded.sort_order, open_new_tab = excluded.open_new_tab,
      is_mega = excluded.is_mega, mega_html = excluded.mega_html, active = excluded.active
  `;
	return id;
}
async function listBadges() {
	return (await (await getSql())`select * from badges where active = true order by name`).map((r) => ({
		id: text(r.id),
		name: text(r.name),
		description: text(r.description),
		icon: text(r.icon),
		color: text(r.color),
		roleMatch: text(r.role_match),
		planMatch: text(r.plan_match),
		active: flag(r.active)
	}));
}
async function saveBadge(input) {
	const sql = await getSql();
	const id = input.id || crypto.randomUUID();
	await sql`
    insert into badges (id, name, description, icon, color, role_match, plan_match, active)
    values (
      ${id}, ${input.name.slice(0, 80)}, ${(input.description || "").slice(0, 300)},
      ${(input.icon || "★").slice(0, 16)}, ${(input.color || "#8B0000").slice(0, 20)},
      ${(input.roleMatch || "").slice(0, 40)}, ${(input.planMatch || "").slice(0, 40)},
      ${input.active !== false}
    )
    on conflict (id) do update set
      name = excluded.name, description = excluded.description, icon = excluded.icon,
      color = excluded.color, role_match = excluded.role_match, plan_match = excluded.plan_match,
      active = excluded.active
  `;
	return id;
}
async function listEmailBlacklist() {
	return (await (await getSql())`select * from email_blacklist order by created_at desc limit 500`).map((r) => ({
		id: text(r.id),
		emailOrDomain: text(r.email_or_domain),
		reason: text(r.reason),
		createdAt: text(r.created_at)
	}));
}
async function addEmailBlacklist(emailOrDomain, reason = "", createdBy) {
	const sql = await getSql();
	const val = emailOrDomain.trim().toLowerCase().slice(0, 200);
	if (!val) throw new Error("Email or domain required.");
	const id = crypto.randomUUID();
	await sql`
    insert into email_blacklist (id, email_or_domain, reason, created_by)
    values (${id}, ${val}, ${reason.slice(0, 300)}, ${createdBy || null})
    on conflict (email_or_domain) do update set reason = excluded.reason
  `;
	return id;
}
async function submitAuthorApplication(input) {
	const sql = await getSql();
	if ((await sql`
    select id from author_applications
    where user_id = ${input.userId} and status in ('pending','soft_rejected')
    limit 1
  `)[0]) throw new Error("You already have an open application.");
	const id = crypto.randomUUID();
	await sql`
    insert into author_applications (id, user_id, display_name, bio, samples_url, topics, status)
    values (
      ${id}, ${input.userId}, ${input.displayName.slice(0, 120)},
      ${input.bio.slice(0, 2e3)}, ${(input.samplesUrl || "").slice(0, 500)},
      ${(input.topics || "").slice(0, 300)}, 'pending'
    )
  `;
	return id;
}
async function listAuthorApplications(status) {
	const sql = await getSql();
	return (status ? await sql`select * from author_applications where status = ${status} order by created_at desc limit 100` : await sql`select * from author_applications order by created_at desc limit 100`).map((r) => ({
		id: text(r.id),
		userId: text(r.user_id),
		displayName: text(r.display_name),
		bio: text(r.bio),
		samplesUrl: text(r.samples_url),
		topics: text(r.topics),
		status: text(r.status),
		adminNote: text(r.admin_note),
		reviewedBy: text(r.reviewed_by),
		reviewedAt: text(r.reviewed_at),
		createdAt: text(r.created_at)
	}));
}
async function reviewAuthorApplication(input) {
	const sql = await getSql();
	const rows = await sql`select * from author_applications where id = ${input.id} limit 1`;
	if (!rows[0]) throw new Error("Application not found.");
	const app = rows[0];
	await sql`
    update author_applications set
      status = ${input.status},
      admin_note = ${(input.adminNote || "").slice(0, 1e3)},
      reviewed_by = ${input.reviewedBy || null},
      reviewed_at = now(),
      updated_at = now()
    where id = ${input.id}
  `;
	if (input.status === "approved") {
		const userId = text(app.user_id);
		try {
			await sql`update profiles set role = 'author' where user_id = ${userId} and role in ('subscriber','member','user')`;
		} catch {
			try {
				await sql`update profiles set role = 'author' where id = ${userId}`;
			} catch {}
		}
	}
	return true;
}
async function recordPostPurchase(input) {
	const sql = await getSql();
	const id = crypto.randomUUID();
	await sql`
    insert into post_purchases (id, article_id, user_id, amount, currency, provider, provider_ref, status)
    values (
      ${id}, ${input.articleId}, ${input.userId}, ${input.amount},
      ${input.currency || "KES"}, ${input.provider || "manual"},
      ${input.providerRef || ""}, 'completed'
    )
    on conflict (article_id, user_id) do update set status = 'completed', amount = excluded.amount
  `;
	return id;
}
async function bulkImportArticles(csvText, createdBy) {
	const sql = await getSql();
	const lines = csvText.split(/\r?\n/).filter((l) => l.trim());
	if (lines.length < 2) throw new Error("CSV needs a header row and at least one data row.");
	const header = lines[0].split(",").map((h) => h.trim().toLowerCase().replace(/^"|"$/g, ""));
	const idx = (name) => header.indexOf(name);
	const titleI = idx("title");
	const bodyI = idx("body");
	const categoryI = idx("category");
	const dekI = idx("dek");
	const tagsI = idx("tags");
	if (titleI < 0 || bodyI < 0) throw new Error("CSV must include title and body columns.");
	const errors = [];
	let success = 0;
	const jobId = crypto.randomUUID();
	for (let i = 1; i < lines.length; i++) {
		const cols = parseCsvLine(lines[i]);
		const title = (cols[titleI] || "").trim();
		const body = (cols[bodyI] || "").trim();
		if (!title || !body) {
			errors.push(`Row ${i + 1}: missing title or body`);
			continue;
		}
		try {
			const id = crypto.randomUUID();
			const slug = `${slugify(title)}-${id.slice(0, 6)}`;
			const category = categoryI >= 0 ? (cols[categoryI] || "news").trim().slice(0, 80) : "news";
			const dek = dekI >= 0 ? (cols[dekI] || "").trim().slice(0, 500) : "";
			const tags = (tagsI >= 0 ? cols[tagsI] || "" : "").split(/[|;]/).map((t) => t.trim()).filter(Boolean).slice(0, 20);
			await sql`
        insert into articles (
          id, title, slug, dek, body, category, status, tags, created_at
        ) values (
          ${id}, ${title.slice(0, 200)}, ${slug}, ${dek}, ${body.slice(0, 2e5)},
          ${category}, 'draft', ${JSON.stringify(tags)}::jsonb, now()
        )
      `;
			success += 1;
		} catch (e) {
			errors.push(`Row ${i + 1}: ${e instanceof Error ? e.message : "failed"}`);
		}
	}
	await sql`
    insert into bulk_import_jobs (id, filename, total_rows, success_count, error_count, errors_json, created_by)
    values (
      ${jobId}, 'upload.csv', ${lines.length - 1}, ${success}, ${errors.length},
      ${JSON.stringify(errors.slice(0, 50))}::jsonb, ${createdBy || null}
    )
  `;
	return {
		jobId,
		success,
		errors: errors.slice(0, 20)
	};
}
function parseCsvLine(line) {
	const out = [];
	let cur = "";
	let inQ = false;
	for (let i = 0; i < line.length; i++) {
		const c = line[i];
		if (c === "\"") {
			if (inQ && line[i + 1] === "\"") {
				cur += "\"";
				i++;
			} else inQ = !inQ;
		} else if (c === "," && !inQ) {
			out.push(cur);
			cur = "";
		} else cur += c;
	}
	out.push(cur);
	return out;
}
async function generateAiDraft(input) {
	const sql = await getSql();
	let settings = {};
	try {
		settings = (await sql`select ai_openai_key, ai_gemini_key, ai_provider, ai_model from site_settings where id = 1`)[0] || {};
	} catch {}
	const provider = (input.provider || text(settings.ai_provider) || "openai").toLowerCase();
	const openaiKey = input.apiKey || text(settings.ai_openai_key) || process.env.OPENAI_API_KEY || "";
	const geminiKey = text(settings.ai_gemini_key) || process.env.GEMINI_API_KEY || "";
	const model = input.model || text(settings.ai_model) || "gpt-4o-mini";
	const mode = input.mode || "draft";
	const system = mode === "rewrite" ? "Rewrite the following news content for clarity and neutrality. Keep facts. Return markdown only." : mode === "expand" ? "Expand the following outline into a full news article in markdown." : mode === "headline" ? "Suggest 5 concise news headlines. Return as a markdown list." : "You are a professional news editor. Write a clear, neutral article in markdown based on the prompt.";
	if (provider === "gemini" && geminiKey) {
		const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`;
		const res = await fetch(url, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ contents: [{ parts: [{ text: `${system}\n\n${input.prompt.slice(0, 8e3)}` }] }] })
		});
		if (!res.ok) throw new Error(`Gemini error ${res.status}`);
		return {
			text: (await res.json()).candidates?.[0]?.content?.parts?.[0]?.text || "",
			provider: "gemini"
		};
	}
	if (!openaiKey) throw new Error("No AI API key configured. Set OpenAI or Gemini key in LedgerlinePress → Settings → AI Writer.");
	const res = await fetch("https://api.openai.com/v1/chat/completions", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${openaiKey}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			model,
			messages: [{
				role: "system",
				content: system
			}, {
				role: "user",
				content: input.prompt.slice(0, 8e3)
			}],
			temperature: .7,
			max_tokens: 2e3
		})
	});
	if (!res.ok) {
		const err = await res.text();
		throw new Error(`OpenAI error ${res.status}: ${err.slice(0, 200)}`);
	}
	return {
		text: (await res.json()).choices?.[0]?.message?.content || "",
		provider: "openai"
	};
}
var listQuizzesFn_createServerFn_handler = createServerRpc({
	id: "eef0d88a6a793cd7ad49ab74341f7144ffc6cd38b3d87acebf37931ffedcc076",
	name: "listQuizzesFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => listQuizzesFn.__executeServer(opts));
var listQuizzesFn = createServerFn({ method: "GET" }).validator((all) => Boolean(all)).handler(listQuizzesFn_createServerFn_handler, ({ data }) => listQuizzes(!data));
var getQuizFn_createServerFn_handler = createServerRpc({
	id: "3e2447c47f91d9736a0a9d0636b9c38ff4a3a76a8efebca4b7d37aae81a863aa",
	name: "getQuizFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => getQuizFn.__executeServer(opts));
var getQuizFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(getQuizFn_createServerFn_handler, ({ data }) => getQuizBySlug(data));
var saveQuizFn_createServerFn_handler = createServerRpc({
	id: "b4a79f0933474d286b983efcc13663272224ab6473e3bf6ba2d20d97f67091b0",
	name: "saveQuizFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => saveQuizFn.__executeServer(opts));
var saveQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveQuizFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			...await saveQuiz(data)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var submitQuizFn_createServerFn_handler = createServerRpc({
	id: "9c7d1aa02f8e65a82c968de1331ecc89ea096bb4fe6f321beb2705f69e63a66f",
	name: "submitQuizFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => submitQuizFn.__executeServer(opts));
var submitQuizFn = createServerFn({ method: "POST" }).validator((input) => input).handler(submitQuizFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			...await submitQuizAttempt(data)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var listEventsFn_createServerFn_handler = createServerRpc({
	id: "a67f26000e2faae40e0b41e54b4fd5ac7dec6f0a98524f1972f7adaae36ea49a",
	name: "listEventsFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => listEventsFn.__executeServer(opts));
var listEventsFn = createServerFn({ method: "GET" }).validator((all) => Boolean(all)).handler(listEventsFn_createServerFn_handler, ({ data }) => listEvents(!data));
var getEventFn_createServerFn_handler = createServerRpc({
	id: "ea4ff7c7f3089a9cdbf36e963a403af8b6a2df355d46440d9de464af1502e360",
	name: "getEventFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => getEventFn.__executeServer(opts));
var getEventFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(getEventFn_createServerFn_handler, ({ data }) => getEventBySlug(data));
var saveEventFn_createServerFn_handler = createServerRpc({
	id: "400734144d75a3144c50700fd26cee5f7d0dfeb0f738891754805a0171d473e4",
	name: "saveEventFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => saveEventFn.__executeServer(opts));
var saveEventFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveEventFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			...await saveEvent(data)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var listGalleriesFn_createServerFn_handler = createServerRpc({
	id: "498659345f0a9f57412f598848a52c768b3520847cc0332faa98182021eb7467",
	name: "listGalleriesFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => listGalleriesFn.__executeServer(opts));
var listGalleriesFn = createServerFn({ method: "GET" }).validator((all) => Boolean(all)).handler(listGalleriesFn_createServerFn_handler, ({ data }) => listGalleries(!data));
var getGalleryFn_createServerFn_handler = createServerRpc({
	id: "20fc43f5f55d1b2c1d12369f5929a8a9dda043e0c05825b484f6152924a4326c",
	name: "getGalleryFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => getGalleryFn.__executeServer(opts));
var getGalleryFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(getGalleryFn_createServerFn_handler, ({ data }) => getGalleryBySlug(data));
var saveGalleryFn_createServerFn_handler = createServerRpc({
	id: "413f8934b762a95ca612a6284d0ff0ecc8d8b73fdcf703584024c1c4ec318c3e",
	name: "saveGalleryFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => saveGalleryFn.__executeServer(opts));
var saveGalleryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveGalleryFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			...await saveGallery(data)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var listWidgetsFn_createServerFn_handler = createServerRpc({
	id: "fe6c559194718264f4086d554bfa9f064c55e100c11a83df434d85b3b296bd28",
	name: "listWidgetsFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => listWidgetsFn.__executeServer(opts));
var listWidgetsFn = createServerFn({ method: "GET" }).validator((placement) => placement || "").handler(listWidgetsFn_createServerFn_handler, ({ data }) => listWidgets(data || void 0));
var saveWidgetFn_createServerFn_handler = createServerRpc({
	id: "d935c18d0c7ffa11f8ea93a1a4b0eb40d92dcf09c478f065a387579e384ade05",
	name: "saveWidgetFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => saveWidgetFn.__executeServer(opts));
var saveWidgetFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveWidgetFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			id: await saveWidget(data)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var deleteWidgetFn_createServerFn_handler = createServerRpc({
	id: "2e3a7146ce5fdff1c79c83ac4b12206ed31775b0b33356dd7b752c347ed133b6",
	name: "deleteWidgetFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => deleteWidgetFn.__executeServer(opts));
var deleteWidgetFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => id).handler(deleteWidgetFn_createServerFn_handler, async ({ data }) => {
	await deleteWidget(data);
	return { ok: true };
});
var listNavFn_createServerFn_handler = createServerRpc({
	id: "24e2b589283ad573dd7e36a45648a8f9ca58e3650a877b805514d880ad81bc43",
	name: "listNavFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => listNavFn.__executeServer(opts));
var listNavFn = createServerFn({ method: "GET" }).handler(listNavFn_createServerFn_handler, () => listNavItems());
var saveNavFn_createServerFn_handler = createServerRpc({
	id: "3749a304c4ab6c8cb936c9495b257b141973b026a3914ede68cf58d2a4d65462",
	name: "saveNavFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => saveNavFn.__executeServer(opts));
var saveNavFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveNavFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			id: await saveNavItem(data)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var bulkImportFn_createServerFn_handler = createServerRpc({
	id: "ac087d29a4c35bc7c2dcfc99ce584a198160cffda09f0e4f66a694174d5bba5d",
	name: "bulkImportFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => bulkImportFn.__executeServer(opts));
var bulkImportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(bulkImportFn_createServerFn_handler, async ({ data, context }) => {
	try {
		const userId = context?.userId;
		return {
			ok: true,
			...await bulkImportArticles(data.csv, userId)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Import failed"
		};
	}
});
var aiDraftFn_createServerFn_handler = createServerRpc({
	id: "d340d49a4223f8d2596d3f2e36025945ec60af9b7d73d899120b3a34c2a2f468",
	name: "aiDraftFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => aiDraftFn.__executeServer(opts));
var aiDraftFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(aiDraftFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			...await generateAiDraft(data)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "AI failed"
		};
	}
});
var listAuthorAppsFn_createServerFn_handler = createServerRpc({
	id: "d80cf2c6a2dfee8628efcbb2a7c132f424e72bc681cfbb18339bbd81b230b3bd",
	name: "listAuthorAppsFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => listAuthorAppsFn.__executeServer(opts));
var listAuthorAppsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listAuthorAppsFn_createServerFn_handler, () => listAuthorApplications());
var submitAuthorAppFn_createServerFn_handler = createServerRpc({
	id: "92e61ad8cc9c8e3e933e8504f8f240645d6715d24b9702e41b4ef019965f8181",
	name: "submitAuthorAppFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => submitAuthorAppFn.__executeServer(opts));
var submitAuthorAppFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(submitAuthorAppFn_createServerFn_handler, async ({ data, context }) => {
	try {
		const userId = context?.userId;
		if (!userId) return {
			ok: false,
			error: "Sign in required."
		};
		return {
			ok: true,
			id: await submitAuthorApplication({
				...data,
				userId
			})
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var reviewAuthorAppFn_createServerFn_handler = createServerRpc({
	id: "ae8aceb33ccf79f8008610e0c24ea9201b5471ed278ede255621bc7a4bc7ed85",
	name: "reviewAuthorAppFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => reviewAuthorAppFn.__executeServer(opts));
var reviewAuthorAppFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(reviewAuthorAppFn_createServerFn_handler, async ({ data, context }) => {
	try {
		const userId = context?.userId;
		await reviewAuthorApplication({
			...data,
			reviewedBy: userId
		});
		return { ok: true };
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var listBlacklistFn_createServerFn_handler = createServerRpc({
	id: "7d593068a2bc2cd9bd1685dab7273072fa743ac541ced1119bb21a865b2699c0",
	name: "listBlacklistFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => listBlacklistFn.__executeServer(opts));
var listBlacklistFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listBlacklistFn_createServerFn_handler, () => listEmailBlacklist());
var addBlacklistFn_createServerFn_handler = createServerRpc({
	id: "a7b2f6fa3935cbc9104b773dc54cd8b71d40f7f34d6576ed92ebadcae414ef78",
	name: "addBlacklistFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => addBlacklistFn.__executeServer(opts));
var addBlacklistFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(addBlacklistFn_createServerFn_handler, async ({ data, context }) => {
	try {
		const userId = context?.userId;
		return {
			ok: true,
			id: await addEmailBlacklist(data.emailOrDomain, data.reason, userId)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var saveBadgeFn_createServerFn_handler = createServerRpc({
	id: "c53e625e6186b791b053a2c55c353434f0f4c6fdfa1ef1d5675f126d8cb77100",
	name: "saveBadgeFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => saveBadgeFn.__executeServer(opts));
var saveBadgeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(saveBadgeFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			id: await saveBadge(data)
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
var listBadgesFn_createServerFn_handler = createServerRpc({
	id: "22f0500bf9ce4844b5ba0561038d1d39b62c7ac25e52a277cfdbf6bc203924f8",
	name: "listBadgesFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => listBadgesFn.__executeServer(opts));
var listBadgesFn = createServerFn({ method: "GET" }).handler(listBadgesFn_createServerFn_handler, () => listBadges());
var recordPurchaseFn_createServerFn_handler = createServerRpc({
	id: "668617c31c1b440a9428ea5f90e990ea064eb56b2061982617ee15149f00a28a",
	name: "recordPurchaseFn",
	filename: "src/lib/news/varient-parity.ts"
}, (opts) => recordPurchaseFn.__executeServer(opts));
var recordPurchaseFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(recordPurchaseFn_createServerFn_handler, async ({ data, context }) => {
	try {
		const userId = context?.userId;
		if (!userId) return {
			ok: false,
			error: "Sign in required."
		};
		return {
			ok: true,
			id: await recordPostPurchase({
				...data,
				userId
			})
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Failed"
		};
	}
});
//#endregion
export { addBlacklistFn_createServerFn_handler, aiDraftFn_createServerFn_handler, bulkImportFn_createServerFn_handler, deleteWidgetFn_createServerFn_handler, getEventFn_createServerFn_handler, getGalleryFn_createServerFn_handler, getQuizFn_createServerFn_handler, listAuthorAppsFn_createServerFn_handler, listBadgesFn_createServerFn_handler, listBlacklistFn_createServerFn_handler, listEventsFn_createServerFn_handler, listGalleriesFn_createServerFn_handler, listNavFn_createServerFn_handler, listQuizzesFn_createServerFn_handler, listWidgetsFn_createServerFn_handler, recordPurchaseFn_createServerFn_handler, reviewAuthorAppFn_createServerFn_handler, saveBadgeFn_createServerFn_handler, saveEventFn_createServerFn_handler, saveGalleryFn_createServerFn_handler, saveNavFn_createServerFn_handler, saveQuizFn_createServerFn_handler, saveWidgetFn_createServerFn_handler, submitAuthorAppFn_createServerFn_handler, submitQuizFn_createServerFn_handler };

//# sourceMappingURL=varient-parity-CwyeCDSc.js.map