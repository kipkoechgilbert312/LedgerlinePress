import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-qSZIx9kd.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/control-plane.server.ts
/**
* Features 56–95 + Quality & Revenue Control Plane.
*/
function text(v) {
	return v == null ? "" : String(v);
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bf7c1e8252bb94233c3f7ae2fe2dddaa809e75d79211f97d7e9a15a54974c8f4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("29567410a33fba4d54967b6b3b01c8f0fd5f022c66d12ade81a891d0ce433a7b"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("faa74ce721f1acef07471f9f59d81dd55c7be91e1c3b81a26567fa8deea58c01"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9c4cc44a4bcbc7e045875a4801ad56a7fe0aefbe01d5250283641a15bee47fec"));
async function imageSitemapXml(origin) {
	const o = origin.replace(/\/$/, "");
	let rows = [];
	try {
		rows = await q(`select m.url, coalesce(m.entity_id, '') as path, m.alt_text, m.caption
       from media_seo_assets m where m.media_type = 'image' and m.include_in_sitemap = true
       order by m.created_at desc limit 5000`);
	} catch {
		rows = [];
	}
	if (!rows.length) try {
		rows = (await q(`select coalesce(nullif(a.cover_url,''), '') as url,
                '/story/' || a.slug as path,
                coalesce(a.title, '') as alt_text
         from articles a
         where a.status = 'approved'
           and coalesce(a.cover_url, '') <> ''
           and coalesce(a.seo_indexable, true) = true
         order by coalesce(a.published_at, a.created_at) desc
         limit 2000`)).map((c) => ({
			url: text(c.url),
			path: text(c.path),
			alt_text: text(c.alt_text),
			caption: ""
		}));
	} catch {}
	return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${rows.filter((r) => text(r.url)).map((r) => {
		return `  <url><loc>${text(r.path).startsWith("http") ? text(r.path) : `${o}${text(r.path) || "/"}`}</loc><image:image><image:loc>${text(r.url).startsWith("http") ? text(r.url) : `${o}${text(r.url).startsWith("/") ? "" : "/"}${text(r.url)}`}</image:loc>${r.alt_text ? `<image:title>${escapeXml(text(r.alt_text))}</image:title>` : ""}</image:image></url>`;
	}).join("\n")}
</urlset>
`;
}
function escapeXml(s) {
	return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b482c64828346f1103ea7df38b2af537c007686ed3307d6ca0a18fd97b33a920"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ea069cb54824e11f812240a70cf99c6915e1ff2946d31cb31e9c288e41a4df55"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c207d893455e49b4eebd4f657f133027be5149da6d29bc70c97a552ff45520fe"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4f5fd64a110951dfe921cbb2404d4f135b6fca98529ec7509294cc2258e48c9a"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("6b797ff0ff7d9cf4f9b0ca7727f7439ea03e59edb18d706a265e3672e7930fe4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d5db44dd1af1b3ae88f56d9fd5d2db356a63e4a54790ab607bcd2d43a0481055"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("617d2f3cb8f91a3c7e76cd91c488a2c6ef1c2e5d89d193f0157ff092f2b613c3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("b1dff3c9b44f0c6dc42cc55cd5fcbff1a2e9400eb7f60dcc422e146b537c28ee"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("d96911960db6478fcc63eae2411d8fc5e44e03abebc150aa6b25b47a0c047959"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7e88a055c2200398d4409f5028cfbdb18bf63c09a19139a90eecd576b78eeb47"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5bb91637c1f03d5722314a31d3c44ca04b29b1c6ef80dd158593ded6c7b49da4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c548c731b3987b52adb4cb0b3e971d3eafc77d284a78319efbed186dde52166b"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("40b8c77d135a201afede4b17a174d8a18b64cebae5b4f426000b5204648c573a"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("3cb9a078660d04edd8d7681fccb735c4b5332f72e058458ef31cfdf956adc378"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("88d8b4cd9988f323f29058cca303636efa57bc37c3baaae611194234e4963d43"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c8870fbf1ac2dbe4fb6b9b7b45a76d935e87eb23dcede5a443d041116b0b77a8"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3bd86324e9a7278d9f5a8c1975ee3e70f35bb781b0d4378732bf6866946cc654"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ae12e65e0eca3779f7e0b869896e895ddc7e4ff7129d486c77b21dd33e6087d7"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9a002904caac5a3c2eaed10736490a2c480b83f04cdcf55d4a509c6eaf321c02"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("aa858f36bc76bf573695452a9e05704204cdae259643f0303d56b410c91f297e"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6283b8f85056621dfb49137e354245aabdd6fcafa9e4464de29958cc7a24cbe3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("020eae91f52015f62c2bbeeefa8229ad92ab353422cffe0a6a62581d84bf920d"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("49e17c875d518b41b02fc4f5385c405e7340359cba115284eefa9e81606f4c33"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("af2e0fed811dcf2b8e4eb816936fa6d9d41e147f33c666d41363dc43d82c0f13"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("374055c221c9c5738a88a77d6b85b60ccf5eb09230676b3f328b564800cec988"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("066b22f3cbfe3e17fa594e39086a224e8cc528a5c8e3d3025e3f7b9a9ea4f9d9"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ea4eb7259114080da9b4881e193332a24b7cf0663347ec8a8299ac58140a61df"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ef6cda3aec1ee38baea55044d20b3a2e91121174c025cc56690932185c544bb4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("329d269a5c6d5338457134bd6ce2d62476ae4b907eb9054c71d205aabbb792ce"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("1bc1dde6b2aeb003e968cf8d4a15cc7a62bdc87ef1e453e08be69ac16517f2a6"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cb1dd0609af2f9fcf3d847c4b5fe595103d40e12b2dc0649a897b5a6ab73ea49"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c073c1645d1db1e42185d766493f8956c748c47dbba9977314ba440a9016ebce"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0b7c81dff9c2ffcde627a1092281be5cd8df8593f657ebe0f02b74e51d24a0f9"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ba02bdf313d57d4bcebd6b376e728c44f46b12162006b490e5385e637d0e5b9c"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ae2aa271a9e3c542dd1e7c9ccb714341135d915726851db5cb668cb177f25884"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b86616cfa0947bc23066cba3be65cbf0a979cb4c00953b73754c9497b50e4ef9"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b311b1f8a2566391f2240d69fffa0ad9fd749a2b5e5e3d2ac1a78dcb27ef69b3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c55b7b5c71b4dd10c4fcee29451dc524df0db15ecf6f1aa57fddd0ef26cad38c"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fce02e1c68b349f2252f6b8a42752764b166206d5967f7c6ed851d516d4772a7"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c5a14de57aa36dafa2610c8c0862ed243716b927d34ca8ea9a13b0b9fdd000da"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("bed1336c8e50e7105b88e52d62168fb2dc42adb3d0561db4311a54501277a3ba"));
var openControlIncidentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7089ce21033918ef143d11ccb81384858af8439af0e565e748ee195f5a18a10b"));
var resolveControlIncidentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5d72d6f9582f11d235eb98a95e8a6f88af9de25029c92052693badfe4bae3f44"));
var controlPlaneDashboardFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b9316730454727b593e2c9710b21744e469a28fff4d15b75f9a1f0b5dfca4910"));
//#endregion
export { controlPlaneDashboardFn, imageSitemapXml, openControlIncidentFn, resolveControlIncidentFn };

//# sourceMappingURL=control-plane.server-KYKcvBGz.js.map