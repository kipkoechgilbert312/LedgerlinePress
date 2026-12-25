import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./corrections-SS2fe_Xr.js";
import { t as InfoPage } from "./info-page-CK27FaXc.js";
//#region src/routes/corrections.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function Page() {
	const data = Route.useLoaderData();
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoPage, { data: {
		key: "page",
		title: "Ledgerline",
		summary: "",
		body: "This page is loading or temporarily unavailable. Please try again from the front page.",
		chrome: {
			siteName: "Ledgerline",
			tagline: "Press. Community. Progress.",
			contactEmail: "",
			contactPhone: "",
			contactAddress: "",
			adsEnabled: false,
			adsenseClient: "",
			adSlotHome: "",
			adSlotStory: "",
			adSlotRail: "",
			adNetworks: [],
			logoUrl: "/logo.svg",
			showLogo: true,
			showSiteName: true,
			showTagline: true,
			rates: {
				currency: "KES",
				post: 0,
				view: 0,
				like: 0,
				share: 0,
				comment: 0,
				referral: 0,
				payoutDay: 25,
				autoPayout: false,
				minPayout: 0
			},
			minWords: 300,
			maxWords: 2500,
			allowVideos: true,
			autoApproveThreshold: 0,
			requirePhoneOtp: false,
			requireEmailVerify: false,
			categories: [],
			socialLinks: []
		}
	} });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InfoPage, { data });
};
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=corrections-BM-VNkaG.js.map