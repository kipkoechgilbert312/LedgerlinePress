//#region src/lib/news/seo-page.ts
/** Shared title, description, canonical and social tags. Admin rules override the defaults. */
function pageHead(path, name, fallback, matches) {
	const rules = matches?.[0]?.loaderData?.seoRules || [];
	const rule = rules.find((r) => r.path === path);
	const site = rules.find((r) => r.path === "*");
	const title = `${rule?.title || name} · ${site?.title || "LedgerlinePress"}`;
	const description = rule?.description || fallback || site?.description || "";
	return {
		meta: [
			{ title },
			{
				name: "description",
				content: description
			},
			{
				property: "og:title",
				content: title
			},
			{
				property: "og:description",
				content: description
			},
			{
				name: "twitter:card",
				content: "summary"
			}
		],
		links: [{
			rel: "canonical",
			href: path
		}]
	};
}
/** Lets an admin page rule replace the title and description of a route's own metadata. */
function withRule(path, matches, head) {
	const rule = (matches?.[0]?.loaderData?.seoRules || []).find((r) => r.path === path);
	if (!rule) return head;
	const meta = head.meta.map((m) => {
		const key = m.name || m.property || "";
		if (rule.title && "title" in m) return { title: rule.title };
		if (rule.title && key === "og:title") return {
			...m,
			content: rule.title
		};
		if (rule.description && /description$/.test(key)) return {
			...m,
			content: rule.description
		};
		return m;
	});
	return {
		...head,
		meta
	};
}
//#endregion
export { withRule as n, pageHead as t };

//# sourceMappingURL=seo-page-Cn69M3fL.js.map