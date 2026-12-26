import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
//#region src/lib/news/revamp-orders-function.ts
var str = (v, max) => String(v ?? "").slice(0, max);
/** Customer: order status for their own order (email must match). */
var revampOrderStatusFn = createServerFn({ method: "POST" }).validator((d) => ({
	orderId: str(d?.orderId, 80),
	email: str(d?.email, 190)
})).handler(createSsrRpc("edbf86c72688778c849c94569eeff65b5c7dc7ff76ea6bb711e9755b58b46fdc"));
createServerFn({ method: "POST" }).validator((d) => ({
	orderId: str(d?.orderId, 80),
	email: str(d?.email, 190),
	filename: str(d?.filename, 200),
	mime: str(d?.mime, 100),
	dataBase64: str(d?.dataBase64, 6e6)
})).handler(createSsrRpc("1285b013d1ddf6c8d3c54ab302ec86a3fdd3836f428e9f4fd9f8bebb8a010d16"));
/** Staff: every order with an attachment, with customer email. Files shown only when paid. */
var adminListRevampOrdersFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("1ff58fb6dfbab03273b52007d266c47b0ee67bb8865f08879ba8fab57ddfb30a"));
/** Staff: download one attachment (only for paid orders). */
var adminGetRevampFileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ fileId: str(d?.fileId, 80) })).handler(createSsrRpc("f713707b5534275b8969d92adb3725f6ba3abce4dd64fbeb99e1ff5a31e4875d"));
/** Customer: place an order, with an optional CV for services that accept one. */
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
}).handler(createSsrRpc("a1835aa5d2cdbe66e74d868d406953e1769ebe4cc6f5cc9f721eb183890e2f00"));
//#endregion
export { revampOrderStatusFn as i, adminListRevampOrdersFn as n, placeOrderWithCvFn as r, adminGetRevampFileFn as t };

//# sourceMappingURL=revamp-orders-function-oO4hOqE_.js.map