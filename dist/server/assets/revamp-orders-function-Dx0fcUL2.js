import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-RUbJNqVS.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/revamp-orders-function.ts?tss-serverfn-split
async function assertStaff(userId) {
	const me = await (await getSql())`select role from profiles where user_id = ${userId} limit 1`;
	const role = String(me[0]?.role || "");
	if (![
		"admin",
		"super_admin",
		"editor"
	].includes(role)) throw new Error("Staff only");
}
var str = (v, max) => String(v ?? "").slice(0, max);
/** Customer: order status for their own order (email must match). */
var revampOrderStatusFn_createServerFn_handler = createServerRpc({
	id: "edbf86c72688778c849c94569eeff65b5c7dc7ff76ea6bb711e9755b58b46fdc",
	name: "revampOrderStatusFn",
	filename: "src/lib/news/revamp-orders-function.ts"
}, (opts) => revampOrderStatusFn.__executeServer(opts));
var revampOrderStatusFn = createServerFn({ method: "POST" }).validator((d) => ({
	orderId: str(d?.orderId, 80),
	email: str(d?.email, 190)
})).handler(revampOrderStatusFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revamp-orders.server-BnCeiOPO.js")).revampOrderStatus(data.orderId, data.email);
});
var submitRevampCvFn_createServerFn_handler = createServerRpc({
	id: "1285b013d1ddf6c8d3c54ab302ec86a3fdd3836f428e9f4fd9f8bebb8a010d16",
	name: "submitRevampCvFn",
	filename: "src/lib/news/revamp-orders-function.ts"
}, (opts) => submitRevampCvFn.__executeServer(opts));
var submitRevampCvFn = createServerFn({ method: "POST" }).validator((d) => ({
	orderId: str(d?.orderId, 80),
	email: str(d?.email, 190),
	filename: str(d?.filename, 200),
	mime: str(d?.mime, 100),
	dataBase64: str(d?.dataBase64, 6e6)
})).handler(submitRevampCvFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revamp-orders.server-BnCeiOPO.js")).submitRevampCv(data);
});
var adminListRevampOrdersFn_createServerFn_handler = createServerRpc({
	id: "1ff58fb6dfbab03273b52007d266c47b0ee67bb8865f08879ba8fab57ddfb30a",
	name: "adminListRevampOrdersFn",
	filename: "src/lib/news/revamp-orders-function.ts"
}, (opts) => adminListRevampOrdersFn.__executeServer(opts));
var adminListRevampOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListRevampOrdersFn_createServerFn_handler, async ({ context }) => {
	await assertStaff(context.userId);
	return (await import("./revamp-orders.server-BnCeiOPO.js")).listRevampOrders();
});
var adminGetRevampFileFn_createServerFn_handler = createServerRpc({
	id: "f713707b5534275b8969d92adb3725f6ba3abce4dd64fbeb99e1ff5a31e4875d",
	name: "adminGetRevampFileFn",
	filename: "src/lib/news/revamp-orders-function.ts"
}, (opts) => adminGetRevampFileFn.__executeServer(opts));
var adminGetRevampFileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ fileId: str(d?.fileId, 80) })).handler(adminGetRevampFileFn_createServerFn_handler, async ({ context, data }) => {
	await assertStaff(context.userId);
	return (await import("./revamp-orders.server-BnCeiOPO.js")).getRevampFile(data.fileId);
});
var placeOrderWithCvFn_createServerFn_handler = createServerRpc({
	id: "a1835aa5d2cdbe66e74d868d406953e1769ebe4cc6f5cc9f721eb183890e2f00",
	name: "placeOrderWithCvFn",
	filename: "src/lib/news/revamp-orders-function.ts"
}, (opts) => placeOrderWithCvFn.__executeServer(opts));
var placeOrderWithCvFn = createServerFn({ method: "POST" }).validator((d) => {
	const f = d?.cvFile;
	return {
		serviceId: str(d?.serviceId, 80),
		customerName: str(d?.customerName, 160),
		customerEmail: str(d?.customerEmail, 190),
		customerPhone: str(d?.customerPhone, 40),
		brief: str(d?.brief, 2e3),
		cvFile: f && typeof f === "object" && f.dataBase64 ? {
			filename: str(f.filename, 200),
			mime: str(f.mime, 100),
			dataBase64: str(f.dataBase64, 6e6)
		} : null
	};
}).handler(placeOrderWithCvFn_createServerFn_handler, async ({ data }) => {
	return (await import("./revamp-orders.server-BnCeiOPO.js")).placeOrderWithCv(data);
});
//#endregion
export { adminGetRevampFileFn_createServerFn_handler, adminListRevampOrdersFn_createServerFn_handler, placeOrderWithCvFn_createServerFn_handler, revampOrderStatusFn_createServerFn_handler, submitRevampCvFn_createServerFn_handler };

//# sourceMappingURL=revamp-orders-function-Dx0fcUL2.js.map