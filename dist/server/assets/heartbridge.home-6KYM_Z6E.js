import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
//#region src/routes/heartbridge.home.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function HeartBridgeHome() {
	const { user } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[70vh] bg-[#faf7f5]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "border-b border-rose-100 bg-gradient-to-br from-[#2a1218] via-[#3d1a24] to-[#1a0f14] text-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-4xl px-4 py-14 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.22em] text-rose-200",
						children: "LedgerlinePress"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-3 font-serif text-4xl font-semibold sm:text-5xl",
						children: "HeartBridge"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-4 max-w-xl text-sm leading-relaxed text-rose-50/85 sm:text-base",
						children: "Seek advice, share experiences, explore reconciliation with care, and meet people who value respect and growth."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap justify-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/heartbridge",
								className: "rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-rose-400",
								children: "Open Advice Corner"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/heartbridge/partners",
								className: "rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10",
								children: "Find a partner"
							}),
							user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/heartbridge/dashboard",
								className: "rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10",
								children: "My dashboard"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/register/heartbridge",
								className: "rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10",
								children: "Register"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login/heartbridge",
								className: "rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10",
								children: "Sign in"
							})] })
						]
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto grid max-w-4xl gap-4 px-4 py-10 sm:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/heartbridge",
					className: "rounded-2xl border border-rose-100 bg-white p-5 shadow-sm no-underline transition hover:border-rose-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-rose-700",
							children: "Advice"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-serif text-xl text-slate-900",
							children: "Advice Corner"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-slate-600",
							children: "Questions, stories and community guidance."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/heartbridge/partners",
					className: "rounded-2xl border border-rose-100 bg-white p-5 shadow-sm no-underline transition hover:border-rose-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-rose-700",
							children: "Connect"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-serif text-xl text-slate-900",
							children: "Find a partner"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-slate-600",
							children: "Verified members seeking meaningful connection."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/heartbridge/new",
					className: "rounded-2xl border border-rose-100 bg-white p-5 shadow-sm no-underline transition hover:border-rose-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-rose-700",
							children: "Share"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-serif text-xl text-slate-900",
							children: "Post a story"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-slate-600",
							children: "Seek advice or share a respectful experience."
						})
					]
				})
			]
		})]
	}) });
}
//#endregion
export { HeartBridgeHome as component };

//# sourceMappingURL=heartbridge.home-6KYM_Z6E.js.map