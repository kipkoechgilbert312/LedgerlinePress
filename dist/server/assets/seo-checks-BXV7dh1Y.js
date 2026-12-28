//#region src/lib/news/seo-checks.ts
/** Plain writing checks: advice, not a score. Works with HTML or Markdown bodies. */
var plainText = (body) => String(body || "").replace(/<[^>]+>|!\[[^\]]*\]\([^)]*\)|[#*_>`]/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ").trim();
function seoChecks(a) {
	const out = [];
	const words = plainText(a.body).split(" ").length;
	if (a.title.length < 30 || a.title.length > 70) out.push("Aim for a headline of about 30–70 characters.");
	if (a.description !== void 0 && a.description.length < 70) out.push("Add a meta description of 70–160 characters.");
	if (words < 300) out.push("The story is short; check it answers the reader’s questions.");
	if (words > 500 && !/<h[23]|^#{2,3} /im.test(a.body)) out.push("Add subheadings to break up the text.");
	if (/!\[\]\(|<img(?![^>]*alt="[^"]+")/i.test(a.body)) out.push("Some images have no alt text.");
	if (!/\/story\/|\/category\//.test(a.body)) out.push("Link to a related story or topic.");
	if (a.publishedAt && Date.now() - Date.parse(a.publishedAt) > 31536e6) out.push("Over a year old: review the facts.");
	return out;
}
//#endregion
export { seoChecks as n, plainText as t };

//# sourceMappingURL=seo-checks-BXV7dh1Y.js.map