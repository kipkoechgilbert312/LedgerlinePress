import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/events-discovery-function.ts
/**
* Public events homepage. Built from public, cached candidates. The reader's county is
* passed in only to order the "Popular near you" rail; it is not stored.
*/
var getEventDiscoveryFn = createServerFn({ method: "POST" }).validator((d) => ({ counties: Array.isArray(d?.counties) ? d.counties.filter((c) => typeof c === "string").slice(0, 3) : [] })).handler(createSsrRpc("f228d1f746d97dd9a2795cbd340c63b92bf26450b0adbe201fe72860d58d4b6d"));
/** Public: records one genuine view (after the page was visible and analytics consent is given). */
var recordEventViewFn = createServerFn({ method: "POST" }).validator((d) => ({
	eventId: typeof d?.eventId === "string" ? d.eventId.slice(0, 120) : "",
	token: typeof d?.token === "string" ? d.token.slice(0, 100) : ""
})).handler(createSsrRpc("b0f5392072f70e139ebc58bf835ea697ad6238c6e10f2111a4fca956104ecf9e"));
/** Admin: set or clear an editor's pick. */
var setEditorPickFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	eventId: typeof d?.eventId === "string" ? d.eventId.slice(0, 120) : "",
	pick: d?.pick === true,
	order: Number(d?.order) || 0
})).handler(createSsrRpc("4f1713efa372ced2b4e52f6958d260b25aa16390b2ff239487b7c6d7292b0842"));
/** Admin: the events the editors can pick from. */
var editorPickCandidatesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("9c5b971f6490caaab34423da974f0001fb118de54097a819c5dba6d8749973f7"));
//#endregion
export { setEditorPickFn as i, getEventDiscoveryFn as n, recordEventViewFn as r, editorPickCandidatesFn as t };

//# sourceMappingURL=events-discovery-function-BHHJZBRA.js.map