import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { at as listMeDirectoryFn } from "./api-functions-Bm_HFQTF.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as AuthModalTrigger } from "./auth-modal-oP2J9D6v.js";
import { n as SiteFrame } from "./site-frame-B55LzZUp.js";
//#region src/routes/me.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GROUP_ORDER = [
	"community",
	"products",
	"hubs",
	"join",
	"company",
	"legal"
];
var GROUP_LABELS = {
	community: "Community reporting",
	products: "Products & careers",
	hubs: "Hubs & services",
	join: "Join & contribute",
	company: "Company",
	legal: "Legal"
};
/** Instant fallback so Me paints immediately; replaced when CMS responds. */
var FALLBACK = [
	{
		id: "f1",
		groupKey: "community",
		label: "Community Reporter",
		href: "/reporters/join"
	},
	{
		id: "f2",
		groupKey: "community",
		label: "Reporter updates",
		href: "/reporters"
	},
	{
		id: "f3",
		groupKey: "products",
		label: "CareerBridge Jobs",
		href: "/jobs"
	},
	{
		id: "f4",
		groupKey: "products",
		label: "SokoHub",
		href: "/classifieds"
	},
	{
		id: "f5",
		groupKey: "products",
		label: "EventsHub",
		href: "/eventshub"
	},
	{
		id: "f6",
		groupKey: "products",
		label: "BizConnect",
		href: "/directory"
	},
	{
		id: "f7",
		groupKey: "products",
		label: "StudyHub",
		href: "/courses"
	},
	{
		id: "f8",
		groupKey: "hubs",
		label: "Entertainment",
		href: "/entertainment"
	},
	{
		id: "f9",
		groupKey: "hubs",
		label: "HeartBridge",
		href: "/heartbridge"
	},
	{
		id: "f10",
		groupKey: "hubs",
		label: "Hope Stories",
		href: "/hope"
	},
	{
		id: "f11",
		groupKey: "hubs",
		label: "Wealth Builder",
		href: "/savings"
	},
	{
		id: "f12",
		groupKey: "hubs",
		label: "Advertise",
		href: "/advertise"
	},
	{
		id: "f13",
		groupKey: "join",
		label: "Become an author",
		href: "/register/author"
	},
	{
		id: "f14",
		groupKey: "join",
		label: "Author guidelines",
		href: "/page/author_guidelines"
	},
	{
		id: "f15",
		groupKey: "join",
		label: "Register as employer",
		href: "/register/employer"
	},
	{
		id: "f16",
		groupKey: "company",
		label: "About",
		href: "/about"
	},
	{
		id: "f17",
		groupKey: "company",
		label: "Contact",
		href: "/contact"
	},
	{
		id: "f18",
		groupKey: "legal",
		label: "Privacy",
		href: "/privacy"
	},
	{
		id: "f19",
		groupKey: "legal",
		label: "Terms",
		href: "/terms"
	},
	{
		id: "f20",
		groupKey: "legal",
		label: "Hope Stories · About",
		href: "/hope/about"
	},
	{
		id: "f21",
		groupKey: "legal",
		label: "Hope Stories · Terms",
		href: "/hope/terms"
	},
	{
		id: "f22",
		groupKey: "legal",
		label: "Hope Stories · Privacy",
		href: "/hope/privacy"
	},
	{
		id: "f23",
		groupKey: "legal",
		label: "Hope Stories · Guidelines",
		href: "/hope/guidelines"
	},
	{
		id: "f24",
		groupKey: "legal",
		label: "Hope Stories · Safety",
		href: "/hope/safety"
	},
	{
		id: "f25",
		groupKey: "legal",
		label: "Hope Stories · FAQ",
		href: "/hope/faq"
	},
	{
		id: "f26",
		groupKey: "legal",
		label: "Hope Stories · Contact",
		href: "/hope/contact"
	}
];
function MePage() {
	const { user } = useCurrentUserState();
	const [links, setLinks] = (0, import_react.useState)(FALLBACK);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		listMeDirectoryFn().then((rows) => {
			if (cancelled || !Array.isArray(rows) || !rows.length) return;
			setLinks(rows.map((r) => ({
				id: String(r.id),
				groupKey: String(r.groupKey || r.group_key || "other"),
				label: String(r.label),
				href: String(r.href)
			})));
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, []);
	const groups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const l of links) {
			const k = l.groupKey || "other";
			if (!map.has(k)) map.set(k, []);
			map.get(k).push(l);
		}
		return map;
	}, [links]);
	const orderedKeys = [...GROUP_ORDER.filter((k) => groups.has(k)), ...[...groups.keys()].filter((k) => !GROUP_ORDER.includes(k))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-8 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl text-ink",
				children: "Me"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: "Your shortcuts across LedgerlinePress."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-5 flex flex-wrap gap-2",
				children: user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/my-dashboard",
					className: btnClass + " bg-claret text-sm text-white no-underline",
					children: "Dashboard"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
					mode: "login",
					className: btnClass + " bg-claret text-sm text-white",
					children: "Sign in"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
					mode: "register",
					className: btnClass + " text-sm",
					children: "Create account"
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 space-y-8",
				children: orderedKeys.map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xs font-bold uppercase tracking-wider text-mute",
					children: GROUP_LABELS[key] || key
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 divide-y divide-line rounded-2xl border border-line bg-card",
					children: (groups.get(key) || []).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: item.href,
						className: "flex items-center justify-between px-4 py-3 text-sm font-medium text-ink no-underline hover:bg-slate-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-mute",
							children: "›"
						})]
					}) }, item.id))
				})] }, key))
			})
		]
	}) });
}
//#endregion
export { MePage as component };

//# sourceMappingURL=me-DYMI-2vX.js.map