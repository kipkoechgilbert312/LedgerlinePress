import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/events-admin-function.ts?tss-serverfn-split
var str = (v, max = 200) => typeof v === "string" ? v.slice(0, max) : "";
var server = () => import("./events-admin.server-CFtzg-RV.js");
var adminListEventsFn_createServerFn_handler = createServerRpc({
	id: "ea9c88db859b3689b73c6c3eef786f22bbbd4d60dc2e2c114bd17d03f4f5bf59",
	name: "adminListEventsFn",
	filename: "src/lib/news/events-admin-function.ts"
}, (opts) => adminListEventsFn.__executeServer(opts));
var adminListEventsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	status: str(d?.status, 20),
	query: str(d?.query, 80)
})).handler(adminListEventsFn_createServerFn_handler, async ({ data, context }) => (await server()).adminListEvents({
	...data,
	adminId: String(context?.userId || "")
}));
var adminEventDetailFn_createServerFn_handler = createServerRpc({
	id: "005cbf714229402728044282a5e99fc8e5cafde90490459ec45c7ab30dcf407d",
	name: "adminEventDetailFn",
	filename: "src/lib/news/events-admin-function.ts"
}, (opts) => adminEventDetailFn.__executeServer(opts));
var adminEventDetailFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ eventId: str(d?.eventId, 120) })).handler(adminEventDetailFn_createServerFn_handler, async ({ data, context }) => (await server()).adminEventDetail({
	...data,
	adminId: String(context?.userId || "")
}));
var adminCancelEventFn_createServerFn_handler = createServerRpc({
	id: "492d00866e1db6d75dc6c4ece523b3dec2778bb610a3e92adc62916dad9300cc",
	name: "adminCancelEventFn",
	filename: "src/lib/news/events-admin-function.ts"
}, (opts) => adminCancelEventFn.__executeServer(opts));
var adminCancelEventFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	eventId: str(d?.eventId, 120),
	reason: str(d?.reason, 500)
})).handler(adminCancelEventFn_createServerFn_handler, async ({ data, context }) => (await server()).adminCancelEvent({
	...data,
	adminId: String(context?.userId || "")
}));
var adminExportAttendeesFn_createServerFn_handler = createServerRpc({
	id: "b7b4b44a336d355f9a1afacdc0f6caea3ea7a7cc03e96fd53a8f171607bc111e",
	name: "adminExportAttendeesFn",
	filename: "src/lib/news/events-admin-function.ts"
}, (opts) => adminExportAttendeesFn.__executeServer(opts));
var adminExportAttendeesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ eventId: str(d?.eventId, 120) })).handler(adminExportAttendeesFn_createServerFn_handler, async ({ data, context }) => (await server()).adminExportAttendees({
	...data,
	adminId: String(context?.userId || "")
}));
var adminUpdateEventTermsFn_createServerFn_handler = createServerRpc({
	id: "ae9027f4d3a70ef72648e01b3cddfe8b24cd8e4618dd46966ab71f3d8dcb92e4",
	name: "adminUpdateEventTermsFn",
	filename: "src/lib/news/events-admin-function.ts"
}, (opts) => adminUpdateEventTermsFn.__executeServer(opts));
var adminUpdateEventTermsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	eventId: str(d?.eventId, 120),
	refundPolicy: str(d?.refundPolicy, 2e3),
	directionsUrl: str(d?.directionsUrl, 500),
	bookingDeadline: str(d?.bookingDeadline, 40)
})).handler(adminUpdateEventTermsFn_createServerFn_handler, async ({ data, context }) => (await server()).adminUpdateEventTerms({
	...data,
	adminId: String(context?.userId || "")
}));
//#endregion
export { adminCancelEventFn_createServerFn_handler, adminEventDetailFn_createServerFn_handler, adminExportAttendeesFn_createServerFn_handler, adminListEventsFn_createServerFn_handler, adminUpdateEventTermsFn_createServerFn_handler };

//# sourceMappingURL=events-admin-function-_q5TqkMI.js.map