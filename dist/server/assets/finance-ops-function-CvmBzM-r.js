import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
//#region src/lib/news/finance-ops-function.ts?tss-serverfn-split
var uid = (context) => {
	const id = String(context?.userId || "");
	if (!id) throw new Error("Sign in required.");
	return id;
};
var load = () => import("./finance-ops.server-D7fOfOnz.js");
var myWalletFn_createServerFn_handler = createServerRpc({
	id: "f124e925fdd1a3a5f2f35d0f759350cef886c780929af469f61cde308f2ab9c3",
	name: "myWalletFn",
	filename: "src/lib/news/finance-ops-function.ts"
}, (opts) => myWalletFn.__executeServer(opts));
var myWalletFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(myWalletFn_createServerFn_handler, async ({ context }) => (await load()).myWallet(uid(context)));
var myFinCampaignsFn_createServerFn_handler = createServerRpc({
	id: "d989989b574124edd8e44d3794a49d339d91be33cf61b08ed88d354758b4fb6c",
	name: "myFinCampaignsFn",
	filename: "src/lib/news/finance-ops-function.ts"
}, (opts) => myFinCampaignsFn.__executeServer(opts));
var myFinCampaignsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(myFinCampaignsFn_createServerFn_handler, async ({ context }) => (await load()).myCampaigns(uid(context)));
var finOverviewFn_createServerFn_handler = createServerRpc({
	id: "cabde1b80bf43c085d1bf9402797e97a03ac866c54d3b1b94ba6b56a71887b05",
	name: "finOverviewFn",
	filename: "src/lib/news/finance-ops-function.ts"
}, (opts) => finOverviewFn.__executeServer(opts));
var finOverviewFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(finOverviewFn_createServerFn_handler, async ({ context }) => (await load()).adminOverview(uid(context)));
var finActFn_createServerFn_handler = createServerRpc({
	id: "dc445127fba841c01c249c78c68dd111fb38a4d426b377b2f58cc34ac6794540",
	name: "finActFn",
	filename: "src/lib/news/finance-ops-function.ts"
}, (opts) => finActFn.__executeServer(opts));
var finActFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(finActFn_createServerFn_handler, async ({ context, data }) => (await load()).act(uid(context), data));
var myShareCodeFn_createServerFn_handler = createServerRpc({
	id: "5ff30640617581416120e753cfe2fd53791d7baba5384fd31035c72e61a14aa1",
	name: "myShareCodeFn",
	filename: "src/lib/news/finance-ops-function.ts"
}, (opts) => myShareCodeFn.__executeServer(opts));
var myShareCodeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(myShareCodeFn_createServerFn_handler, async ({ context }) => (await load()).shareCode(uid(context)));
var claimShareFn_createServerFn_handler = createServerRpc({
	id: "edadcdc6ea136d770e83da591e90b3fd6348be99927b9bf6953fdf80781d3641",
	name: "claimShareFn",
	filename: "src/lib/news/finance-ops-function.ts"
}, (opts) => claimShareFn.__executeServer(opts));
var claimShareFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(claimShareFn_createServerFn_handler, async ({ context, data }) => (await load()).claimShare(uid(context), data.code, data.slug));
//#endregion
export { claimShareFn_createServerFn_handler, finActFn_createServerFn_handler, finOverviewFn_createServerFn_handler, myFinCampaignsFn_createServerFn_handler, myShareCodeFn_createServerFn_handler, myWalletFn_createServerFn_handler };

//# sourceMappingURL=finance-ops-function-CvmBzM-r.js.map