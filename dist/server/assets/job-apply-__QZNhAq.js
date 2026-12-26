import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { a as getOrderByToken } from "./services-tArlt07k.js";
import { r as getServicePaymentConfig } from "./service-payments-DeY2LLya.js";
//#region src/lib/news/cv-match.ts
var STOP = new Set("a an the and or for to of in on with by from as at is are be this that will your our their we you it its if than then into over under about after before while during using via per".split(" "));
function tokens(text) {
	return text.toLowerCase().replace(/[^a-z0-9+#.\s-]/g, " ").split(/\s+/).map((t) => t.trim()).filter((t) => t.length > 2 && !STOP.has(t));
}
function unique(arr) {
	return [...new Set(arr)];
}
function matchCvToJob(cv, job, thresholds) {
	const applyMin = thresholds?.applyMin ?? 70;
	const revampBelow = thresholds?.revampBelow ?? 65;
	const jobKw = unique(tokens([
		job.title,
		job.description,
		job.requirements,
		job.category || ""
	].join(" "))).slice(0, 40);
	const cvParts = [
		cv.headline || "",
		cv.summary || "",
		cv.skillsProfile || "",
		...cv.skills || [],
		cv.areasOfExpertise || "",
		...cv.personalSkills || []
	];
	for (const e of cv.experience || []) {
		cvParts.push(e.title, e.company, e.scope || "", e.tools || "");
		for (const s of e.sections || []) cvParts.push(s.heading || "", ...s.bullets || []);
		cvParts.push(...e.achievements || []);
	}
	for (const ed of cv.education || []) cvParts.push(ed.degree, ed.school, ed.detail || "");
	const cvKw = new Set(tokens(cvParts.join(" ")));
	const matched = jobKw.filter((k) => cvKw.has(k));
	const missing = jobKw.filter((k) => !cvKw.has(k));
	const kwScore = jobKw.length ? matched.length / jobKw.length * 70 : 35;
	let struct = 0;
	if ((cv.summary || "").length > 80) struct += 8;
	if ((cv.experience || []).length > 0) struct += 10;
	if (cv.skillsProfile || cv.skills?.length) struct += 6;
	if ((cv.education || []).some((e) => e.degree)) struct += 6;
	const score = Math.round(Math.min(100, kwScore + struct));
	let advice = "borderline";
	let message = "";
	if (score < revampBelow) {
		advice = "revamp";
		message = `Your CV matches about ${score}% of this role. Below ${revampBelow}% we recommend a CV revamp before applying, or target roles closer to your experience.`;
	} else if (score >= applyMin) {
		advice = "apply";
		message = `Your CV matches about ${score}% of this role. You are in a strong position to apply.`;
	} else message = `Your CV matches about ${score}%. Strengthen missing keywords and scope metrics, then apply.`;
	const suggestions = [];
	for (const kw of missing.slice(0, 8)) suggestions.push(`Add a bullet that proves **${kw}**. Example: "**Delivered ${kw}** across assigned workstreams, documenting outcomes so leadership could track progress end to end."`);
	if (!(cv.experience || []).some((e) => e.scope)) suggestions.push("Add a **Scope** line under each role with metrics (team size, volume, targets). Example: `Team of 6 | 400+ daily transactions | 95% delivery-success target`.");
	if (!(cv.experience || []).some((e) => (e.achievements || []).filter(Boolean).length)) suggestions.push("Add a **SELECT ACHIEVEMENTS** block per role with promotion, satisfaction, or revenue outcomes—similar to: **Promoted from Courier to Service Delivery Coordinator** after consistent results.");
	if (!(cv.skillsProfile || "").length) suggestions.push("Add a **Skills Profile** line under your summary (pipe-separated). Example: `ICT Leadership | Systems Administration | Excel & Microsoft 365 | Customer Experience`.");
	return {
		score,
		advice,
		message,
		jobKeywords: jobKw.slice(0, 20),
		matchedKeywords: matched.slice(0, 20),
		missingKeywords: missing.slice(0, 15),
		suggestions: suggestions.slice(0, 10)
	};
}
function analyzeAtsReadiness(cv) {
	const checks = [];
	const hasName = Boolean((cv.fullName || "").trim());
	checks.push({
		id: "name",
		label: "Full name in plain text",
		pass: hasName,
		weight: 8,
		tip: "Put your legal name at the top — ATS systems index the first large text block as the candidate name."
	});
	const hasEmail = /@/.test(cv.email || "");
	checks.push({
		id: "email",
		label: "Email address",
		pass: hasEmail,
		weight: 10,
		tip: "Include a professional email. ATS parsers extract contact fields from the header."
	});
	const hasPhone = (cv.phone || "").replace(/\D/g, "").length >= 9;
	checks.push({
		id: "phone",
		label: "Phone number",
		pass: hasPhone,
		weight: 6,
		tip: "Add a reachable phone number with country code where possible."
	});
	const summaryLen = (cv.summary || "").trim().length;
	checks.push({
		id: "summary",
		label: "Professional summary (80+ characters)",
		pass: summaryLen >= 80,
		weight: 10,
		tip: "Write 3–5 sentences covering target role, years of experience, and core strengths."
	});
	const skillsCount = (cv.skills || []).filter(Boolean).length + tokens(cv.skillsProfile || "").length;
	checks.push({
		id: "skills",
		label: "Skills list (5+ terms)",
		pass: skillsCount >= 5,
		weight: 12,
		tip: "List skills as plain terms (Excel, Payroll, SAP). Avoid skill bars or icons — ATS cannot read them."
	});
	const roles = (cv.experience || []).filter((e) => (e.title || e.company || "").trim());
	checks.push({
		id: "experience",
		label: "At least one work role",
		pass: roles.length >= 1,
		weight: 14,
		tip: "Each role needs job title, employer, and dates in plain text for work-history timelines."
	});
	const datedRoles = roles.filter((e) => (e.start || "").trim());
	checks.push({
		id: "dates",
		label: "Dates on work history",
		pass: roles.length > 0 && datedRoles.length === roles.length,
		weight: 8,
		tip: "Use clear dates (e.g. Jan 2020 – Present). Missing dates often lower ATS ranking."
	});
	const metricBullets = roles.some((e) => [...e.achievements || [], ...(e.sections || []).flatMap((s) => s.bullets || [])].some((b) => /\d|%|KES|USD|\$|million|team of/i.test(b || "")));
	checks.push({
		id: "metrics",
		label: "Quantified achievements",
		pass: metricBullets,
		weight: 10,
		tip: "Add numbers: revenue, %, headcount, volumes. Example: “Cut onboarding time 30% for 120 hires.”"
	});
	const hasEdu = (cv.education || []).some((e) => (e.degree || e.school || "").trim());
	checks.push({
		id: "education",
		label: "Education section",
		pass: hasEdu,
		weight: 8,
		tip: "Include degree, institution, and year. Many ATS filters require an education block."
	});
	const headlineOk = (cv.headline || "").trim().length >= 8;
	checks.push({
		id: "headline",
		label: "Target role / headline",
		pass: headlineOk,
		weight: 8,
		tip: "Use a clear target title (e.g. “Human Resources Manager | 15+ Years Healthcare”)."
	});
	const longEnough = summaryLen + (cv.experience || []).reduce((n, e) => n + (e.scope || "").length + (e.achievements || []).join(" ").length + (e.sections || []).reduce((m, s) => m + (s.bullets || []).join(" ").length, 0), 0) > 400;
	checks.push({
		id: "depth",
		label: "Enough content for parsing",
		pass: longEnough,
		weight: 6,
		tip: "Expand roles with 3–6 bullets each describing actions and results."
	});
	const totalWeight = checks.reduce((s, c) => s + c.weight, 0) || 1;
	const earned = checks.reduce((s, c) => s + (c.pass ? c.weight : 0), 0);
	const score = Math.round(earned / totalWeight * 100);
	let grade = "F";
	if (score >= 90) grade = "A";
	else if (score >= 78) grade = "B";
	else if (score >= 65) grade = "C";
	else if (score >= 50) grade = "D";
	const nextSteps = checks.filter((c) => !c.pass).slice(0, 5).map((c) => c.tip);
	if (!nextSteps.length) nextSteps.push("Structure looks ATS-friendly. Paste a job description to align keywords for a specific role.");
	const keywordHints = unique([
		...tokens(cv.headline || ""),
		...tokens(cv.skillsProfile || ""),
		...(cv.skills || []).flatMap((s) => tokens(s))
	]).slice(0, 18);
	let summary = `ATS readiness ${score}/100 (grade ${grade}).`;
	if (score >= 85) summary += " Structure is strong for most applicant tracking systems.";
	else if (score >= 65) summary += " Fix flagged items so parsers can extract your experience cleanly.";
	else summary += " Complete contact, skills, dated roles, and metrics before applying at scale.";
	return {
		score,
		grade,
		summary,
		checks,
		keywordHints,
		nextSteps
	};
}
//#endregion
//#region src/lib/news/job-apply.ts?tss-serverfn-split
/**
* Job interest flow: CV match, paid-CV gate, cover letters, applications.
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
async function getJobCvSettings() {
	const sql = await getSql();
	try {
		await sql`alter table site_settings add column if not exists cv_builder_ads_enabled boolean default true`;
	} catch {}
	let rows = [];
	try {
		rows = await sql`
      select
        job_cv_popup_enabled, job_cv_popup_text,
        cv_match_apply_min, cv_match_revamp_below, require_paid_cv_to_apply,
        cover_letter_enabled, cover_letter_free, cover_letter_price_cents,
        cv_builder_free, cv_builder_ads_enabled, currency, country_payment_map
      from site_settings where id = 1
    `;
	} catch {
		rows = await sql`
      select
        job_cv_popup_enabled, job_cv_popup_text,
        cv_match_apply_min, cv_match_revamp_below, require_paid_cv_to_apply,
        cover_letter_enabled, cover_letter_free, cover_letter_price_cents,
        cv_builder_free, currency, country_payment_map
      from site_settings where id = 1
    `;
	}
	const r = rows[0] || {};
	let countryMap = {};
	try {
		countryMap = JSON.parse(String(r.country_payment_map || "{}"));
	} catch {
		countryMap = {};
	}
	return {
		popupEnabled: r.job_cv_popup_enabled === void 0 || r.job_cv_popup_enabled === null ? true : flag(r.job_cv_popup_enabled),
		popupText: text(r.job_cv_popup_text) || "Interested in this role? Build or revamp a professional CV on Ledgerline.",
		applyMin: num(r.cv_match_apply_min) || 70,
		revampBelow: num(r.cv_match_revamp_below) || 65,
		requirePaidCv: r.require_paid_cv_to_apply === void 0 || r.require_paid_cv_to_apply === null ? true : flag(r.require_paid_cv_to_apply),
		coverEnabled: r.cover_letter_enabled === void 0 || r.cover_letter_enabled === null ? true : flag(r.cover_letter_enabled),
		coverFree: flag(r.cover_letter_free),
		coverPriceCents: num(r.cover_letter_price_cents) || 15e4,
		cvBuilderFree: flag(r.cv_builder_free),
		/** Ads on /services/cv-builder — admin toggle */
		cvBuilderAdsEnabled: r.cv_builder_ads_enabled === void 0 || r.cv_builder_ads_enabled === null ? true : flag(r.cv_builder_ads_enabled),
		currency: text(r.currency) || "KES",
		countryPaymentMap: countryMap
	};
}
async function scoreCvAgainstJob(input) {
	const sql = await getSql();
	const settings = await getJobCvSettings();
	const jobs = await sql`
    select title, description, requirements, category from jobs where id = ${input.jobId} limit 1
  `;
	if (!jobs[0]) throw new Error("Job not found.");
	return {
		...matchCvToJob(input.payload, {
			title: text(jobs[0].title),
			description: text(jobs[0].description),
			requirements: text(jobs[0].requirements),
			category: text(jobs[0].category)
		}, {
			applyMin: settings.applyMin,
			revampBelow: settings.revampBelow
		}),
		jobTitle: text(jobs[0].title)
	};
}
async function scoreCvTokenAgainstJob(input) {
	const order = await getOrderByToken(input.token);
	if (!order) throw new Error("CV order not found. Create and pay for a CV first if required.");
	const paid = [
		"paid",
		"in_progress",
		"delivered"
	].includes(order.status);
	return {
		...await scoreCvAgainstJob({
			jobId: input.jobId,
			payload: order.payload
		}),
		paidCv: paid,
		orderId: order.id
	};
}
async function submitJobApplication(input) {
	const sql = await getSql();
	const settings = await getJobCvSettings();
	const jobs = await sql`select id, title, status from jobs where id = ${input.jobId} limit 1`;
	if (!jobs[0] || text(jobs[0].status) !== "published") throw new Error("Job is not open.");
	let paidCv = false;
	let cvOrderId = null;
	let matchScore = 0;
	let matchDetail = {};
	if (input.cvToken) {
		const order = await getOrderByToken(input.cvToken);
		if (!order) throw new Error("CV not found.");
		paidCv = [
			"paid",
			"in_progress",
			"delivered"
		].includes(order.status);
		cvOrderId = order.id;
		const match = await scoreCvAgainstJob({
			jobId: input.jobId,
			payload: order.payload
		});
		matchScore = match.score;
		matchDetail = match;
	}
	if (settings.requirePaidCv && !paidCv) throw new Error("A paid premium CV is required to submit an application through Ledgerline. Build and pay for your CV, or download and apply to the employer yourself.");
	let coverId = input.coverLetterId || null;
	if (settings.coverEnabled && input.coverBody && input.coverBody.trim().length > 20) {
		coverId = crypto.randomUUID();
		await sql`
      insert into cover_letters (id, user_id, title, body, target_role, company, paid)
      values (
        ${coverId}, ${input.userId || null},
        ${"Cover — " + text(jobs[0].title)},
        ${clean(input.coverBody, 8e3)},
        ${text(jobs[0].title)},
        ${""},
        ${settings.coverFree}
      )
    `;
	}
	const id = crypto.randomUUID();
	try {
		await sql`
      insert into job_applications (
        id, job_id, seeker_id, cover_letter, resume_url, resume_text, status, notes, match_score
      ) values (
        ${id}, ${input.jobId}, ${input.userId || "guest"},
        ${clean(input.coverBody || "", 8e3)},
        ${""},
        ${JSON.stringify({
			name: input.name,
			email: input.email,
			cvOrderId,
			coverId,
			matchDetail
		})} ,
        ${"applied"},
        ${clean(input.name, 80) + " <" + clean(input.email, 120).toLowerCase() + ">"},
        ${matchScore}
      )
    `;
	} catch {
		await sql`
      insert into job_applications (
        id, job_id, user_id, applicant_name, applicant_email,
        cv_order_id, cover_letter_id, match_score, match_detail,
        status, paid_cv, submitted_at
      ) values (
        ${id}, ${input.jobId}, ${input.userId || null},
        ${clean(input.name, 80)}, ${clean(input.email, 120).toLowerCase()},
        ${cvOrderId}, ${coverId}, ${matchScore}, ${JSON.stringify(matchDetail)}::jsonb,
        'applied', ${paidCv}, now()
      )
    `;
	}
	await sql`update jobs set application_count = application_count + 1 where id = ${input.jobId}`;
	let decision = "none";
	try {
		const { applyAutoDecision } = await import("./employer-D85vdCV6.js").then((n) => n.t);
		decision = await applyAutoDecision({
			applicationId: id,
			matchScore,
			applicantEmail: clean(input.email, 120).toLowerCase(),
			jobTitle: text(jobs[0].title)
		});
	} catch (e) {
		console.error("[job-apply] auto decision", e);
	}
	let message = `Application recorded (match ${matchScore}%).`;
	if (decision === "shortlisted") message = `You meet the role requirements and have been shortlisted for ${text(jobs[0].title)}.`;
	else if (decision === "rejected") message = `Thank you for applying. We decided to proceed with candidates who more closely match the requirements for ${text(jobs[0].title)}.`;
	return {
		id,
		status: decision === "none" ? "applied" : decision,
		matchScore,
		message
	};
}
async function methodsForCountry(countryCode) {
	const map = (await getJobCvSettings()).countryPaymentMap || {};
	return map[(countryCode || "DEFAULT").toUpperCase()] || map.DEFAULT || ["paypal", "bank"];
}
var jobCvSettingsFn_createServerFn_handler = createServerRpc({
	id: "36c3b3b845e443fb618c6c17927a17d07442a76f96bde562c131eea091fa3dd7",
	name: "jobCvSettingsFn",
	filename: "src/lib/news/job-apply.ts"
}, (opts) => jobCvSettingsFn.__executeServer(opts));
var jobCvSettingsFn = createServerFn({ method: "GET" }).handler(jobCvSettingsFn_createServerFn_handler, async () => getJobCvSettings());
var matchCvJobFn_createServerFn_handler = createServerRpc({
	id: "54a01a85bb7d79efb9fdbb4879d2ebcdb8bfa3895da1014d69765d6d0adde934",
	name: "matchCvJobFn",
	filename: "src/lib/news/job-apply.ts"
}, (opts) => matchCvJobFn.__executeServer(opts));
var matchCvJobFn = createServerFn({ method: "POST" }).validator((input) => input).handler(matchCvJobFn_createServerFn_handler, async ({ data }) => {
	if (data.token) return scoreCvTokenAgainstJob({
		jobId: data.jobId,
		token: data.token
	});
	if (data.payload) return scoreCvAgainstJob({
		jobId: data.jobId,
		payload: data.payload
	});
	throw new Error("Provide CV payload or paid CV token.");
});
var analyzeAtsFn_createServerFn_handler = createServerRpc({
	id: "4682775d77fccf40c3043998421357d13151afc0ed373649f7b41579629274f9",
	name: "analyzeAtsFn",
	filename: "src/lib/news/job-apply.ts"
}, (opts) => analyzeAtsFn.__executeServer(opts));
var analyzeAtsFn = createServerFn({ method: "POST" }).validator((input) => input).handler(analyzeAtsFn_createServerFn_handler, async ({ data }) => analyzeAtsReadiness(data.payload));
var matchCvTextFn_createServerFn_handler = createServerRpc({
	id: "d26dbc99c2f07624c2a8b6c5d6b77aea870829cfdf4df2df80805e4ec3275c24",
	name: "matchCvTextFn",
	filename: "src/lib/news/job-apply.ts"
}, (opts) => matchCvTextFn.__executeServer(opts));
var matchCvTextFn = createServerFn({ method: "POST" }).validator((input) => input).handler(matchCvTextFn_createServerFn_handler, async ({ data }) => {
	const settings = await getJobCvSettings();
	const textBody = String(data.jobText || "").slice(0, 2e4);
	return {
		...matchCvToJob(data.payload, {
			title: String(data.jobTitle || "Target role").slice(0, 200),
			description: textBody,
			requirements: textBody,
			category: ""
		}, {
			applyMin: settings.applyMin,
			revampBelow: settings.revampBelow
		}),
		jobTitle: String(data.jobTitle || "Target role")
	};
});
var submitJobApplicationFn_createServerFn_handler = createServerRpc({
	id: "898496561c7564418303f288a7b24b25aed55c8411378edb08289e15d74b5bf5",
	name: "submitJobApplicationFn",
	filename: "src/lib/news/job-apply.ts"
}, (opts) => submitJobApplicationFn.__executeServer(opts));
var submitJobApplicationFn = createServerFn({ method: "POST" }).validator((input) => input).handler(submitJobApplicationFn_createServerFn_handler, async ({ data, context }) => submitJobApplication({
	...data,
	userId: context?.userId
}));
var paymentMethodsForCountryFn_createServerFn_handler = createServerRpc({
	id: "fc94e6eb4e819d00315b39f2016ac8c8fb655d4615d7ed4e146db336c0e526b4",
	name: "paymentMethodsForCountryFn",
	filename: "src/lib/news/job-apply.ts"
}, (opts) => paymentMethodsForCountryFn.__executeServer(opts));
var paymentMethodsForCountryFn = createServerFn({ method: "GET" }).validator((input) => input).handler(paymentMethodsForCountryFn_createServerFn_handler, async ({ data }) => {
	const methods = await methodsForCountry(data.country || "DEFAULT");
	const cfg = await getServicePaymentConfig();
	const allowed = methods.filter((m) => cfg.methods.includes(m) || m === "contact");
	return {
		country: (data.country || "DEFAULT").toUpperCase(),
		methods: allowed.length ? allowed : cfg.methods,
		receiving: cfg.receiving,
		contactHint: "If none of these methods work for you, use the Contact page or email the desk to request another option."
	};
});
var saveCoverLetterFn_createServerFn_handler = createServerRpc({
	id: "5e0eed50328816e5e549bf89dda99957f5b8504c56395f23a795bce8c17f4923",
	name: "saveCoverLetterFn",
	filename: "src/lib/news/job-apply.ts"
}, (opts) => saveCoverLetterFn.__executeServer(opts));
var saveCoverLetterFn = createServerFn({ method: "POST" }).validator((input) => input).handler(saveCoverLetterFn_createServerFn_handler, async ({ data, context }) => {
	const settings = await getJobCvSettings();
	if (!settings.coverEnabled) throw new Error("Cover letters are disabled by LedgerlinePress.");
	const sql = await getSql();
	const id = crypto.randomUUID();
	await sql`
      insert into cover_letters (id, user_id, title, body, target_role, company, paid)
      values (
        ${id}, ${context?.userId || null},
        ${clean(data.title, 120)}, ${clean(data.body, 8e3)},
        ${clean(data.targetRole || "", 120)}, ${clean(data.company || "", 120)},
        ${settings.coverFree}
      )
    `;
	return {
		id,
		paid: settings.coverFree,
		priceCents: settings.coverPriceCents,
		message: settings.coverFree ? "Cover letter saved." : "Cover letter saved as draft. Complete payment if required before attaching to an application."
	};
});
//#endregion
export { analyzeAtsFn_createServerFn_handler, jobCvSettingsFn_createServerFn_handler, matchCvJobFn_createServerFn_handler, matchCvTextFn_createServerFn_handler, paymentMethodsForCountryFn_createServerFn_handler, saveCoverLetterFn_createServerFn_handler, submitJobApplicationFn_createServerFn_handler };

//# sourceMappingURL=job-apply-__QZNhAq.js.map