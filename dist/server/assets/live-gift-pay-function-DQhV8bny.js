import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/live-gift-pay-function.ts?tss-serverfn-split
var listLiveGiftsCatalogRichFn_createServerFn_handler = createServerRpc({
	id: "8b81a6d4f2ac5b82050f46fc192b6519f29cd99ba4e7aad2b0288c4ea6417b5e",
	name: "listLiveGiftsCatalogRichFn",
	filename: "src/lib/news/live-gift-pay-function.ts"
}, (opts) => listLiveGiftsCatalogRichFn.__executeServer(opts));
var listLiveGiftsCatalogRichFn = createServerFn({ method: "GET" }).handler(listLiveGiftsCatalogRichFn_createServerFn_handler, async () => {
	return (await import("./live-gift-pay.server-B6IklHlJ.js")).listLiveGiftsCatalogRichFn();
});
var startLiveGiftCheckoutFn_createServerFn_handler = createServerRpc({
	id: "f95ba0e53b00b2fd00fe41cc7d177c8ebc6f47ef1a0c328d677e2108221002b4",
	name: "startLiveGiftCheckoutFn",
	filename: "src/lib/news/live-gift-pay-function.ts"
}, (opts) => startLiveGiftCheckoutFn.__executeServer(opts));
var startLiveGiftCheckoutFn = createServerFn({ method: "POST" }).validator((data) => data).handler(startLiveGiftCheckoutFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-gift-pay.server-B6IklHlJ.js")).startLiveGiftCheckoutFn({ data });
});
var confirmLiveGiftOrderFn_createServerFn_handler = createServerRpc({
	id: "d5f6420b9190c6c3f3be22f853f6234113d89e3ec1c48f54c98fd32c22ea1aab",
	name: "confirmLiveGiftOrderFn",
	filename: "src/lib/news/live-gift-pay-function.ts"
}, (opts) => confirmLiveGiftOrderFn.__executeServer(opts));
var confirmLiveGiftOrderFn = createServerFn({ method: "POST" }).validator((data) => data).handler(confirmLiveGiftOrderFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-gift-pay.server-B6IklHlJ.js")).confirmLiveGiftOrderFn({ data });
});
var getLiveGiftOrderStatusFn_createServerFn_handler = createServerRpc({
	id: "9a6e6744d278c05179322c0921f69b520f051db5968c565091102d6a9671f856",
	name: "getLiveGiftOrderStatusFn",
	filename: "src/lib/news/live-gift-pay-function.ts"
}, (opts) => getLiveGiftOrderStatusFn.__executeServer(opts));
var getLiveGiftOrderStatusFn = createServerFn({ method: "GET" }).validator((data) => data).handler(getLiveGiftOrderStatusFn_createServerFn_handler, async ({ data }) => {
	return (await import("./live-gift-pay.server-B6IklHlJ.js")).getLiveGiftOrderStatusFn({ data });
});
//#endregion
export { confirmLiveGiftOrderFn_createServerFn_handler, getLiveGiftOrderStatusFn_createServerFn_handler, listLiveGiftsCatalogRichFn_createServerFn_handler, startLiveGiftCheckoutFn_createServerFn_handler };

//# sourceMappingURL=live-gift-pay-function-DQhV8bny.js.map