import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
//#region src/lib/news/ledgerlinepress-branding.ts
var ledgerlinepress_branding_exports = /* @__PURE__ */ __exportAll({
	BRAND_FROM_NAME: () => BRAND_FROM_NAME,
	BRAND_NAME: () => BRAND_NAME,
	BRAND_TAGLINE: () => BRAND_TAGLINE,
	brandBody: () => brandBody,
	brandEmailFrom: () => brandEmailFrom,
	brandNotificationBody: () => brandNotificationBody,
	brandNotificationTitle: () => brandNotificationTitle,
	brandSubject: () => brandSubject
});
/**
* Unified outbound brand for email + in-app notifications.
* All user-facing messages should appear as from LedgerlinePress.
*/
var BRAND_NAME = "LedgerlinePress";
var BRAND_FROM_NAME = "LedgerlinePress";
var BRAND_TAGLINE = "From LedgerlinePress";
function brandEmailFrom(address) {
	return `"${BRAND_FROM_NAME}" <${(address || "").trim() || "noreply@ledgerlinepress.com"}>`;
}
function brandSubject(subject) {
	const s = (subject || "").trim();
	if (!s) return BRAND_NAME;
	if (/ledgerlinepress/i.test(s)) return s;
	if (/^ledgerline\b/i.test(s)) return s.replace(/^ledgerline\b/i, BRAND_NAME);
	return `${BRAND_NAME}: ${s}`;
}
function brandBody(body) {
	const b = (body || "").trimEnd();
	if (/ledgerlinepress/i.test(b) && /from ledgerlinepress/i.test(b)) return b;
	return `${b}\n\n— ${BRAND_TAGLINE}\n`;
}
function brandNotificationTitle(title) {
	const t = (title || "").trim();
	if (!t) return BRAND_NAME;
	if (/ledgerlinepress/i.test(t)) return t;
	return t;
}
function brandNotificationBody(body) {
	const b = (body || "").trim();
	if (!b) return BRAND_TAGLINE;
	if (/ledgerlinepress/i.test(b)) return b;
	return `${b}\n\n${BRAND_TAGLINE}`;
}
//#endregion
export { brandNotificationTitle as a, brandNotificationBody as i, brandBody as n, brandSubject as o, brandEmailFrom as r, ledgerlinepress_branding_exports as s, BRAND_NAME as t };

//# sourceMappingURL=ledgerlinepress-branding-Bfqut3NM.js.map