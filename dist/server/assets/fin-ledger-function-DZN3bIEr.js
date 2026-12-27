import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-Bb9JV9T4.js";
//#region src/lib/news/fin-ledger-function.ts?tss-serverfn-split
var ctxUser = (context) => String(context?.userId || "");
/** Admin: the full financial position, the journal and the settings. */
var finPositionFn_createServerFn_handler = createServerRpc({
	id: "31d0c75635108f313e2239ed8e9d89e5ecc0b9366fac74859005c5858c2e470f",
	name: "finPositionFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finPositionFn.__executeServer(opts));
var finPositionFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(finPositionFn_createServerFn_handler, async ({ context }) => {
	const mod = await import("./fin-ledger.server-oYgTSETv.js");
	const { getSql } = await import("./db-BSqunP1P.js").then((n) => n.t);
	await (await getSql()).query(`select fin_require_admin($1)`, [ctxUser(context)]);
	const [position, journal, settings] = await Promise.all([
		mod.financialPosition(),
		mod.recentJournal(60),
		mod.getFinSettings()
	]);
	return {
		position,
		journal,
		settings
	};
});
var finDepositFn_createServerFn_handler = createServerRpc({
	id: "0ac262d8bf3c94ed207b66d4faadb72b73d56819631a13b1bbb2929aa993b0aa",
	name: "finDepositFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finDepositFn.__executeServer(opts));
var finDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({
	target: String(d?.target ?? "").slice(0, 40),
	kes: Number(d?.kes) || 0,
	reference: String(d?.reference ?? "").slice(0, 120),
	note: String(d?.note ?? "").slice(0, 200)
})).handler(finDepositFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./fin-ledger.server-oYgTSETv.js")).recordDeposit(ctxUser(context), data.target, data.kes, data.reference, data.note);
});
var finRevenueFn_createServerFn_handler = createServerRpc({
	id: "13ca9b1d11c3344c4c6cf3212a8b53b8de9b5fd5694aca6e9e21031c1379dc7d",
	name: "finRevenueFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finRevenueFn.__executeServer(opts));
var finRevenueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({
	kes: Number(d?.kes) || 0,
	reference: String(d?.reference ?? "").slice(0, 120),
	note: String(d?.note ?? "").slice(0, 200)
})).handler(finRevenueFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./fin-ledger.server-oYgTSETv.js")).recordRevenue(ctxUser(context), data.kes, data.reference, data.note);
});
var finAllocateFn_createServerFn_handler = createServerRpc({
	id: "36f3f6f75890ed896e86d83d6bb76a80695ebefd3828186c111d17884569c3a0",
	name: "finAllocateFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finAllocateFn.__executeServer(opts));
var finAllocateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({
	kes: Number(d?.kes) || 0,
	reference: String(d?.reference ?? "").slice(0, 120)
})).handler(finAllocateFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./fin-ledger.server-oYgTSETv.js")).allocateRevenue(ctxUser(context), data.kes, data.reference);
});
var finTransferFn_createServerFn_handler = createServerRpc({
	id: "445b12d9d349fb9fb2bbfbb73ac199ffc5cde962caff13d7d7b5ba205dbddaa8",
	name: "finTransferFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finTransferFn.__executeServer(opts));
var finTransferFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({
	from: String(d?.from ?? "").slice(0, 40),
	to: String(d?.to ?? "").slice(0, 40),
	kes: Number(d?.kes) || 0,
	reference: String(d?.reference ?? "").slice(0, 120)
})).handler(finTransferFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./fin-ledger.server-oYgTSETv.js")).transferFunds(ctxUser(context), data.from, data.to, data.kes, data.reference);
});
var finSaveSettingsFn_createServerFn_handler = createServerRpc({
	id: "b6bcc1405893c5bc4f3caaaa83772ddbf8096fdc8ec03a390def8c5ab95dbf86",
	name: "finSaveSettingsFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finSaveSettingsFn.__executeServer(opts));
var finSaveSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d || {}).handler(finSaveSettingsFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./fin-ledger.server-oYgTSETv.js")).saveFinSettings(ctxUser(context), data);
});
var finComplianceFn_createServerFn_handler = createServerRpc({
	id: "a21c462f287c5df0c1bebc07ea48bd96105fcb7d9f0af818c74a31f419fcb6e9",
	name: "finComplianceFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finComplianceFn.__executeServer(opts));
var finComplianceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(finComplianceFn_createServerFn_handler, async ({ context }) => {
	const { getSql } = await import("./db-BSqunP1P.js").then((n) => n.t);
	await (await getSql()).query(`select fin_require_admin($1)`, [ctxUser(context)]);
	return (await import("./fin-ledger.server-oYgTSETv.js")).getCompliance();
});
var finConfirmComplianceFn_createServerFn_handler = createServerRpc({
	id: "9d5984bb5702ebfed914e7b25ac5efd2e4327d2304638ca05e5d653314cb568d",
	name: "finConfirmComplianceFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finConfirmComplianceFn.__executeServer(opts));
var finConfirmComplianceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({
	area: String(d?.area ?? "").slice(0, 20),
	basis: String(d?.basis ?? "").slice(0, 30),
	advisorReference: String(d?.advisorReference ?? "").slice(0, 120),
	notes: String(d?.notes ?? "").slice(0, 1e3)
})).handler(finConfirmComplianceFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./fin-ledger.server-oYgTSETv.js")).confirmCompliance(context.userId, data.area, data.basis, data.advisorReference, data.notes);
});
var finRevokeComplianceFn_createServerFn_handler = createServerRpc({
	id: "c78dad110a6bcbb508a4ebe070e1e69fdee8bbff9d4adb9dbe9833a1a369d62c",
	name: "finRevokeComplianceFn",
	filename: "src/lib/news/fin-ledger-function.ts"
}, (opts) => finRevokeComplianceFn.__executeServer(opts));
var finRevokeComplianceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => ({
	area: String(d?.area ?? "").slice(0, 20),
	reason: String(d?.reason ?? "").slice(0, 300)
})).handler(finRevokeComplianceFn_createServerFn_handler, async ({ context, data }) => {
	return (await import("./fin-ledger.server-oYgTSETv.js")).revokeCompliance(context.userId, data.area, data.reason);
});
//#endregion
export { finAllocateFn_createServerFn_handler, finComplianceFn_createServerFn_handler, finConfirmComplianceFn_createServerFn_handler, finDepositFn_createServerFn_handler, finPositionFn_createServerFn_handler, finRevenueFn_createServerFn_handler, finRevokeComplianceFn_createServerFn_handler, finSaveSettingsFn_createServerFn_handler, finTransferFn_createServerFn_handler };

//# sourceMappingURL=fin-ledger-function-DZN3bIEr.js.map