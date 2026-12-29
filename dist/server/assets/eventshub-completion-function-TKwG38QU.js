import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/eventshub-completion-function.ts?tss-serverfn-split
var server = () => import("./eventshub-completion.server-CKNyEn7Y.js");
var str = (v, max = 200) => typeof v === "string" ? v.slice(0, max) : "";
/** Public: a paid booking starts an STK push. The ticket is issued only by the verified callback. */
var startPaidBookingFn_createServerFn_handler = createServerRpc({
	id: "3f517efc6143ac3a45c22f12698a1f4d8761054521a9118a627bda4cf5acbf9e",
	name: "startPaidBookingFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => startPaidBookingFn.__executeServer(opts));
var startPaidBookingFn = createServerFn({ method: "POST" }).validator((d) => ({
	eventId: str(d?.eventId, 120),
	ticketTypeId: str(d?.ticketTypeId, 120),
	name: str(d?.name, 120),
	email: str(d?.email, 200),
	phone: str(d?.phone, 40),
	tickets: Math.min(10, Math.max(1, Math.floor(Number(d?.tickets) || 1)))
})).handler(startPaidBookingFn_createServerFn_handler, async ({ data }) => (await server()).startPaidBooking(data));
var requestRefundFn_createServerFn_handler = createServerRpc({
	id: "ba7f9e33ebe4075209f3be2bdfd18215cd891f52f1910cd2fbc319f42e26b6a5",
	name: "requestRefundFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => requestRefundFn.__executeServer(opts));
var requestRefundFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	registrationId: str(d?.registrationId, 120),
	by: d?.by === "organiser" ? "organiser" : "attendee",
	reason: str(d?.reason, 500)
})).handler(requestRefundFn_createServerFn_handler, async ({ data, context }) => {
	const userId = String(context?.userId || "");
	if (!userId) throw new Error("Sign in required.");
	return (await server()).requestRefund({
		...data,
		userId
	});
});
var decideRefundFn_createServerFn_handler = createServerRpc({
	id: "ac86681636f6ed38e4e0ac2f75693210e80e89c361ea00b38f0a3ebb0ea7554f",
	name: "decideRefundFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => decideRefundFn.__executeServer(opts));
var decideRefundFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	requestId: str(d?.requestId, 120),
	action: d?.action === "reject" ? "reject" : "approve",
	providerRef: str(d?.providerRef, 120)
})).handler(decideRefundFn_createServerFn_handler, async ({ data, context }) => (await server()).decideRefund({
	...data,
	adminId: String(context?.userId || "")
}));
var decideWithdrawalFn_createServerFn_handler = createServerRpc({
	id: "1176923d8d37a88664d39900f364d458744e0e12db241cc09a80b63ea52f497b",
	name: "decideWithdrawalFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => decideWithdrawalFn.__executeServer(opts));
var decideWithdrawalFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	withdrawalId: str(d?.withdrawalId, 120),
	action: d?.action === "reject" || d?.action === "mark_paid" ? d.action : "approve",
	note: str(d?.note, 500),
	providerRef: str(d?.providerRef, 120)
})).handler(decideWithdrawalFn_createServerFn_handler, async ({ data, context }) => (await server()).decideWithdrawal({
	...data,
	adminId: String(context?.userId || "")
}));
var resolveRefundDueFn_createServerFn_handler = createServerRpc({
	id: "5c1373d2737ce23e838ccac928b5d30156fb5f25dcce1f2b491e43b7cd29c57d",
	name: "resolveRefundDueFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => resolveRefundDueFn.__executeServer(opts));
var resolveRefundDueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	registrationId: str(d?.registrationId, 120),
	providerRef: str(d?.providerRef, 120),
	note: str(d?.note, 500)
})).handler(resolveRefundDueFn_createServerFn_handler, async ({ data, context }) => (await server()).resolveRefundDue({
	...data,
	adminId: String(context?.userId || "")
}));
var statementReconciliationFn_createServerFn_handler = createServerRpc({
	id: "9511dd6c735f624a3933093197a1adb447cf0fbd0d62650d7305436578e9e64f",
	name: "statementReconciliationFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => statementReconciliationFn.__executeServer(opts));
var statementReconciliationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ csv: typeof d?.csv === "string" ? d.csv.slice(0, 2e6) : "" })).handler(statementReconciliationFn_createServerFn_handler, async ({ data, context }) => (await server()).statementReconciliation({
	...data,
	adminId: String(context?.userId || "")
}));
var listAdminFinanceFn_createServerFn_handler = createServerRpc({
	id: "a7c3445bde16e9c83728f611c5db7547eddbc382049778d0e656d85b53b748f0",
	name: "listAdminFinanceFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => listAdminFinanceFn.__executeServer(opts));
var listAdminFinanceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(listAdminFinanceFn_createServerFn_handler, async ({ context }) => (await server()).listAdminFinance(String(context?.userId || "")));
var reconciliationReportFn_createServerFn_handler = createServerRpc({
	id: "959dbb4a3c7e30ab59e39c35d7544af3b14ba539be22c05bbb4b5360c9065107",
	name: "reconciliationReportFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => reconciliationReportFn.__executeServer(opts));
var reconciliationReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(reconciliationReportFn_createServerFn_handler, async ({ context }) => (await server()).reconciliationReport(String(context?.userId || "")));
var myTicketHistoryFn_createServerFn_handler = createServerRpc({
	id: "f1c96288e5960e829eaca7e78a8b70c6f421627b9ccd00b3ee9920b72f3611a7",
	name: "myTicketHistoryFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => myTicketHistoryFn.__executeServer(opts));
var myTicketHistoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(myTicketHistoryFn_createServerFn_handler, async ({ context }) => (await server()).myTicketHistory(String(context?.userId || "")));
var guestTicketHistoryFn_createServerFn_handler = createServerRpc({
	id: "b3ea4ccfbb1b3df9412cd2a7d8b2939bd9a85c948e74b8ad456727efdfbfb8a7",
	name: "guestTicketHistoryFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => guestTicketHistoryFn.__executeServer(opts));
var guestTicketHistoryFn = createServerFn({ method: "POST" }).validator((d) => ({
	email: str(d?.email, 200),
	code: str(d?.code, 40),
	receipt: str(d?.receipt, 60)
})).handler(guestTicketHistoryFn_createServerFn_handler, async ({ data }) => (await server()).guestTicketHistory(data));
var organizerRegistrationsFn_createServerFn_handler = createServerRpc({
	id: "08d5641b11cd3c04d60a9350e0943b5211a033d12fc80e25307cd1554cfb77d3",
	name: "organizerRegistrationsFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => organizerRegistrationsFn.__executeServer(opts));
var organizerRegistrationsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(organizerRegistrationsFn_createServerFn_handler, async ({ context }) => (await server()).organizerRegistrations(String(context?.userId || "")));
var addModerationNoteFn_createServerFn_handler = createServerRpc({
	id: "00556a87a63ca94f19eb359443ab5c547f3fb90539a060e091405f7e63e2ac3a",
	name: "addModerationNoteFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => addModerationNoteFn.__executeServer(opts));
var addModerationNoteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	eventId: str(d?.eventId, 120),
	note: str(d?.note, 500)
})).handler(addModerationNoteFn_createServerFn_handler, async ({ data, context }) => (await server()).addModerationNote({
	...data,
	adminId: String(context?.userId || "")
}));
var listEventAuditFn_createServerFn_handler = createServerRpc({
	id: "6636860e69da2f5b3f24f209908f3a4101ca099db5e306e2fe11349168835d65",
	name: "listEventAuditFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => listEventAuditFn.__executeServer(opts));
var listEventAuditFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ eventId: str(d?.eventId, 120) })).handler(listEventAuditFn_createServerFn_handler, async ({ data, context }) => (await server()).listEventAudit({
	...data,
	adminId: String(context?.userId || "")
}));
var bookingStatusFn_createServerFn_handler = createServerRpc({
	id: "d1a4143c427883d10ebac60310bab9bb05c856e26516e480144f1dee65be5ad8",
	name: "bookingStatusFn",
	filename: "src/lib/news/eventshub-completion-function.ts"
}, (opts) => bookingStatusFn.__executeServer(opts));
var bookingStatusFn = createServerFn({ method: "POST" }).validator((d) => ({ bookingRef: str(d?.bookingRef, 16).toUpperCase() })).handler(bookingStatusFn_createServerFn_handler, async ({ data }) => (await server()).bookingStatusByRef(data));
//#endregion
export { addModerationNoteFn_createServerFn_handler, bookingStatusFn_createServerFn_handler, decideRefundFn_createServerFn_handler, decideWithdrawalFn_createServerFn_handler, guestTicketHistoryFn_createServerFn_handler, listAdminFinanceFn_createServerFn_handler, listEventAuditFn_createServerFn_handler, myTicketHistoryFn_createServerFn_handler, organizerRegistrationsFn_createServerFn_handler, reconciliationReportFn_createServerFn_handler, requestRefundFn_createServerFn_handler, resolveRefundDueFn_createServerFn_handler, startPaidBookingFn_createServerFn_handler, statementReconciliationFn_createServerFn_handler };

//# sourceMappingURL=eventshub-completion-function-TKwG38QU.js.map