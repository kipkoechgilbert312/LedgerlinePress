import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/content-intelligence-function.ts?tss-serverfn-split
var scanRevivalOpportunitiesFn_createServerFn_handler = createServerRpc({
	id: "049773f8f6cd4ae023b3457ce7e13af56ae886733adc561438b796aa298b41fc",
	name: "scanRevivalOpportunitiesFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => scanRevivalOpportunitiesFn.__executeServer(opts));
var scanRevivalOpportunitiesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(scanRevivalOpportunitiesFn_createServerFn_handler, async ({ data, context }) => {
	const { requireStaffProxy, scanRevivalOpportunities } = await import("./content-intelligence-staff-Bkg6t8MP.js");
	await requireStaffProxy(context);
	return scanRevivalOpportunities(data || {});
});
var listRevivalActionsFn_createServerFn_handler = createServerRpc({
	id: "010f5b4960d6195669fe44f320b6e3b15dec2847bcf0788ffb0d1e341b26962c",
	name: "listRevivalActionsFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => listRevivalActionsFn.__executeServer(opts));
var listRevivalActionsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(listRevivalActionsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./content-intelligence.server-B28hrSh5.js")).listRevivalActions(context, data);
});
var transitionRevivalActionFn_createServerFn_handler = createServerRpc({
	id: "47227eda644fd06c2a485549651e6cda6fe4667e513210ac106f3139eb6e6021",
	name: "transitionRevivalActionFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => transitionRevivalActionFn.__executeServer(opts));
var transitionRevivalActionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(transitionRevivalActionFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./content-intelligence.server-B28hrSh5.js")).transitionRevivalAction(data, context);
});
var intelligenceOverviewFn_createServerFn_handler = createServerRpc({
	id: "5ff4d46f621cfaef38c102b6a0443940220df4e7ad4a8c5a4f85e19ee33b8577",
	name: "intelligenceOverviewFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => intelligenceOverviewFn.__executeServer(opts));
var intelligenceOverviewFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(intelligenceOverviewFn_createServerFn_handler, async ({ context }) => {
	return (await import("./content-intelligence.server-B28hrSh5.js")).runIntelligenceOverview(context);
});
var getActiveRediscoveryItemsFn_createServerFn_handler = createServerRpc({
	id: "b16ef39ff973ee3e1f71737bce1ea094093b0215f492f2902df5d7c2b9d2e3be",
	name: "getActiveRediscoveryItemsFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => getActiveRediscoveryItemsFn.__executeServer(opts));
var getActiveRediscoveryItemsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(getActiveRediscoveryItemsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./content-intelligence.server-B28hrSh5.js")).getActiveRediscoveryItems(data);
});
var trackRediscoveryEventFn_createServerFn_handler = createServerRpc({
	id: "f761f65c15ffeb061c6b204924304f9a75e65a0bdb7c30d8fd400e6561c8def6",
	name: "trackRediscoveryEventFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => trackRediscoveryEventFn.__executeServer(opts));
var trackRediscoveryEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(trackRediscoveryEventFn_createServerFn_handler, async ({ data }) => {
	return (await import("./content-intelligence.server-B28hrSh5.js")).trackRediscoveryEvent(data);
});
var auditArticleMediaFn_createServerFn_handler = createServerRpc({
	id: "b2a2e343e83c7f379f8e6e1f53031c4cf29527a608beb1a42116db7b55910d21",
	name: "auditArticleMediaFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => auditArticleMediaFn.__executeServer(opts));
var auditArticleMediaFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d || {}).handler(auditArticleMediaFn_createServerFn_handler, async ({ data, context }) => {
	const mod = await import("./content-intelligence.server-B28hrSh5.js");
	await mod.runIntelligenceOverview(context);
	return mod.auditArticleMedia(data);
});
var listMediaAuditFn_createServerFn_handler = createServerRpc({
	id: "250bec852b7a99e04a7e50f080b88e5a49490b544eca57dc670f673abc384a37",
	name: "listMediaAuditFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => listMediaAuditFn.__executeServer(opts));
var listMediaAuditFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listMediaAuditFn_createServerFn_handler, async ({ context }) => {
	return (await import("./content-intelligence.server-B28hrSh5.js")).listMediaAudit(context);
});
var generateSocialCaptionsFn_createServerFn_handler = createServerRpc({
	id: "59671eed16f0ae44bf9189afeb64f670a68f0b88b0002ee17f715c66e7afdd1b",
	name: "generateSocialCaptionsFn",
	filename: "src/lib/news/content-intelligence-function.ts"
}, (opts) => generateSocialCaptionsFn.__executeServer(opts));
var generateSocialCaptionsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(generateSocialCaptionsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./content-intelligence.server-B28hrSh5.js")).generateSocialCaptions(data.actionId, context);
});
//#endregion
export { auditArticleMediaFn_createServerFn_handler, generateSocialCaptionsFn_createServerFn_handler, getActiveRediscoveryItemsFn_createServerFn_handler, intelligenceOverviewFn_createServerFn_handler, listMediaAuditFn_createServerFn_handler, listRevivalActionsFn_createServerFn_handler, scanRevivalOpportunitiesFn_createServerFn_handler, trackRediscoveryEventFn_createServerFn_handler, transitionRevivalActionFn_createServerFn_handler };

//# sourceMappingURL=content-intelligence-function-BGx8fz7i.js.map