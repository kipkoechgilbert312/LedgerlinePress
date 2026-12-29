import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/eventshub-function.ts?tss-serverfn-split
var server = () => import("./eventshub.server-B3b1dvE-.js");
var listPublicEventsFn_createServerFn_handler = createServerRpc({
	id: "4b59544a80e71909ac2afac26ff534b00ac52d4b7d11326f392fde65b4a4be58",
	name: "listPublicEventsFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => listPublicEventsFn.__executeServer(opts));
var listPublicEventsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listPublicEventsFn_createServerFn_handler, async ({ data }) => (await server()).listPublicEvents(data || {}));
var getPublicEventFn_createServerFn_handler = createServerRpc({
	id: "ae54f64416e28d2ef7a8939be2d6b2fec07ac19253c746228bdb1a7c3e3ab498",
	name: "getPublicEventFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => getPublicEventFn.__executeServer(opts));
var getPublicEventFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getPublicEventFn_createServerFn_handler, async ({ data }) => (await server()).getPublicEvent(data.slug));
var myEventsHubFn_createServerFn_handler = createServerRpc({
	id: "168d10c23c7461a219da76a65998dc755a01a0c7afd831e30258a0516ac43005",
	name: "myEventsHubFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => myEventsHubFn.__executeServer(opts));
var myEventsHubFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(myEventsHubFn_createServerFn_handler, async ({ context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).organizerStats(userId);
});
var organizerSaveEventFn_createServerFn_handler = createServerRpc({
	id: "e7ba3fde2b732025d3b3acf3b47af91abc99e0ed2c423ccafe5f379e3c478128",
	name: "organizerSaveEventFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => organizerSaveEventFn.__executeServer(opts));
var organizerSaveEventFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(organizerSaveEventFn_createServerFn_handler, async ({ data, context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).organizerSaveEvent(userId, data);
});
var adminModerateEventFn_createServerFn_handler = createServerRpc({
	id: "510cb4ddfe60f6d9fa5846b75513696a2e3d1a638462a36fc28c6262e135f0a5",
	name: "adminModerateEventFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => adminModerateEventFn.__executeServer(opts));
var adminModerateEventFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminModerateEventFn_createServerFn_handler, async ({ data, context }) => {
	await requireAdmin(context);
	return (await server()).adminModerateEvent({
		...data,
		actorId: String(context?.userId || "")
	});
});
var adminListPendingEventsFn_createServerFn_handler = createServerRpc({
	id: "ef6f4b4ce85fbd527c14b626aca7dc9676964896de78856312a91f0b45e9b28d",
	name: "adminListPendingEventsFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => adminListPendingEventsFn.__executeServer(opts));
var adminListPendingEventsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListPendingEventsFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context);
	return (await server()).adminListPendingEvents();
});
var registerForEventFn_createServerFn_handler = createServerRpc({
	id: "d097b29d598aeed56f9d5bcc34378c8824150602038fcc9ad0591c29556ebf69",
	name: "registerForEventFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => registerForEventFn.__executeServer(opts));
var registerForEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(registerForEventFn_createServerFn_handler, async ({ data, context }) => {
	const userId = context?.userId;
	return (await server()).registerForEvent({
		...data,
		userId
	});
});
var getEventHubSettingsFn_createServerFn_handler = createServerRpc({
	id: "36561711aea0f9b6cf6d1de7b18e988cc0644834084aecf44a29f2dae99563d6",
	name: "getEventHubSettingsFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => getEventHubSettingsFn.__executeServer(opts));
var getEventHubSettingsFn = createServerFn({ method: "GET" }).handler(getEventHubSettingsFn_createServerFn_handler, async () => (await server()).getEventHubSettings());
var adminSaveEventHubSettingsFn_createServerFn_handler = createServerRpc({
	id: "3db5e65cbfd96ce6fce16b31a27be8b03e7536ec893d01cd199e75d4e672ae57",
	name: "adminSaveEventHubSettingsFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => adminSaveEventHubSettingsFn.__executeServer(opts));
var adminSaveEventHubSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveEventHubSettingsFn_createServerFn_handler, async ({ data, context }) => {
	await requireAdmin(context);
	return (await server()).adminSaveEventHubSettings(data);
});
var getOrganizerProfileFn_createServerFn_handler = createServerRpc({
	id: "cfd0eb7a394281f39708fe3c36567c9c06fde25561627bd42acb3538b09027f1",
	name: "getOrganizerProfileFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => getOrganizerProfileFn.__executeServer(opts));
var getOrganizerProfileFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getOrganizerProfileFn_createServerFn_handler, async ({ context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).getOrganizerProfile(userId);
});
var confirmOrganizerActivationFn_createServerFn_handler = createServerRpc({
	id: "253151d2f1e55247ae285d21d181b5857c1138d23f048ce677c5de152ef7b775",
	name: "confirmOrganizerActivationFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => confirmOrganizerActivationFn.__executeServer(opts));
var confirmOrganizerActivationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d = {}) => d).handler(confirmOrganizerActivationFn_createServerFn_handler, async ({ data, context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).confirmOrganizerActivation(userId, data.ref || `pending-${Date.now()}`);
});
var saveOrganizerPayoutFn_createServerFn_handler = createServerRpc({
	id: "272b229082f432695d6ebd3a812df95fd4c491e888ce14dcc94d69cfb808119d",
	name: "saveOrganizerPayoutFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => saveOrganizerPayoutFn.__executeServer(opts));
var saveOrganizerPayoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveOrganizerPayoutFn_createServerFn_handler, async ({ data, context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).saveOrganizerPayout(userId, data);
});
var saveTicketTypesFn_createServerFn_handler = createServerRpc({
	id: "3be08eda4a8f32c71d366ad7cec6e2d53c1298c8d5e96ee5350f911b80444800",
	name: "saveTicketTypesFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => saveTicketTypesFn.__executeServer(opts));
var saveTicketTypesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveTicketTypesFn_createServerFn_handler, async ({ data, context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).saveTicketTypes(data.eventId, userId, data.types);
});
var listTicketTypesFn_createServerFn_handler = createServerRpc({
	id: "e2458f2d9e7301cc1ef89bc2101100a76cda794f4c423b12fd3c22c3b2685b74",
	name: "listTicketTypesFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => listTicketTypesFn.__executeServer(opts));
var listTicketTypesFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listTicketTypesFn_createServerFn_handler, async ({ data }) => (await server()).listTicketTypes(data.eventId));
var listOrganizerTicketsFn_createServerFn_handler = createServerRpc({
	id: "2111e30aa47516de137b4a585d6ed19bcb806548db60a6273f83d81c10748d27",
	name: "listOrganizerTicketsFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => listOrganizerTicketsFn.__executeServer(opts));
var listOrganizerTicketsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listOrganizerTicketsFn_createServerFn_handler, async ({ context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).listOrganizerTickets(userId);
});
var listOrganizerLedgerFn_createServerFn_handler = createServerRpc({
	id: "bf361fad3427387a5035bd112bda2a6d2ea1b4a390fd87456f76f21558c5aacc",
	name: "listOrganizerLedgerFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => listOrganizerLedgerFn.__executeServer(opts));
var listOrganizerLedgerFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listOrganizerLedgerFn_createServerFn_handler, async ({ context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).listOrganizerLedger(userId);
});
var requestEventWithdrawalFn_createServerFn_handler = createServerRpc({
	id: "83b2dfab29c0b21a278e091aee2ca7a0cb5c9101902be49b6f85838a9c9b7ecc",
	name: "requestEventWithdrawalFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => requestEventWithdrawalFn.__executeServer(opts));
var requestEventWithdrawalFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(requestEventWithdrawalFn_createServerFn_handler, async ({ data, context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).requestEventWithdrawal(userId, data.amountCents, data.method);
});
var listOrganizerWithdrawalsFn_createServerFn_handler = createServerRpc({
	id: "4eba48f7eca72d4a908a0722a06b63e8b982f108cc039a158833cc94db5d0a04",
	name: "listOrganizerWithdrawalsFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => listOrganizerWithdrawalsFn.__executeServer(opts));
var listOrganizerWithdrawalsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listOrganizerWithdrawalsFn_createServerFn_handler, async ({ context }) => {
	const userId = context?.userId;
	if (!userId) throw new Error("Sign in required.");
	return (await server()).listOrganizerWithdrawals(userId);
});
async function requireAdmin(context) {
	await (await server()).assertAdmin(String(context?.userId || ""));
}
var checkInTicketFn_createServerFn_handler = createServerRpc({
	id: "6f528fc27a8fd77b48ff7fe0d86ed7ebbefb8b97695937591b2b8d8e378dd703",
	name: "checkInTicketFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => checkInTicketFn.__executeServer(opts));
var checkInTicketFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(checkInTicketFn_createServerFn_handler, async ({ data, context }) => (await server()).checkInTicket(context.userId, data.code));
var activationQueueFn_createServerFn_handler = createServerRpc({
	id: "2e4183982d72bb66fc0ad0609cf4d0bbb82c5fbbcabe60fa13efabf6fc81a926",
	name: "activationQueueFn",
	filename: "src/lib/news/eventshub-function.ts"
}, (opts) => activationQueueFn.__executeServer(opts));
var activationQueueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(activationQueueFn_createServerFn_handler, async ({ data, context }) => {
	await requireAdmin(context);
	return (await server()).activationQueue(data.approve);
});
//#endregion
export { activationQueueFn_createServerFn_handler, adminListPendingEventsFn_createServerFn_handler, adminModerateEventFn_createServerFn_handler, adminSaveEventHubSettingsFn_createServerFn_handler, checkInTicketFn_createServerFn_handler, confirmOrganizerActivationFn_createServerFn_handler, getEventHubSettingsFn_createServerFn_handler, getOrganizerProfileFn_createServerFn_handler, getPublicEventFn_createServerFn_handler, listOrganizerLedgerFn_createServerFn_handler, listOrganizerTicketsFn_createServerFn_handler, listOrganizerWithdrawalsFn_createServerFn_handler, listPublicEventsFn_createServerFn_handler, listTicketTypesFn_createServerFn_handler, myEventsHubFn_createServerFn_handler, organizerSaveEventFn_createServerFn_handler, registerForEventFn_createServerFn_handler, requestEventWithdrawalFn_createServerFn_handler, saveOrganizerPayoutFn_createServerFn_handler, saveTicketTypesFn_createServerFn_handler };

//# sourceMappingURL=eventshub-function-CPuH7oSx.js.map