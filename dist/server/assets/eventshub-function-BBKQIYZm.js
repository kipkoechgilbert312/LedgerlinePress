import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
//#region src/lib/news/eventshub-function.ts
var listPublicEventsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("4b59544a80e71909ac2afac26ff534b00ac52d4b7d11326f392fde65b4a4be58"));
var getPublicEventFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("ae54f64416e28d2ef7a8939be2d6b2fec07ac19253c746228bdb1a7c3e3ab498"));
var myEventsHubFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("168d10c23c7461a219da76a65998dc755a01a0c7afd831e30258a0516ac43005"));
var organizerSaveEventFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e7ba3fde2b732025d3b3acf3b47af91abc99e0ed2c423ccafe5f379e3c478128"));
var adminModerateEventFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("510cb4ddfe60f6d9fa5846b75513696a2e3d1a638462a36fc28c6262e135f0a5"));
var adminListPendingEventsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("ef6f4b4ce85fbd527c14b626aca7dc9676964896de78856312a91f0b45e9b28d"));
var registerForEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d097b29d598aeed56f9d5bcc34378c8824150602038fcc9ad0591c29556ebf69"));
var getEventHubSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("36561711aea0f9b6cf6d1de7b18e988cc0644834084aecf44a29f2dae99563d6"));
var adminSaveEventHubSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3db5e65cbfd96ce6fce16b31a27be8b03e7536ec893d01cd199e75d4e672ae57"));
var getOrganizerProfileFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("cfd0eb7a394281f39708fe3c36567c9c06fde25561627bd42acb3538b09027f1"));
var confirmOrganizerActivationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d = {}) => d).handler(createSsrRpc("253151d2f1e55247ae285d21d181b5857c1138d23f048ce677c5de152ef7b775"));
var saveOrganizerPayoutFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("272b229082f432695d6ebd3a812df95fd4c491e888ce14dcc94d69cfb808119d"));
var saveTicketTypesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3be08eda4a8f32c71d366ad7cec6e2d53c1298c8d5e96ee5350f911b80444800"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("e2458f2d9e7301cc1ef89bc2101100a76cda794f4c423b12fd3c22c3b2685b74"));
var listOrganizerTicketsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("2111e30aa47516de137b4a585d6ed19bcb806548db60a6273f83d81c10748d27"));
var listOrganizerLedgerFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("bf361fad3427387a5035bd112bda2a6d2ea1b4a390fd87456f76f21558c5aacc"));
var requestEventWithdrawalFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("83b2dfab29c0b21a278e091aee2ca7a0cb5c9101902be49b6f85838a9c9b7ecc"));
var listOrganizerWithdrawalsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4eba48f7eca72d4a908a0722a06b63e8b982f108cc039a158833cc94db5d0a04"));
var checkInTicketFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("6f528fc27a8fd77b48ff7fe0d86ed7ebbefb8b97695937591b2b8d8e378dd703"));
var activationQueueFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("2e4183982d72bb66fc0ad0609cf4d0bbb82c5fbbcabe60fa13efabf6fc81a926"));
//#endregion
export { requestEventWithdrawalFn as _, checkInTicketFn as a, getOrganizerProfileFn as c, listOrganizerTicketsFn as d, listOrganizerWithdrawalsFn as f, registerForEventFn as g, organizerSaveEventFn as h, adminSaveEventHubSettingsFn as i, getPublicEventFn as l, myEventsHubFn as m, adminListPendingEventsFn as n, confirmOrganizerActivationFn as o, listPublicEventsFn as p, adminModerateEventFn as r, getEventHubSettingsFn as s, activationQueueFn as t, listOrganizerLedgerFn as u, saveOrganizerPayoutFn as v, saveTicketTypesFn as y };

//# sourceMappingURL=eventshub-function-BBKQIYZm.js.map