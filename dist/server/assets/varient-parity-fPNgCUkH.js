import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-ouI8xIS_.js";
import { t as createSsrRpc } from "./createSsrRpc--JoMuPOz.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
//#region src/lib/news/varient-parity.ts
/**
* Varient parity features: quizzes, events, galleries, audio, widgets,
* nav builder, badges, email blacklist, author applications, pay-per-post,
* bulk CSV import, AI writer scaffold, Google News feed, i18n helpers.
*/
function text(v) {
	return v == null ? "" : String(v);
}
async function googleNewsSitemapXml(origin) {
	const sql = await getSql();
	const since = (/* @__PURE__ */ new Date(Date.now() - 1728e5)).toISOString();
	let rows = [];
	try {
		rows = await sql`
      select title, slug, published_on, category
      from articles
      where status = 'published' and published_on >= ${since}
      order by published_on desc
      limit 1000
    `;
	} catch {
		try {
			rows = await sql`
        select title, slug, published_at as published_on, category
        from articles
        where status = 'published' and published_at >= ${since}
        order by published_at desc
        limit 1000
      `;
		} catch {
			rows = [];
		}
	}
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
${rows.map((r) => {
		const slug = text(r.slug);
		const title = escapeXml(text(r.title));
		const pub = text(r.published_on);
		return `  <url>
    <loc>${escapeXml(`${origin.replace(/\/$/, "")}/story/${slug}`)}</loc>
    <news:news>
      <news:publication>
        <news:name>Ledgerline Press</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${escapeXml(pub)}</news:publication_date>
      <news:title>${title}</news:title>
    </news:news>
  </url>`;
	}).join("\n")}
</urlset>`;
}
function escapeXml(s) {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
var listQuizzesFn = createServerFn({ method: "GET" }).validator((all) => Boolean(all)).handler(createSsrRpc("eef0d88a6a793cd7ad49ab74341f7144ffc6cd38b3d87acebf37931ffedcc076"));
var getQuizFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(createSsrRpc("3e2447c47f91d9736a0a9d0636b9c38ff4a3a76a8efebca4b7d37aae81a863aa"));
var saveQuizFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("b4a79f0933474d286b983efcc13663272224ab6473e3bf6ba2d20d97f67091b0"));
var submitQuizFn = createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("9c7d1aa02f8e65a82c968de1331ecc89ea096bb4fe6f321beb2705f69e63a66f"));
var listEventsFn = createServerFn({ method: "GET" }).validator((all) => Boolean(all)).handler(createSsrRpc("a67f26000e2faae40e0b41e54b4fd5ac7dec6f0a98524f1972f7adaae36ea49a"));
createServerFn({ method: "GET" }).validator((slug) => slug).handler(createSsrRpc("ea4ff7c7f3089a9cdbf36e963a403af8b6a2df355d46440d9de464af1502e360"));
var saveEventFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("400734144d75a3144c50700fd26cee5f7d0dfeb0f738891754805a0171d473e4"));
var listGalleriesFn = createServerFn({ method: "GET" }).validator((all) => Boolean(all)).handler(createSsrRpc("498659345f0a9f57412f598848a52c768b3520847cc0332faa98182021eb7467"));
var getGalleryFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(createSsrRpc("20fc43f5f55d1b2c1d12369f5929a8a9dda043e0c05825b484f6152924a4326c"));
var saveGalleryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("413f8934b762a95ca612a6284d0ff0ecc8d8b73fdcf703584024c1c4ec318c3e"));
var listWidgetsFn = createServerFn({ method: "GET" }).validator((placement) => placement || "").handler(createSsrRpc("fe6c559194718264f4086d554bfa9f064c55e100c11a83df434d85b3b296bd28"));
var saveWidgetFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("d935c18d0c7ffa11f8ea93a1a4b0eb40d92dcf09c478f065a387579e384ade05"));
var deleteWidgetFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((id) => id).handler(createSsrRpc("2e3a7146ce5fdff1c79c83ac4b12206ed31775b0b33356dd7b752c347ed133b6"));
var listNavFn = createServerFn({ method: "GET" }).handler(createSsrRpc("24e2b589283ad573dd7e36a45648a8f9ca58e3650a877b805514d880ad81bc43"));
var saveNavFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("3749a304c4ab6c8cb936c9495b257b141973b026a3914ede68cf58d2a4d65462"));
var bulkImportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("ac087d29a4c35bc7c2dcfc99ce584a198160cffda09f0e4f66a694174d5bba5d"));
var aiDraftFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("d340d49a4223f8d2596d3f2e36025945ec60af9b7d73d899120b3a34c2a2f468"));
var listAuthorAppsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("d80cf2c6a2dfee8628efcbb2a7c132f424e72bc681cfbb18339bbd81b230b3bd"));
var submitAuthorAppFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("92e61ad8cc9c8e3e933e8504f8f240645d6715d24b9702e41b4ef019965f8181"));
var reviewAuthorAppFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("ae8aceb33ccf79f8008610e0c24ea9201b5471ed278ede255621bc7a4bc7ed85"));
var listBlacklistFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("7d593068a2bc2cd9bd1685dab7273072fa743ac541ced1119bb21a865b2699c0"));
var addBlacklistFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("a7b2f6fa3935cbc9104b773dc54cd8b71d40f7f34d6576ed92ebadcae414ef78"));
var saveBadgeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("c53e625e6186b791b053a2c55c353434f0f4c6fdfa1ef1d5675f126d8cb77100"));
var listBadgesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("22f0500bf9ce4844b5ba0561038d1d39b62c7ac25e52a277cfdbf6bc203924f8"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("668617c31c1b440a9428ea5f90e990ea064eb56b2061982617ee15149f00a28a"));
//#endregion
export { submitAuthorAppFn as C, saveWidgetFn as S, saveBadgeFn as _, getGalleryFn as a, saveNavFn as b, listAuthorAppsFn as c, listEventsFn as d, listGalleriesFn as f, reviewAuthorAppFn as g, listWidgetsFn as h, deleteWidgetFn as i, listBadgesFn as l, listQuizzesFn as m, aiDraftFn as n, getQuizFn as o, listNavFn as p, bulkImportFn as r, googleNewsSitemapXml as s, addBlacklistFn as t, listBlacklistFn as u, saveEventFn as v, submitQuizFn as w, saveQuizFn as x, saveGalleryFn as y };

//# sourceMappingURL=varient-parity-fPNgCUkH.js.map