import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { r as getDb } from "./db-CnqLOFf8.js";
import { t as createSsrRpc } from "./createSsrRpc-DDHr-Na6.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
//#region src/lib/news/self-serve-ads.server.ts
/**
* Self-serve advertising for businesses.
* Register → select placement → upload advert → campaign dates → pay → track performance.
*/
async function q(sql, params = []) {
	const r = await (await getDb()).query(sql, params);
	return r?.rows ?? r ?? [];
}
/** Whether the signed-in user can still claim a 3-day self-serve free trial */
var adFreeTrialEligibilityFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("c782919afe8670858d131af2043706860d19ae7c6dff75848895bf570aa91834"));
var listAdPlacementsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("5ba20a9720ca5f15a5dfb7c7b1a0b53116dfcd90a1b9f444c29e052a4a4354f6"));
createServerFn({ method: "GET" }).handler(createSsrRpc("70269c07b965306e3d52cb31e8a1b0309035719e0baf2328a074a1389a8ddaca"));
var quoteAdCampaignFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("89064afd94fa8c09868067a67a14dfdaf5bb16becd92d37529390ee4f064b8b6"));
var createAdCampaignFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ca9594944f49fad29f00fb6de41681e5a402cda6877a13c3e5a9260d493146db"));
var myAdCampaignsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e5c028ca93a78036bf7e37108a1364614530265dc7ee7dc814a8fe3111d7b595"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("01647540ce16cd8bafff7b20ab30e6964dc8d93dcc9799e7f7f6db342b3b0dfa"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9e53c019c8da412533b16ebbdbee6d4220f75bbc477218ff62d7ced2f580e9be"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("729425f1b72ed7f0edb57c30447b3937122886eff3e09ea93d827034f0eaeb39"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2d4217830bb8c644d80d44b788a6665b29103462a92fbf69e41dd0a0d208bfca"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b079b7391706d4b73b193711188acd26c1574a58013cbe6667a279a4e2ec2254"));
/** Mark finished campaigns expired so inventory turns over (call from cron / desk). */
async function expireEndedAdCampaigns() {
	try {
		const rows = await q(`update ad_campaigns
       set status = 'expired'
       where status in ('active', 'live', 'approved')
         and end_date < current_date
       returning id`);
		try {
			await q(`update house_ads set status = 'expired'
         where id in (
           select house_ad_id from ad_campaigns where status = 'expired' and house_ad_id is not null
         ) and status = 'active'`);
		} catch {}
		return rows.length;
	} catch {
		return 0;
	}
}
//#endregion
export { adFreeTrialEligibilityFn, createAdCampaignFn, expireEndedAdCampaigns, listAdPlacementsFn, myAdCampaignsFn, quoteAdCampaignFn };

//# sourceMappingURL=self-serve-ads.server-BuFGNNhs.js.map