import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-GJGPx8Uo.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
import { n as T } from "./site-copy-DqQesaOr.js";
//#region src/lib/news/social-public-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
/** Public: enabled social links the admin added (Telegram, Facebook, …). */
var listPublicSocialLinksFn = createServerFn({ method: "GET" }).handler(createSsrRpc("db482797a71a4b9a5caa3ac81341212bfb3e0282f01fcaf619431cb9ccec4f8c"));
//#endregion
//#region src/routes/more.tsx?tsr-split=component
/**
* "More" (bottom navigation). Shows the social channels the admin added
* (Telegram, Facebook, X, YouTube …). No sign-in or account links here.
*/
var import_jsx_runtime = require_jsx_runtime();
var BRANDS = {
	telegram: {
		bg: "from-sky-400 to-blue-600",
		glyph: "✈",
		label: "Telegram"
	},
	facebook: {
		bg: "from-blue-500 to-blue-700",
		glyph: "f",
		label: "Facebook"
	},
	x: {
		bg: "from-zinc-700 to-black",
		glyph: "𝕏",
		label: "X"
	},
	youtube: {
		bg: "from-red-500 to-red-700",
		glyph: "▶",
		label: "YouTube"
	},
	instagram: {
		bg: "from-fuchsia-500 via-pink-500 to-orange-400",
		glyph: "◎",
		label: "Instagram"
	},
	linkedin: {
		bg: "from-sky-600 to-blue-800",
		glyph: "in",
		label: "LinkedIn"
	},
	tiktok: {
		bg: "from-zinc-900 to-zinc-700",
		glyph: "♪",
		label: "TikTok"
	},
	whatsapp: {
		bg: "from-emerald-400 to-green-600",
		glyph: "✆",
		label: "WhatsApp"
	},
	github: {
		bg: "from-slate-700 to-slate-900",
		glyph: "</>",
		label: "GitHub"
	},
	threads: {
		bg: "from-zinc-800 to-black",
		glyph: "@",
		label: "Threads"
	},
	link: {
		bg: "from-slate-500 to-slate-700",
		glyph: "↗",
		label: "Website"
	}
};
function brandFor(icon) {
	return BRANDS[icon] || BRANDS.link;
}
function hostOf(url) {
	try {
		return new URL(url).host.replace(/^www\./, "");
	} catch {
		return url;
	}
}
function MorePage() {
	const [links, setLinks] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		listPublicSocialLinksFn().then((rows) => {
			if (!cancelled) setLinks(Array.isArray(rows) ? rows : []);
		}).catch(() => {
			if (!cancelled) setLinks([]);
		});
		return () => {
			cancelled = true;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 pb-16 pt-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-claret p-7 text-white shadow-xl sm:p-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-2xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-bold uppercase tracking-[0.22em] text-amber-300",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "more_kicker" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "more_title" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 max-w-md text-sm text-white/75",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "more_text" })
				})
			]
		}), links === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-10 text-center text-sm text-slate-500",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "more_loading_channels" })
		}) : links.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-10 rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "more_our_social_channels_will_appear_here_soo" }), " "]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "ll-mosaic mt-8 grid gap-3 sm:grid-cols-2",
			children: links.map((l) => {
				const b = brandFor(l.icon);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: l.url,
					target: "_blank",
					rel: "noopener noreferrer",
					className: "group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: `flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${b.bg} text-lg font-black text-white shadow-md`,
							"aria-hidden": "true",
							children: b.glyph
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate font-semibold text-slate-900",
								children: l.name || b.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate text-xs text-slate-500",
								children: hostOf(l.url)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-lg text-slate-400 transition group-hover:translate-x-1 group-hover:text-claret",
							"aria-hidden": "true",
							children: "›"
						})
					]
				}) }, l.id);
			})
		})]
	}) });
}
//#endregion
export { MorePage as component };

//# sourceMappingURL=more-td_7HFYi.js.map