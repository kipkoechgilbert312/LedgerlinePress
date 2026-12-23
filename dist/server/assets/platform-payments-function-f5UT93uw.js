import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BaWlsr5r.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/platform-payments-function.ts?tss-serverfn-split
var getMyWalletFn_createServerFn_handler = createServerRpc({
	id: "7ccca3247db3a58b58dd59f832339bd1cade14a033ad3cfbe1e8ff7de6d2cfd0",
	name: "getMyWalletFn",
	filename: "src/lib/news/platform-payments-function.ts"
}, (opts) => getMyWalletFn.__executeServer(opts));
var getMyWalletFn = createServerFn({ method: "GET" }).handler(getMyWalletFn_createServerFn_handler, async ({ context }) => {
	return (await import("./platform-payments.server-Da5y8dBP.js")).getMyWalletFn({ context });
});
var saveMyWithdrawDestinationFn_createServerFn_handler = createServerRpc({
	id: "21faeeef739fad8d6abc938d743d12e3d5949f3bae14cc0b67b924b85f64d402",
	name: "saveMyWithdrawDestinationFn",
	filename: "src/lib/news/platform-payments-function.ts"
}, (opts) => saveMyWithdrawDestinationFn.__executeServer(opts));
var saveMyWithdrawDestinationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveMyWithdrawDestinationFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./platform-payments.server-Da5y8dBP.js")).saveMyWithdrawDestinationFn({
		data,
		context
	});
});
var requestWalletWithdrawFn_createServerFn_handler = createServerRpc({
	id: "9355aaa2e54b6a6325de98187d3b6aa269fcbcb3387746568b1ca2a48ed76445",
	name: "requestWalletWithdrawFn",
	filename: "src/lib/news/platform-payments-function.ts"
}, (opts) => requestWalletWithdrawFn.__executeServer(opts));
var requestWalletWithdrawFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(requestWalletWithdrawFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./platform-payments.server-Da5y8dBP.js")).requestWalletWithdrawFn({
		data,
		context
	});
});
var startWalletDepositFn_createServerFn_handler = createServerRpc({
	id: "ee3cb057029d180d7821604b1fb9243a77b4436751c7803da13c3290577f2a6a",
	name: "startWalletDepositFn",
	filename: "src/lib/news/platform-payments-function.ts"
}, (opts) => startWalletDepositFn.__executeServer(opts));
var startWalletDepositFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(startWalletDepositFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./platform-payments.server-Da5y8dBP.js")).startWalletDepositFn({
		data,
		context
	});
});
//#endregion
export { getMyWalletFn_createServerFn_handler, requestWalletWithdrawFn_createServerFn_handler, saveMyWithdrawDestinationFn_createServerFn_handler, startWalletDepositFn_createServerFn_handler };

//# sourceMappingURL=platform-payments-function-f5UT93uw.js.map