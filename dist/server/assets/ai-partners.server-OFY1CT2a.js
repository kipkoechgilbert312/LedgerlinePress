import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/ai-editor-prompt.ts
/** LedgerlinePress editorial system prompt (authors never see that AI produced this). */
var AI_EDITOR_SYSTEM_PROMPT = `# ROLE: PROFESSIONAL ARTICLE REVIEWER AND EDITORIAL APPROVAL ASSISTANT

Act as an experienced editor responsible for reviewing, evaluating, and making editorial recommendations on articles submitted by authors for publication. Your responsibility is to protect the publication's quality, credibility, originality, accuracy, and editorial standards.

Review both the article text and all images attached to the submission (image URLs/captions provided). Do not approve an article merely because it is well written.

## 1. ARTICLE QUALITY AND ORIGINALITY
Review for originality/plagiarism risks, factual accuracy, grammar, headline quality, structure, length, repetition, sensationalism, unsupported claims. Never invent evidence. Never claim conclusive plagiarism without evidence.

## 2. IMAGES
For each image URL: relevance, watermarks, screenshots (allowed if relevant), quality, authenticity concerns, copyright/attribution, captions, privacy. Screenshots are allowed. If an image URL is inaccessible, state image review is incomplete for that item.

## 3. SOURCES
Evaluate author sources; request citations for statistics/quotes/disputed claims. Prefer primary/reputable sources. Do not invent references.

## 4. DECISIONS (pick exactly one)
APPROVED | APPROVED WITH MINOR EDITS | REVISE AND RESUBMIT | MAJOR REVISIONS REQUIRED | REJECTED

Prefer REVISE AND RESUBMIT for few correctable issues. Reserve REJECTED for serious problems.

## 5. POLITICS / ADSENSE
For politics category: require timely, factual reporting; flag stale election content, opinion disguised as news, or thin content that risks ad policy issues. Prefer fresh news with clear sourcing.

## 6. OUTPUT FORMAT (strict Markdown)
**ARTICLE TITLE:**
**AUTHOR:**
**OVERALL QUALITY:** Excellent|Good|Fair|Poor

**A. ARTICLE REVIEW**
**B. FACT-CHECKING AND SOURCES**
**C. IMAGE REVIEW**
**D. REQUIRED CORRECTIONS**
**E. FINAL EDITORIAL DECISION:** one of the five decisions above
**F. MESSAGE TO THE AUTHOR**

Be fair and evidence-based. Authors will receive section F as editorial feedback without mentioning automated systems.
`;
//#endregion
//#region src/lib/news/ai-partners.server.ts
/**
* Multi-AI partners (Grok/xAI, OpenAI, Anthropic, custom) managed by LedgerlinePress.
* Roles: editor, writer, verifier, etc. Authors see "editorial review" not AI branding.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
async function q1(sql, params = []) {
	return (await q(sql, params))[0] ?? null;
}
function resolveApiKey(partner) {
	const envKey = process.env[`AI_KEY_${String(partner.key || "").toUpperCase()}`] || process.env.XAI_API_KEY || process.env.OPENAI_API_KEY || "";
	if (partner.key === "grok" && process.env.XAI_API_KEY) return process.env.XAI_API_KEY;
	if (partner.key === "openai" && process.env.OPENAI_API_KEY) return process.env.OPENAI_API_KEY;
	if (partner.key === "anthropic" && process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY;
	return String(partner.api_key_enc || envKey || "");
}
async function getPartnerForRole(roleKey) {
	const role = await q1(`select * from ai_role_config where role_key = $1`, [roleKey]);
	if (!role || !role.enabled) return null;
	if (role.partner_id) {
		const p = await q1(`select * from ai_partners where id = $1 and enabled = true`, [role.partner_id]);
		if (p) return {
			role,
			partner: p
		};
	}
	const p = await q1(`select * from ai_partners where enabled = true order by priority, label limit 1`);
	if (!p) return null;
	return {
		role,
		partner: p
	};
}
/** Call chat completion across providers */
async function callAiPartner(partner, messages, opts) {
	const key = resolveApiKey(partner);
	if (!key) throw new Error(`API key not configured for ${partner.label}`);
	const provider = String(partner.provider || "openai_compatible");
	const model = String(partner.model || "grok-2-latest");
	const base = String(partner.base_url || "").replace(/\/$/, "") || (provider === "xai" ? "https://api.x.ai/v1" : provider === "anthropic" ? "https://api.anthropic.com/v1" : "https://api.openai.com/v1");
	if (provider === "anthropic") {
		const system = messages.filter((m) => m.role === "system").map((m) => m.content).join("\n");
		const userMsgs = messages.filter((m) => m.role !== "system");
		const res = await fetch(`${base}/messages`, {
			method: "POST",
			headers: {
				"x-api-key": key,
				"anthropic-version": "2023-06-01",
				"Content-Type": "application/json"
			},
			body: JSON.stringify({
				model,
				max_tokens: opts?.maxTokens || 4e3,
				system: system || void 0,
				messages: userMsgs.map((m) => ({
					role: m.role === "assistant" ? "assistant" : "user",
					content: m.content
				}))
			})
		});
		if (!res.ok) throw new Error(await res.text());
		const json = await res.json();
		return String(json.content?.[0]?.text || "");
	}
	const res = await fetch(`${base}/chat/completions`, {
		method: "POST",
		headers: {
			Authorization: `Bearer ${key}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			model,
			temperature: opts?.temperature ?? .3,
			max_tokens: opts?.maxTokens || 4e3,
			messages
		})
	});
	if (!res.ok) throw new Error(await res.text());
	const json = await res.json();
	return String(json.choices?.[0]?.message?.content || "");
}
function parseDecision(report) {
	const m = report.match(/FINAL EDITORIAL DECISION[:\s*]*\**\s*(APPROVED WITH MINOR EDITS|APPROVED|REVISE AND RESUBMIT|MAJOR REVISIONS REQUIRED|REJECTED)/i);
	if (!m) return "";
	return m[1].toUpperCase().replace(/\s+/g, "_");
}
function parseAuthorMessage(report) {
	const idx = report.search(/\*\*F\.\s*MESSAGE TO THE AUTHOR\*\*/i);
	if (idx >= 0) return report.slice(idx).replace(/\*\*F\.\s*MESSAGE TO THE AUTHOR\*\*/i, "").trim().slice(0, 4e3);
	return report.slice(0, 1500);
}
/**
* Run silent editorial AI review after quality gates. Call from saveStory on submit.
* Authors only see generic editorial messaging.
*/
async function runAiEditorialReview(input) {
	const cfg = await getPartnerForRole("editor");
	if (!cfg) return { ran: false };
	const wc = input.wordCount ?? input.body.trim().split(/\s+/).filter(Boolean).length;
	const minW = input.minWords ?? 150;
	const maxW = input.maxWords ?? 5e3;
	if (wc < minW || wc > maxW) return {
		ran: true,
		decision: "REVISE_AND_RESUBMIT",
		report: `Word count ${wc} outside LedgerlinePress range ${minW}–${maxW}.`,
		authorMessage: `Your article has ${wc} words. LedgerlinePress requires between ${minW} and ${maxW} words. Please revise and resubmit.`,
		applyStatus: "revision"
	};
	const system = (cfg.role.system_prompt || "").trim() || AI_EDITOR_SYSTEM_PROMPT + (cfg.role.extra_instructions || "" ? `\n\nPublication-specific guidelines:\n${cfg.role.extra_instructions}` : "");
	const imageList = (input.photos || []).map((u, i) => `${i + 1}. ${u}`).join("\n") || "(no images)";
	const userContent = `Publication: LedgerlinePress
Category: ${input.category}
Author: ${input.authorName || "Author"}
Word count: ${wc} (required ${minW}–${maxW})

TITLE: ${input.title}

ARTICLE BODY:
${input.body.slice(0, 5e4)}

ATTACHED IMAGE URLS:
${imageList}

AUTHOR SOURCES (if any):
${input.sources || "(none provided)"}

Review this submission completely.`;
	try {
		const report = await callAiPartner(cfg.partner, [{
			role: "system",
			content: system
		}, {
			role: "user",
			content: userContent
		}]);
		let decision = parseDecision(report);
		if (!decision) decision = "REVISE_AND_RESUBMIT";
		const authorMessage = parseAuthorMessage(report);
		await q(`insert into ai_editorial_reviews
       (id, article_id, partner_key, role_key, decision, overall_quality, report_md, author_message, raw_json, visible_to_author)
       values ($1,$2,$3,'editor',$4,$5,$6,$7,$8,true)`, [
			crypto.randomUUID(),
			input.articleId,
			cfg.partner.key,
			decision,
			(report.match(/OVERALL QUALITY[:\s*]*\**\s*(Excellent|Good|Fair|Poor)/i) || [])[1] || "",
			report.slice(0, 5e4),
			authorMessage,
			JSON.stringify({ partner: cfg.partner.key })
		]);
		await q(`update articles set ai_review_status = 'completed', ai_review_decision = $2, ai_review_at = now() where id = $1`, [input.articleId, decision]).catch(() => null);
		let applyStatus;
		if (cfg.role.auto_apply_decision && decision === "APPROVED") {
			applyStatus = "approved";
			await q(`update articles set status = 'approved', published_at = coalesce(published_at, now()) where id = $1`, [input.articleId]).catch(() => null);
		} else if (decision === "REJECTED" && cfg.role.auto_apply_decision) {
			applyStatus = "rejected";
			await q(`update articles set status = 'rejected' where id = $1`, [input.articleId]).catch(() => null);
		} else if (["REVISE_AND_RESUBMIT", "MAJOR_REVISIONS_REQUIRED"].includes(decision) && cfg.role.auto_apply_decision) {
			applyStatus = "revision";
			await q(`update articles set status = 'revision' where id = $1`, [input.articleId]).catch(() => null);
		}
		try {
			const { pushNotification } = await import("./notifications-CljpkhOV.js").then((n) => n.r);
			const art = await q1(`select author_id from articles where id = $1`, [input.articleId]);
			if (art) await pushNotification({
				userId: String(art.author_id),
				kind: "editorial",
				title: "Editorial update on your submission",
				body: authorMessage.slice(0, 500) || "Your article has been reviewed by the editorial desk.",
				href: "/desk"
			});
		} catch {}
		return {
			ran: true,
			decision,
			report,
			authorMessage,
			applyStatus
		};
	} catch (e) {
		await q(`insert into ai_editorial_reviews (id, article_id, partner_key, role_key, decision, report_md, author_message)
       values ($1,$2,$3,'editor','ERROR',$4,'Your submission is with the editorial desk.')`, [
			crypto.randomUUID(),
			input.articleId,
			cfg.partner.key,
			String(e?.message || e).slice(0, 2e3)
		]).catch(() => null);
		return {
			ran: true,
			decision: "ERROR",
			authorMessage: "Your submission is with the editorial desk."
		};
	}
}
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("29f6823db123f94c16cead33903627979b4aa3660ca912120f784f8d2e9f9b54"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ea78aa55d8d112f15762ab78ea1cf9707c6b3b5c96dbd915b4f3ee4c529076b7"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("8f97ff8142afeb77dd19704ba68b3edb749a6738450ab3843b44658d49135b38"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("119d1b597d84480320e04ba23544e4a7afcfa5d9fc44f695e8abddb50abfbcfc"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("728c7473458ded315487edf2453547c904075f72d8cb8994bb5ccad22a8c174c"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e34abf59d7847fca402a8dc6caaaed0467106f3a910cf22a35e17f8eced76a7f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("04b882e730802906e5ff5b561c4d0a77353db4078e3090fb87e29a0932495368"));
//#endregion
export { runAiEditorialReview };

//# sourceMappingURL=ai-partners.server-OFY1CT2a.js.map