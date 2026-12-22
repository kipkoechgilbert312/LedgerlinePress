import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-DOpDkRS7.js";
import { t as createSsrRpc } from "./createSsrRpc-Bu5UYf1G.js";
import { t as authMiddleware } from "./middleware-rGmy9K0m.js";
//#region src/lib/news/enterprise-seo.server.ts
/**
* Enterprise technical SEO & growth (features 1–35).
* Complete workflows: crawl intelligence, indexation, programmatic landings,
* internal links, facets, search intel, structured data, authority, SEO revenue.
*/
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("038779741fa99a00b9557d547d71cf8e4621fa34b7e7ac19f937b5e6b324528e"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1c8e083a88127fa3c74ebce639570e638b6ebc54a0841913fcbea5f6955c1549"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0f29ba13e4f528189604305ff40132c67ae32a1f00a669f72be1a0c896ba4d3c"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("41a527e4e3397f5bff2a0235430daabace69ed51c4f86a3b1a85c17317b1380b"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("a54e141482c6410d22dc401cd9dcea2da5d797b4e57208087b4bf268e95e57db"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("aa20abf78696ba3ed21351a6a18a5c1eedafa41dad409e2ac852da4e2d85c656"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a774eeb20afc5dc0bc7387af8ca3ae267e603aef7af6449a516ac830cc34fe43"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("380fa9c9b94eed38a94e002debd4f74f572ab69e64d71afc0c0634966da88192"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("75c88c89a70adeb6050c61c30dd3252590fe85b89bc478880da2a568967503cf"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("7d4733771fc82f6ad8ff730882500577c5ad7b8e72f7b373cfba7510a93afb1c"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d9f0d3cabeab72b17f17922a3d8a7e812ca3110ed95cf7c9150f916a2f926384"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("5dd80388cb517a1af435672a6f3183a905f865707093773e1e11d3f9291bc60e"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("3251fee6b5b9d829f4db5ea8ceb8ae42e2f63cc8689154ace1e3f49fd026c9f8"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("c1ad934b293f06a89ca8600c8d4f9b06a9ab411876d57ef93c38f94f488dadfb"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ad452c384307a222b51c71476e1f58431e1f97b13c5804e7b466f8a7dd31247e"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("c2856ed778a1926a0dfbfcc537af8888a5d7746b966b30eb3bb7962189d63bb4"));
createServerFn({ method: "GET" }).handler(createSsrRpc("724bba3a381566a5335ea37623adf9470d2f105d1af262738ee663e3a3ebe6d6"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("5fd628c71ec75e0f891a4c47d28ba5580d6c648befac4c13d67f24271409c86e"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("d3e7de5fb5b593d361512341287c281812f0476ca6d7e1724e69bcce83bf9b33"));
async function locationsSitemapXml(origin) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await q(`select slug from location_pages where indexable = true order by city limit 10000`)).map((r) => `  <url><loc>${origin}/locations/${r.slug}</loc><changefreq>weekly</changefreq></url>`).join("\n")}\n</urlset>\n`;
}
async function landingsSitemapXml(origin) {
	return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${(await q(`select slug, coalesce(updated_at, created_at)::text as updated_at
     from programmatic_landings where indexable = true and published_at is not null
     order by demand_score desc limit 20000`)).map((r) => `  <url><loc>${origin}/services/s/${r.slug}</loc><lastmod>${String(r.updated_at).slice(0, 10)}</lastmod></url>`).join("\n")}\n</urlset>\n`;
}
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("7dfbcff543bdb5b0a9d8207967fad9e099ee94d2ce67a1ed25d602ee7f10e803"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("60b8bc4267a68005d872601f5a724ce4091a14d1179773d3bb6790e84942fc4f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6ae8b381d6245a378257cbe6ec743f0aafc23825a38f6c4e8780f4f0de0baf6b"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("a5c5bcfe33c69c0b041f0e8226a8f0b4a93d73e0b560167c8bd43c7b4161fa4c"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("5b1d0f9166db30597f15de37b4610e065818e9d67ae186770851332086afbac2"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6392840c161d8d5446a41d690b0ae5dcbcd6b7d848e6f0c157c7fb7176f14404"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("10864a93020c48193a641a5c83a7c7f3437ca4cfc13690304dc46d87a8efa8fc"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("d48f662793735255055606016f14d07171173cca3f54d878b80ab6793e979721"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a563db4175d22b7f7f7343fd61e856f379ef143466157c9e9e75d0daaa25fe5a"));
createServerFn({ method: "GET" }).handler(createSsrRpc("7aa35c95fe52fe5bc68abc5546b515690aa4e025338e533fcc25d7b6f1970bf2"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("bd388898f046a22da8099afbf4a1330842b1a37351c6ae0a8bbee9a873dd3dd1"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e925c0e83212e9c34bf5f41fe337e76ebad5a3e6340402b6b7024e34223bdae1"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a4a0f2d4442af7a4ec5482acee0a6b618491e37cdeac62018fa3743a2dcd3dd3"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("aa7a07d89ee6b647ae748a2ff04ace2c4f7de8d2325c51474ea1d6b7dcec110f"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4f81f9ff4aef45ff2266c697d1aa3992980e202b75d913da732fd31165ae13ca"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("fcedb6f43cb7f89d3bbb1125cdb3640568633079b79dbcaf7ed5e35cb8eb33f4"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("1609070002811b8a65b80a2b88d962d52b7858283672b0ccb2efcc49b66f0aab"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("052f5e350171edc043c8d5f6df542ff9595090704df8c6d1dd6d6649a8564c7d"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("8e3c1aa36235f172e066bedf2fe1148b3fbfd75579b6e8fbf53fd2d7749b0ed4"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d2faf259d93a97887a8dac21b5eda8c4d8ab594c727547d50c5fccef1578e386"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b8a3e3c798e1d04c8f2219747efa7c64e6bcb315b20f182baf13b2083e981ff0"));
//#endregion
export { landingsSitemapXml, locationsSitemapXml };

//# sourceMappingURL=enterprise-seo.server-BJpY7Usn.js.map