import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/social-public-function.ts?tss-serverfn-split
var listPublicSocialLinksFn_createServerFn_handler = createServerRpc({
	id: "db482797a71a4b9a5caa3ac81341212bfb3e0282f01fcaf619431cb9ccec4f8c",
	name: "listPublicSocialLinksFn",
	filename: "src/lib/news/social-public-function.ts"
}, (opts) => listPublicSocialLinksFn.__executeServer(opts));
var listPublicSocialLinksFn = createServerFn({ method: "GET" }).handler(listPublicSocialLinksFn_createServerFn_handler, async () => {
	try {
		const { getDb } = await import("./db-xlfG-JoR.js").then((n) => n.t);
		const r = await (await getDb()).query(`select id, name, url, icon from social_links
         where enabled = true and url <> ''
         order by sort_order, name`, []);
		return (Array.isArray(r) ? r : r?.rows ?? []).map((x) => ({
			id: String(x.id),
			name: String(x.name || ""),
			url: String(x.url || ""),
			icon: String(x.icon || "link")
		}));
	} catch {
		return [];
	}
});
//#endregion
export { listPublicSocialLinksFn_createServerFn_handler };

//# sourceMappingURL=social-public-function-DKjMRQm3.js.map