import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/eventshub-completion-function.ts
var str = (v, max = 200) => typeof v === "string" ? v.slice(0, max) : "";
/** Public: a paid booking starts an STK push. The ticket is issued only by the verified callback. */
var startPaidBookingFn = createServerFn({ method: "POST" }).validator((d) => ({
	eventId: str(d?.eventId, 120),
	ticketTypeId: str(d?.ticketTypeId, 120),
	name: str(d?.name, 120),
	email: str(d?.email, 200),
	phone: str(d?.phone, 40),
	tickets: Math.min(10, Math.max(1, Math.floor(Number(d?.tickets) || 1)))
})).handler(createSsrRpc("3f517efc6143ac3a45c22f12698a1f4d8761054521a9118a627bda4cf5acbf9e"));
/** Signed-in attendee or organiser asks for a refund on a paid booking. */
var requestRefundFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	registrationId: str(d?.registrationId, 120),
	by: d?.by === "organiser" ? "organiser" : "attendee",
	reason: str(d?.reason, 500)
})).handler(createSsrRpc("ba7f9e33ebe4075209f3be2bdfd18215cd891f52f1910cd2fbc319f42e26b6a5"));
/** Admin: approve (with the provider's refund reference) or reject a refund. */
var decideRefundFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	requestId: str(d?.requestId, 120),
	action: d?.action === "reject" ? "reject" : "approve",
	providerRef: str(d?.providerRef, 120)
})).handler(createSsrRpc("ac86681636f6ed38e4e0ac2f75693210e80e89c361ea00b38f0a3ebb0ea7554f"));
/** Admin: approve, reject, or mark a payout paid (with the provider's reference). */
var decideWithdrawalFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	withdrawalId: str(d?.withdrawalId, 120),
	action: d?.action === "reject" || d?.action === "mark_paid" ? d.action : "approve",
	note: str(d?.note, 500),
	providerRef: str(d?.providerRef, 120)
})).handler(createSsrRpc("1176923d8d37a88664d39900f364d458744e0e12db241cc09a80b63ea52f497b"));
var resolveRefundDueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	registrationId: str(d?.registrationId, 120),
	providerRef: str(d?.providerRef, 120),
	note: str(d?.note, 500)
})).handler(createSsrRpc("5c1373d2737ce23e838ccac928b5d30156fb5f25dcce1f2b491e43b7cd29c57d"));
var statementReconciliationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ csv: typeof d?.csv === "string" ? d.csv.slice(0, 2e6) : "" })).handler(createSsrRpc("9511dd6c735f624a3933093197a1adb447cf0fbd0d62650d7305436578e9e64f"));
var listAdminFinanceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("a7c3445bde16e9c83728f611c5db7547eddbc382049778d0e656d85b53b748f0"));
var reconciliationReportFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("959dbb4a3c7e30ab59e39c35d7544af3b14ba539be22c05bbb4b5360c9065107"));
/** Signed-in attendee: their own tickets, grouped by event. */
var myTicketHistoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("f1c96288e5960e829eaca7e78a8b70c6f421627b9ccd00b3ee9920b72f3611a7"));
/** Guest attendee: email plus a ticket code or M-Pesa receipt for the same booking. */
var guestTicketHistoryFn = createServerFn({ method: "POST" }).validator((d) => ({
	email: str(d?.email, 200),
	code: str(d?.code, 40),
	receipt: str(d?.receipt, 60)
})).handler(createSsrRpc("b3ea4ccfbb1b3df9412cd2a7d8b2939bd9a85c948e74b8ad456727efdfbfb8a7"));
var organizerRegistrationsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("08d5641b11cd3c04d60a9350e0943b5211a033d12fc80e25307cd1554cfb77d3"));
var addModerationNoteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({
	eventId: str(d?.eventId, 120),
	note: str(d?.note, 500)
})).handler(createSsrRpc("00556a87a63ca94f19eb359443ab5c547f3fb90539a060e091405f7e63e2ac3a"));
var listEventAuditFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => ({ eventId: str(d?.eventId, 120) })).handler(createSsrRpc("6636860e69da2f5b3f24f209908f3a4101ca099db5e306e2fe11349168835d65"));
/** Public: a buyer's booking status, found by the booking reference they were given. */
var bookingStatusFn = createServerFn({ method: "POST" }).validator((d) => ({ bookingRef: str(d?.bookingRef, 16).toUpperCase() })).handler(createSsrRpc("d1a4143c427883d10ebac60310bab9bb05c856e26516e480144f1dee65be5ad8"));
//#endregion
export { guestTicketHistoryFn as a, myTicketHistoryFn as c, requestRefundFn as d, resolveRefundDueFn as f, decideWithdrawalFn as i, organizerRegistrationsFn as l, statementReconciliationFn as m, bookingStatusFn as n, listAdminFinanceFn as o, startPaidBookingFn as p, decideRefundFn as r, listEventAuditFn as s, addModerationNoteFn as t, reconciliationReportFn as u };

//# sourceMappingURL=eventshub-completion-function-DvpmC88A.js.map