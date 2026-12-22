import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { i as submitClaim } from "./claims-DCUJQJF7.js";
//#region src/lib/news/claim-function.ts?tss-serverfn-split
var submitClaimFn_createServerFn_handler = createServerRpc({
	id: "91aae0676705badc1b4a7c9c740641229cc0b3f5ec98a3f52248dc0cb3f723e1",
	name: "submitClaimFn",
	filename: "src/lib/news/claim-function.ts"
}, (opts) => submitClaimFn.__executeServer(opts));
var submitClaimFn = createServerFn({ method: "POST" }).validator((input) => input).handler(submitClaimFn_createServerFn_handler, async ({ data }) => {
	try {
		return {
			ok: true,
			message: `Claim submitted (${await submitClaim(data)}). Admin will verify.`
		};
	} catch (e) {
		return {
			ok: false,
			error: e instanceof Error ? e.message : "Could not submit claim."
		};
	}
});
//#endregion
export { submitClaimFn_createServerFn_handler };

//# sourceMappingURL=claim-function-DdowICqt.js.map