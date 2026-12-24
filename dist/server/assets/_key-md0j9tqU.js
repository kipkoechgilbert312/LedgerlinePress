import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./_key-BILjlq-b.js";
import { n as SiteFrame } from "./site-frame-Dr3BNUpV.js";
//#region src/routes/how-it-works/$key.tsx?tsr-split=component
/** Map feature key → service URL to return to after reading */
var import_jsx_runtime = require_jsx_runtime();
function ContinueBox({ featureHref, featureLabel, position }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: position === "top" ? "mt-4 rounded-xl border border-claret/30 bg-claret/5 p-4" : "mt-10 rounded-xl border border-claret/40 bg-claret/5 p-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm font-semibold text-ink",
				children: position === "top" ? "Read this guide first" : "Finished reading?"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-mute",
				children: position === "top" ? "Understand how this service works, then register (or sign in) to continue." : "Register or sign in to use this service. If you already have an account, go straight back."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: btnClass + " inline-flex items-center justify-center no-underline",
						children: "Register to continue"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "inline-flex items-center rounded-lg border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink hover:border-claret",
						children: "Sign in"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: featureHref,
						className: "inline-flex items-center rounded-lg border border-line px-4 py-2 text-sm font-semibold text-claret hover:bg-card",
						children: ["← Back to ", featureLabel]
					})
				]
			})
		]
	});
}
function HowItWorksPage() {
	const { chrome, terms, all, key, featureHref, featureLabel } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-mute",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/how-it-works",
							className: "text-claret",
							children: "All features"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: featureHref,
							className: "text-claret",
							children: featureLabel
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl text-claret",
					children: terms?.title || `How ${featureLabel} works`
				}),
				terms?.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: terms?.summary
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContinueBox, {
					featureHref,
					featureLabel,
					position: "top"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose mt-8 max-w-none whitespace-pre-wrap text-ink",
					children: terms?.body_md || "Information for this feature will appear here once LedgerlinePress publishes it. Check back soon, or contact support."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContinueBox, {
					featureHref,
					featureLabel,
					position: "bottom"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-12 font-serif text-lg",
					children: "Other features"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: (all || []).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: t.feature_key },
						className: t.feature_key === key ? "font-semibold text-claret" : "text-ink hover:text-claret",
						children: t.title
					}), t.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-mute",
						children: [" — ", t.summary]
					}) : null] }, t.feature_key))
				})
			]
		})
	});
}
//#endregion
export { HowItWorksPage as component };

//# sourceMappingURL=_key-md0j9tqU.js.map