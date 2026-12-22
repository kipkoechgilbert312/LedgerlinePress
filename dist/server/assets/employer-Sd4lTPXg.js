import { a as __toESM, r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-Bu5UYf1G.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/employer.ts
/**
* Employer premium dashboard, job expiry, applicant stats, auto shortlist/reject helpers.
*/
var employer_exports = /* @__PURE__ */ __exportAll({
	applyAutoDecision: () => applyAutoDecision,
	getEmployerJobSettings: () => getEmployerJobSettings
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
async function getEmployerJobSettings() {
	const r = (await (await getSql())`
    select
      employer_premium_enabled, employer_premium_plans,
      job_default_expiry_days, job_near_expiry_days,
      auto_shortlist_enabled, auto_shortlist_min_score, auto_reject_below_score,
      auto_reject_email_enabled, auto_shortlist_email_enabled,
      reject_email_template, shortlist_email_template, currency
    from site_settings where id = 1
  `)[0] || {};
	let plans = [];
	try {
		plans = JSON.parse(String(r.employer_premium_plans || "[]"));
	} catch {
		plans = [];
	}
	if (!plans.length) plans = [
		{
			id: "month",
			label: "1 month",
			days: 30,
			priceCents: 5e5
		},
		{
			id: "quarter",
			label: "3 months",
			days: 90,
			priceCents: 12e5
		},
		{
			id: "year",
			label: "12 months",
			days: 365,
			priceCents: 4e6
		}
	];
	return {
		premiumEnabled: r.employer_premium_enabled === void 0 || r.employer_premium_enabled === null ? true : flag(r.employer_premium_enabled),
		plans,
		defaultExpiryDays: num(r.job_default_expiry_days) || 30,
		nearExpiryDays: num(r.job_near_expiry_days) || 7,
		autoShortlist: r.auto_shortlist_enabled === void 0 || r.auto_shortlist_enabled === null ? true : flag(r.auto_shortlist_enabled),
		shortlistMinScore: num(r.auto_shortlist_min_score) || 70,
		rejectBelowScore: num(r.auto_reject_below_score) || 65,
		rejectEmailEnabled: r.auto_reject_email_enabled === void 0 || r.auto_reject_email_enabled === null ? true : flag(r.auto_reject_email_enabled),
		shortlistEmailEnabled: r.auto_shortlist_email_enabled === void 0 || r.auto_shortlist_email_enabled === null ? true : flag(r.auto_shortlist_email_enabled),
		rejectTemplate: text(r.reject_email_template),
		shortlistTemplate: text(r.shortlist_email_template),
		currency: text(r.currency) || "KES"
	};
}
/** Apply auto shortlist/reject after match score known. */
async function applyAutoDecision(input) {
	const settings = await getEmployerJobSettings();
	if (!settings.autoShortlist) return "none";
	const sql = await getSql();
	let decision = "none";
	let status = "applied";
	if (input.matchScore >= settings.shortlistMinScore) {
		decision = "shortlisted";
		status = "shortlisted";
	} else if (input.matchScore < settings.rejectBelowScore) {
		decision = "rejected";
		status = "rejected";
	}
	if (decision === "none") return "none";
	await sql`
    update job_applications set
      status = ${status},
      auto_decision = ${decision},
      match_score = ${input.matchScore},
      notified_at = now(),
      updated_at = now()
    where id = ${input.applicationId}
  `;
	try {
		const tpl = decision === "shortlisted" ? settings.shortlistTemplate : settings.rejectTemplate;
		if ((decision === "shortlisted" ? settings.shortlistEmailEnabled : settings.rejectEmailEnabled) && input.applicantEmail && tpl) {
			const body = tpl.replace(/\{jobTitle\}/g, input.jobTitle);
			const { getTaxSettings } = await import("./tax-DrMjgsiP.js").then((n) => n.a).catch(() => ({ getTaxSettings: null }));
			const tax = getTaxSettings ? await getTaxSettings() : null;
			if (tax?.smtpHost && tax?.smtpFromEmail) {
				const nodemailer = await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)).catch(() => null);
				if (nodemailer) {
					const rows = await (await getSql())`select smtp_password, smtp_secure, smtp_user, smtp_port from site_settings where id = 1`;
					await nodemailer.createTransport({
						host: tax.smtpHost,
						port: num(rows[0]?.smtp_port) || 587,
						secure: flag(rows[0]?.smtp_secure),
						auth: tax.smtpUser ? {
							user: tax.smtpUser,
							pass: text(rows[0]?.smtp_password)
						} : void 0
					}).sendMail({
						from: `"${tax.smtpFromName || "Ledgerline Jobs"}" <${tax.smtpFromEmail}>`,
						to: input.applicantEmail,
						subject: decision === "shortlisted" ? `Shortlisted — ${input.jobTitle}` : `Application update — ${input.jobTitle}`,
						text: body
					});
				}
			}
		}
	} catch (e) {
		console.error("[employer] notify", e);
	}
	return decision;
}
createServerFn({ method: "GET" }).handler(createSsrRpc("6c81f775a5d4200fecb9958d23f71ac111530bb4b7970b0711d6f541be63c36b"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("09ef9f7b6fb4043077cbd6a9ca8a922f339a8300dcab059c5044484736ba6d53"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("32c3e4bfc038d9db1796a8a3f3b98ba4f34969f3241e76516be70ad016c9b0b9"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("9a628aad38483af44e11b9cc454e32a868d2be2c9ea945613a93347ff68bce6b"));
//#endregion
export { employer_exports as t };

//# sourceMappingURL=employer-Sd4lTPXg.js.map