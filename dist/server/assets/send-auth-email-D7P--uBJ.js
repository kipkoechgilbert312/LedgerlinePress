import { a as __toESM, r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { n as brandBody, o as brandSubject } from "./ledgerlinepress-branding-Bfqut3NM.js";
import { a as getSql } from "./db-DQZhupqQ.js";
//#region src/lib/auth/send-auth-email.ts
/**
* Send auth-related email (password reset, verification) via Admin SMTP settings.
* Falls back to console log when SMTP is not configured so local/dev still works.
*/
var send_auth_email_exports = /* @__PURE__ */ __exportAll({ sendAuthEmail: () => sendAuthEmail });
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
async function sendAuthEmail(opts) {
	const plainText = plainText || (opts.html ? opts.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim() : "") || opts.subject;
	try {
		const r = (await (await getSql())`
      select smtp_host, smtp_port, smtp_user, smtp_password, smtp_secure, smtp_from_email, smtp_from_name
      from site_settings where id = 1
    `)[0] || {};
		const host = text(r.smtp_host);
		const fromEmail = text(r.smtp_from_email);
		if (!host || !fromEmail) {
			console.warn("[auth-email] SMTP not configured (LedgerlinePress → Settings). Email not sent to", opts.to, "— subject:", opts.subject);
			console.info("[auth-email] body:\n", plainText);
			return false;
		}
		const nodemailer = await import("./nodemailer-KTSvp-Zu.js").then((m) => /* @__PURE__ */ __toESM(m.default, 1)).catch(() => null);
		if (!nodemailer) {
			console.error("[auth-email] nodemailer not available");
			return false;
		}
		await nodemailer.createTransport({
			host,
			port: num(r.smtp_port) || 587,
			secure: flag(r.smtp_secure),
			auth: text(r.smtp_user) ? {
				user: text(r.smtp_user),
				pass: text(r.smtp_password)
			} : void 0
		}).sendMail({
			from: `"${text(r.smtp_from_name) || "LedgerlinePress"}" <${fromEmail}>`,
			to: opts.to,
			subject: brandSubject(opts.subject),
			text: brandBody(plainText),
			html: opts.html || void 0
		});
		return true;
	} catch (e) {
		console.error("[auth-email]", e);
		return false;
	}
}
//#endregion
export { send_auth_email_exports as n, sendAuthEmail as t };

//# sourceMappingURL=send-auth-email-D7P--uBJ.js.map