import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/public-browse-function.ts?tss-serverfn-split
var listPublicCategoriesPageFn_createServerFn_handler = createServerRpc({
	id: "39c2bbcc5e03b254bf88038131fd36bf81abbb7b12a1da228875fd8bdf9f2de6",
	name: "listPublicCategoriesPageFn",
	filename: "src/lib/news/public-browse-function.ts"
}, (opts) => listPublicCategoriesPageFn.__executeServer(opts));
var listPublicCategoriesPageFn = createServerFn({ method: "GET" }).handler(listPublicCategoriesPageFn_createServerFn_handler, async () => {
	const { getSql } = await import("./db-dKBOLXm0.js").then((n) => n.t);
	const { getHome } = await import("./home-function-IQCUpgrQ.js").then((n) => n.n);
	const home = await getHome();
	let cats = [];
	try {
		cats = await (await getSql())`select * from article_categories where enabled = true order by sort_order, name`;
	} catch {
		try {
			const { getSiteCategories } = await import("./categories-C-ND9H0b.js").then((n) => n.n);
			cats = (await getSiteCategories()).map((c) => ({
				slug: c.slug,
				name: c.label,
				description: ""
			}));
		} catch {
			cats = [];
		}
	}
	return {
		chrome: home?.chrome || null,
		cats
	};
});
var getCategoryPageFn_createServerFn_handler = createServerRpc({
	id: "0f869fca554e220c24bb0b1389f7310c4d5c1947ece9446c4b075d89255c1573",
	name: "getCategoryPageFn",
	filename: "src/lib/news/public-browse-function.ts"
}, (opts) => getCategoryPageFn.__executeServer(opts));
var getCategoryPageFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCategoryPageFn_createServerFn_handler, async ({ data }) => {
	const { getSql } = await import("./db-dKBOLXm0.js").then((n) => n.t);
	const { getHome } = await import("./home-function-IQCUpgrQ.js").then((n) => n.n);
	const { getSiteCategories } = await import("./categories-C-ND9H0b.js").then((n) => n.n);
	const slug = String(data.slug || "").slice(0, 60);
	let chrome = null;
	try {
		chrome = (await getHome())?.chrome || null;
	} catch {
		chrome = null;
	}
	const fromSite = (await getSiteCategories().catch(() => [])).find((c) => c.slug === slug);
	let cat = null;
	let stories = [];
	try {
		const sql = await getSql();
		try {
			cat = (await sql`select * from article_categories where slug = ${slug} and enabled = true limit 1`)[0] || null;
		} catch {
			cat = null;
		}
		if (!cat && fromSite) cat = {
			slug: fromSite.slug,
			name: fromSite.label,
			description: ""
		};
		if (!cat) cat = {
			slug,
			name: slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
			description: ""
		};
		try {
			stories = await sql`
          select a.id, a.title, a.slug, a.dek, a.category, a.cover_url,
                 to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
                 coalesce(p.display_name, 'Staff') as author_name
          from articles a
          left join profiles p on p.user_id = a.author_id
          where a.status in ('approved','published')
            and (a.category = ${slug} or a.category ilike ${slug})
          order by coalesce(a.published_at, a.created_at) desc
          limit 40
        `;
		} catch {
			stories = [];
		}
	} catch {
		if (!cat && fromSite) cat = {
			slug: fromSite.slug,
			name: fromSite.label,
			description: ""
		};
	}
	return {
		chrome,
		cat,
		stories
	};
});
var getTagPageFn_createServerFn_handler = createServerRpc({
	id: "569527dec4c42805a210db2e235712b09131df5f5b80549901818a6601ff36f3",
	name: "getTagPageFn",
	filename: "src/lib/news/public-browse-function.ts"
}, (opts) => getTagPageFn.__executeServer(opts));
var getTagPageFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getTagPageFn_createServerFn_handler, async ({ data }) => {
	const { getSql } = await import("./db-dKBOLXm0.js").then((n) => n.t);
	const { getHome } = await import("./home-function-IQCUpgrQ.js").then((n) => n.n);
	const tag = decodeURIComponent(String(data.tag || "")).trim().toLowerCase().slice(0, 40);
	const home = await getHome();
	if (!tag) return {
		chrome: home?.chrome || null,
		tag: "",
		stories: []
	};
	try {
		const sql = await getSql();
		const like = `%${tag}%`;
		const rows = await sql`
        select a.id, a.title, a.slug, a.dek, a.category,
               to_char(coalesce(a.published_at, a.created_at) at time zone 'UTC', 'DD Mon YYYY') as published_on,
               coalesce(p.display_name, 'Staff') as author_name
        from articles a
        left join profiles p on p.user_id = a.author_id
        where a.status in ('approved','published')
          and (a.tags::text ilike ${like} or a.title ilike ${like})
        order by coalesce(a.published_at, a.created_at) desc
        limit 40
      `;
		return {
			chrome: home?.chrome || null,
			tag,
			stories: rows.map((r) => ({
				id: String(r.id),
				title: String(r.title),
				slug: String(r.slug),
				dek: String(r.dek || ""),
				category: String(r.category || ""),
				publishedOn: String(r.published_on || ""),
				authorName: String(r.author_name || "")
			}))
		};
	} catch {
		return {
			chrome: home?.chrome || null,
			tag,
			stories: []
		};
	}
});
//#endregion
export { getCategoryPageFn_createServerFn_handler, getTagPageFn_createServerFn_handler, listPublicCategoriesPageFn_createServerFn_handler };

//# sourceMappingURL=public-browse-function-JK_GwlA9.js.map