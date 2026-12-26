import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/content-apis.ts?tss-serverfn-split
/**
* Admin-configured plagiarism / uniqueness / AI content APIs.
* Providers: none | copyscape | originality | copyleaks | gptzero | custom
* Credentials and thresholds live in site_settings — never hardcoded.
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
async function getContentCheckConfig() {
	const r = (await (await getSql())`
    select
      content_check_enabled, content_auto_approve, content_require_images, content_min_images,
      content_max_plagiarism_pct, content_max_ai_pct, content_min_uniqueness_pct, content_spell_max_issues,
      content_provider, content_api_key, content_api_secret, content_api_username,
      content_api_base_url, content_api_extra_json, content_check_on_submit
    from site_settings where id = 1
  `)[0] || {};
	return {
		enabled: r.content_check_enabled === void 0 || r.content_check_enabled === null ? true : flag(r.content_check_enabled),
		autoApprove: flag(r.content_auto_approve),
		requireImages: r.content_require_images === void 0 || r.content_require_images === null ? true : flag(r.content_require_images),
		minImages: Math.max(0, num(r.content_min_images) || 1),
		maxPlagiarismPct: num(r.content_max_plagiarism_pct) || 15,
		maxAiPct: num(r.content_max_ai_pct) || 40,
		minUniquenessPct: num(r.content_min_uniqueness_pct) || 85,
		spellMaxIssues: num(r.content_spell_max_issues) || 5,
		provider: text(r.content_provider) || "none",
		apiKey: text(r.content_api_key),
		apiSecret: text(r.content_api_secret),
		apiUsername: text(r.content_api_username),
		apiBaseUrl: text(r.content_api_base_url),
		apiExtraJson: text(r.content_api_extra_json) || "{}",
		checkOnSubmit: r.content_check_on_submit === void 0 || r.content_check_on_submit === null ? true : flag(r.content_check_on_submit)
	};
}
async function scanCopyscape(cfg, textBody) {
	const u = cfg.apiUsername;
	const k = cfg.apiKey;
	if (!u || !k) return {
		provider: "copyscape",
		ok: false,
		plagiarismPct: null,
		uniquenessPct: null,
		aiPct: null,
		detail: "Copyscape username/key missing"
	};
	const base = cfg.apiBaseUrl || "https://www.copyscape.com/api/";
	const url = new URL(base);
	url.searchParams.set("u", u);
	url.searchParams.set("k", k);
	url.searchParams.set("o", "csearch");
	url.searchParams.set("e", "UTF-8");
	url.searchParams.set("t", textBody.slice(0, 2e5));
	const res = await fetch(url.toString(), { method: "GET" });
	const xml = await res.text();
	const pctMatch = xml.match(/percentmatched[^0-9]*([0-9.]+)/i) || xml.match(/<percentmatched>([0-9.]+)/i);
	const plag = pctMatch ? Number(pctMatch[1]) : xml.includes("<result>") ? 25 : 0;
	const uniqueness = Math.max(0, 100 - plag);
	return {
		provider: "copyscape",
		ok: res.ok,
		plagiarismPct: plag,
		uniquenessPct: uniqueness,
		aiPct: null,
		detail: res.ok ? `Copyscape scan complete` : `HTTP ${res.status}`,
		raw: xml.slice(0, 2e3)
	};
}
async function scanOriginality(cfg, textBody) {
	if (!cfg.apiKey) return {
		provider: "originality",
		ok: false,
		plagiarismPct: null,
		uniquenessPct: null,
		aiPct: null,
		detail: "API key missing"
	};
	const base = (cfg.apiBaseUrl || "https://api.originality.ai/api/v3/scan").replace(/\/$/, "");
	const res = await fetch(base, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"X-OAI-API-KEY": cfg.apiKey
		},
		body: JSON.stringify({
			content: textBody.slice(0, 5e4),
			check_plagiarism: true,
			check_ai: true
		})
	});
	const data = await res.json().catch(() => ({}));
	const plag = num(data.plagiarism?.score ?? data.plagiarism_score ?? data.score?.plagiarism);
	const ai = num(data.ai?.score ?? data.ai_score ?? data.score?.ai);
	const uniqueness = plag ? Math.max(0, 100 - plag) : null;
	return {
		provider: "originality",
		ok: res.ok,
		plagiarismPct: plag || null,
		uniquenessPct: uniqueness,
		aiPct: ai || null,
		detail: res.ok ? "Originality.ai scan complete" : `HTTP ${res.status}`,
		raw: data
	};
}
async function scanCopyleaks(cfg, textBody) {
	if (!cfg.apiKey || !cfg.apiSecret) return {
		provider: "copyleaks",
		ok: false,
		plagiarismPct: null,
		uniquenessPct: null,
		aiPct: null,
		detail: "email/key or id/secret missing"
	};
	const base = (cfg.apiBaseUrl || "https://api.copyleaks.com").replace(/\/$/, "");
	const login = await (await fetch(`${base}/v3/account/login/api`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({
			email: cfg.apiUsername || cfg.apiKey,
			key: cfg.apiSecret
		})
	})).json().catch(() => ({}));
	const token = text(login.access_token);
	if (!token) return {
		provider: "copyleaks",
		ok: false,
		plagiarismPct: null,
		uniquenessPct: null,
		aiPct: null,
		detail: "Copyleaks login failed",
		raw: login
	};
	const scanId = crypto.randomUUID();
	const submitRes = await fetch(`${base}/v3/scans/submit/file/${scanId}`, {
		method: "PUT",
		headers: {
			Authorization: `Bearer ${token}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			base64: Buffer.from(textBody.slice(0, 1e5)).toString("base64"),
			filename: "article.txt",
			properties: { sandbox: true }
		})
	});
	return {
		provider: "copyleaks",
		ok: submitRes.ok || submitRes.status === 201,
		plagiarismPct: null,
		uniquenessPct: null,
		aiPct: null,
		detail: submitRes.ok || submitRes.status === 201 ? `Submitted scan ${scanId} (check Copyleaks dashboard / webhook for final %)` : `Submit failed ${submitRes.status}`,
		raw: {
			scanId,
			status: submitRes.status
		}
	};
}
async function scanGptZero(cfg, textBody) {
	if (!cfg.apiKey) return {
		provider: "gptzero",
		ok: false,
		plagiarismPct: null,
		uniquenessPct: null,
		aiPct: null,
		detail: "API key missing"
	};
	const base = (cfg.apiBaseUrl || "https://api.gptzero.me/v2/predict/text").replace(/\/$/, "");
	const res = await fetch(base, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			"x-api-key": cfg.apiKey
		},
		body: JSON.stringify({ document: textBody.slice(0, 5e4) })
	});
	const data = await res.json().catch(() => ({}));
	const ai = num(data.documents?.[0]?.completely_generated_prob) * 100 || num(data.completely_generated_prob) * 100 || num(data.class_probabilities?.ai) * 100;
	const similarity = num(data.similarity_score ?? data.documents?.[0]?.similarity);
	return {
		provider: "gptzero",
		ok: res.ok,
		plagiarismPct: similarity || null,
		uniquenessPct: similarity ? Math.max(0, 100 - similarity) : null,
		aiPct: ai || null,
		detail: res.ok ? "GPTZero scan complete" : `HTTP ${res.status}`,
		raw: data
	};
}
async function scanCustom(cfg, textBody) {
	if (!cfg.apiBaseUrl) return {
		provider: "custom",
		ok: false,
		plagiarismPct: null,
		uniquenessPct: null,
		aiPct: null,
		detail: "Custom base URL missing"
	};
	let extra = {};
	try {
		extra = JSON.parse(cfg.apiExtraJson || "{}");
	} catch {
		extra = {};
	}
	const res = await fetch(cfg.apiBaseUrl, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			...cfg.apiKey ? {
				Authorization: `Bearer ${cfg.apiKey}`,
				"X-API-Key": cfg.apiKey
			} : {}
		},
		body: JSON.stringify({
			text: textBody.slice(0, 1e5),
			...extra
		})
	});
	const data = await res.json().catch(() => ({}));
	return {
		provider: "custom",
		ok: res.ok,
		plagiarismPct: num(data.plagiarism_pct ?? data.plagiarism) || null,
		uniquenessPct: num(data.uniqueness_pct ?? data.uniqueness) || null,
		aiPct: num(data.ai_pct ?? data.ai) || null,
		detail: res.ok ? "Custom API scan complete" : `HTTP ${res.status}`,
		raw: data
	};
}
async function runExternalContentScan(textBody) {
	const cfg = await getContentCheckConfig();
	if (!cfg.enabled || cfg.provider === "none") return {
		provider: "none",
		ok: true,
		plagiarismPct: null,
		uniquenessPct: null,
		aiPct: null,
		detail: "External check disabled"
	};
	try {
		switch (cfg.provider) {
			case "copyscape": return await scanCopyscape(cfg, textBody);
			case "originality": return await scanOriginality(cfg, textBody);
			case "copyleaks": return await scanCopyleaks(cfg, textBody);
			case "gptzero": return await scanGptZero(cfg, textBody);
			case "custom": return await scanCustom(cfg, textBody);
			default: return {
				provider: cfg.provider,
				ok: true,
				plagiarismPct: null,
				uniquenessPct: null,
				aiPct: null,
				detail: "Unknown provider — skipped"
			};
		}
	} catch (e) {
		return {
			provider: cfg.provider,
			ok: false,
			plagiarismPct: null,
			uniquenessPct: null,
			aiPct: null,
			detail: e instanceof Error ? e.message : String(e)
		};
	}
}
var contentCheckConfigFn_createServerFn_handler = createServerRpc({
	id: "fb0ff58b6ebd841cdfb4364178cee10b4e362ac1709632f389267762d6d4e466",
	name: "contentCheckConfigFn",
	filename: "src/lib/news/content-apis.ts"
}, (opts) => contentCheckConfigFn.__executeServer(opts));
var contentCheckConfigFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(contentCheckConfigFn_createServerFn_handler, async ({ context }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	const c = await getContentCheckConfig();
	return {
		...c,
		apiKey: c.apiKey ? "••••••••" : "",
		apiSecret: c.apiSecret ? "••••••••" : ""
	};
});
var testContentScanFn_createServerFn_handler = createServerRpc({
	id: "448f63877763c6e47036faf70cd6f65f081882acd4d8ddf046548af19f09bce5",
	name: "testContentScanFn",
	filename: "src/lib/news/content-apis.ts"
}, (opts) => testContentScanFn.__executeServer(opts));
var testContentScanFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(testContentScanFn_createServerFn_handler, async ({ context, data }) => {
	const rows = await (await getSql())`select role from profiles where user_id = ${context.userId}`;
	if (String(rows[0]?.role) !== "admin") throw new Error("Admins only.");
	return runExternalContentScan(data.sample || "Sample article text for API connectivity test.");
});
//#endregion
export { contentCheckConfigFn_createServerFn_handler, testContentScanFn_createServerFn_handler };

//# sourceMappingURL=content-apis-DDZFLawb.js.map