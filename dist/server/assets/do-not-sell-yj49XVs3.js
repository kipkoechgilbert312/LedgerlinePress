import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./do-not-sell-ZZ7bkh_8.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
//#region src/routes/do-not-sell.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function DoNotSellPage() {
	const { chrome } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-2xl space-y-4 px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: "Do not sell or share my personal information"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "LedgerlinePress respects applicable privacy rights. Use cookie settings on any page to limit analytics and advertising cookies. Contact us to request access or deletion of account data."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "list-disc pl-5 text-sm space-y-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-claret underline",
							onClick: () => {
								try {
									localStorage.setItem("ll-cookie-consent", "essential");
									window.location.reload();
								} catch {}
							},
							children: "Essential cookies only"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/privacy",
							className: "text-claret underline",
							children: "Privacy policy"
						}) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/contact",
							className: "text-claret underline",
							children: "Contact"
						}) })
					]
				})
			]
		})
	});
};
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=do-not-sell-yj49XVs3.js.map