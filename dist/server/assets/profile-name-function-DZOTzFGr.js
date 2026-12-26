import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/profile-name-function.ts?tss-serverfn-split
/** Signed-in user updates their own display name. */
var updateMyProfileFn_createServerFn_handler = createServerRpc({
	id: "7f7f46d8811143d7b1deeb5680532aed1c0b16e162d7c376390900356ae20a57",
	name: "updateMyProfileFn",
	filename: "src/lib/news/profile-name-function.ts"
}, (opts) => updateMyProfileFn.__executeServer(opts));
var updateMyProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ displayName: String(d?.displayName ?? "").trim().slice(0, 80) })).handler(updateMyProfileFn_createServerFn_handler, async ({ data, context }) => {
	if (!data.displayName) throw new Error("Display name is required.");
	const { getSql } = await import("./db-CQ_dS0bo.js").then((n) => n.t);
	await (await getSql())`update profiles set display_name = ${data.displayName} where user_id = ${context.userId}`;
	return {
		ok: true,
		displayName: data.displayName
	};
});
//#endregion
export { updateMyProfileFn_createServerFn_handler };

//# sourceMappingURL=profile-name-function-DZOTzFGr.js.map