import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/job-saves-function.ts?tss-serverfn-split
/** Save or unsave a job for the signed-in reader. */
var toggleJobSaveFn_createServerFn_handler = createServerRpc({
	id: "a427ca67c88039beb71e9d4b6e69bcd6c217734e261b2da2c2dc8fabd1b76d6f",
	name: "toggleJobSaveFn",
	filename: "src/lib/news/job-saves-function.ts"
}, (opts) => toggleJobSaveFn.__executeServer(opts));
var toggleJobSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => {
	const o = d && typeof d === "object" ? d : {};
	return {
		jobId: o.jobId,
		saved: o.saved === true
	};
}).handler(toggleJobSaveFn_createServerFn_handler, async ({ context, data }) => (await import("./job-saves.server-D-2_Wpmb.js")).setJobSaved(context.userId, data.jobId, data.saved));
var getSavedJobsFn_createServerFn_handler = createServerRpc({
	id: "bde21e6d6ea107ce4aa082c1aeb57a09bec453aff56784ce4dd30037766ffcbd",
	name: "getSavedJobsFn",
	filename: "src/lib/news/job-saves-function.ts"
}, (opts) => getSavedJobsFn.__executeServer(opts));
var getSavedJobsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(getSavedJobsFn_createServerFn_handler, async ({ context }) => (await import("./job-saves.server-D-2_Wpmb.js")).loadSavedJobs(context.userId));
//#endregion
export { getSavedJobsFn_createServerFn_handler, toggleJobSaveFn_createServerFn_handler };

//# sourceMappingURL=job-saves-function-BF12hCWw.js.map