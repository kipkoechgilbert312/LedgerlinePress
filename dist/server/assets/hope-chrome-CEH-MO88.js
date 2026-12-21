import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
//#region src/components/hope-chrome.tsx
var import_jsx_runtime = require_jsx_runtime();
var POLICY_LINKS = [
	{
		to: "/hope/about",
		label: "About"
	},
	{
		to: "/hope/terms",
		label: "Terms"
	},
	{
		to: "/hope/privacy",
		label: "Privacy"
	},
	{
		to: "/hope/guidelines",
		label: "Guidelines"
	},
	{
		to: "/hope/safety",
		label: "Safety"
	},
	{
		to: "/hope/faq",
		label: "FAQ"
	},
	{
		to: "/hope/monetization",
		label: "Monetization"
	},
	{
		to: "/hope/cookies",
		label: "Cookies"
	},
	{
		to: "/hope/contact",
		label: "Contact"
	}
];
function HopeNav() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
		className: "flex flex-wrap gap-2 text-sm",
		"aria-label": "Hope Stories",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/hope",
				className: "rounded-full border border-line px-3 py-1 font-semibold hover:border-claret",
				children: "Feed"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/hope/new",
				className: "rounded-full border border-line px-3 py-1 hover:border-claret",
				children: "Share story"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/hope/dashboard",
				className: "rounded-full border border-line px-3 py-1 hover:border-claret",
				children: "Dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/hope/settings",
				className: "rounded-full border border-line px-3 py-1 hover:border-claret",
				children: "Settings"
			})
		]
	});
}
function HopeFooter() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: "mt-16 border-t border-line bg-paper/80",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-5xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-lg font-semibold text-claret",
					children: "Hope Stories"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 max-w-xl text-sm text-mute",
					children: "Real assistance and survival stories. Verify before you give. Report scams."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 flex flex-wrap gap-x-4 gap-y-2 text-sm",
					children: POLICY_LINKS.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: l.to,
						className: "text-ink/80 underline-offset-2 hover:text-claret hover:underline",
						children: l.label
					}) }, l.to))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 text-xs text-mute",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/",
							className: "hover:text-claret",
							children: "Ledgerline home"
						}),
						" · ",
						"Part of Ledgerline community publishing"
					]
				})
			]
		})
	});
}
//#endregion
export { HopeNav as n, HopeFooter as t };

//# sourceMappingURL=hope-chrome-CEH-MO88.js.map