import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
import { n as buildDiscovery } from "./event-discovery-DSuqHB0o.js";
//#region src/lib/news/events-discovery-function.ts?tss-serverfn-split
/**
* Public events homepage. Built from public, cached candidates. The reader's county is
* passed in only to order the "Popular near you" rail; it is not stored.
*/
var getEventDiscoveryFn_createServerFn_handler = createServerRpc({
	id: "f228d1f746d97dd9a2795cbd340c63b92bf26450b0adbe201fe72860d58d4b6d",
	name: "getEventDiscoveryFn",
	filename: "src/lib/news/events-discovery-function.ts"
}, (opts) => getEventDiscoveryFn.__executeServer(opts));
var getEventDiscoveryFn = createServerFn({ method: "POST" }).validator((d) => ({ counties: Array.isArray(d?.counties) ? d.counties.filter((c) => typeof c === "string").slice(0, 3) : [] })).handler(getEventDiscoveryFn_createServerFn_handler, async ({ data }) => {
	const events = await (await import("./events-discovery.server-BBMjiKpB.js")).publicDiscoveryCandidates();
	return buildDiscovery(events, { counties: data.counties });
});
var recordEventViewFn_createServerFn_handler = createServerRpc({
	id: "b0f5392072f70e139ebc58bf835ea697ad6238c6e10f2111a4fca956104ecf9e",
	name: "recordEventViewFn",
	filename: "src/lib/news/events-discovery-function.ts"
}, (opts) => recordEventViewFn.__executeServer(opts));
var recordEventViewFn = createServerFn({ method: "POST" }).validator((d) => ({
	eventId: typeof d?.eventId === "string" ? d.eventId.slice(0, 120) : "",
	token: typeof d?.token === "string" ? d.token.slice(0, 100) : ""
})).handler(recordEventViewFn_createServerFn_handler, async ({ data }) => (await import("./events-discovery.server-BBMjiKpB.js")).recordEventView(data));
var setEditorPickFn_createServerFn_handler = createServerRpc({
	id: "4f1713efa372ced2b4e52f6958d260b25aa16390b2ff239487b7c6d7292b0842",
	name: "setEditorPickFn",
	filename: "src/lib/news/events-discovery-function.ts"
}, (opts) => setEditorPickFn.__executeServer(opts));
var setEditorPickFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	eventId: typeof d?.eventId === "string" ? d.eventId.slice(0, 120) : "",
	pick: d?.pick === true,
	order: Number(d?.order) || 0
})).handler(setEditorPickFn_createServerFn_handler, async ({ data, context }) => (await import("./events-discovery.server-BBMjiKpB.js")).setEditorPick({
	...data,
	adminId: String(context?.userId || "")
}));
var editorPickCandidatesFn_createServerFn_handler = createServerRpc({
	id: "9c5b971f6490caaab34423da974f0001fb118de54097a819c5dba6d8749973f7",
	name: "editorPickCandidatesFn",
	filename: "src/lib/news/events-discovery-function.ts"
}, (opts) => editorPickCandidatesFn.__executeServer(opts));
var editorPickCandidatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(editorPickCandidatesFn_createServerFn_handler, async ({ context }) => (await import("./events-discovery.server-BBMjiKpB.js")).editorPickCandidates(String(context?.userId || "")));
//#endregion
export { editorPickCandidatesFn_createServerFn_handler, getEventDiscoveryFn_createServerFn_handler, recordEventViewFn_createServerFn_handler, setEditorPickFn_createServerFn_handler };

//# sourceMappingURL=events-discovery-function-_fpcPnx-.js.map