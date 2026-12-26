import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as listPressPackagesFn, r as listPressReleasesFn } from "./press-wire-function-Bp_JwKsn.js";
//#region src/routes/press/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PressWirePage() {
	const [packages, setPackages] = (0, import_react.useState)([]);
	const [releases, setReleases] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [enabled, setEnabled] = (0, import_react.useState)(true);
	async function load(search = q) {
		const [p, list] = await Promise.all([listPressPackagesFn(), listPressReleasesFn({ data: { q: search || void 0 } })]);
		setEnabled(p.enabled);
		setPackages(p.packages || []);
		setReleases(list.releases || []);
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Press wire"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-mute",
			children: "Currently unavailable."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-4xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-3xl font-semibold",
					children: "Press release wire"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "Companies distribute official releases across Ledgerline. Packages start from paid placement."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/press/submit",
					className: "rounded-full bg-claret px-4 py-2 text-sm font-semibold text-white",
					children: "Submit a release"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Packages"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid gap-3 sm:grid-cols-3",
					children: packages.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line bg-card p-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-mute",
								children: p.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-lg font-semibold",
								children: [
									(p.priceCents / 100).toLocaleString(),
									" ",
									p.currency
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-2 space-y-0.5 text-xs text-mute",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [p.daysFeatured, " days on wire"] }),
									p.includeHomepage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Homepage strip" }) : null,
									p.includeNewsletter ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Newsletter window" }) : null
								]
							})
						]
					}, p.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-10 flex gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					load();
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "flex-1 rounded-lg border border-line px-3 py-2 text-sm",
					placeholder: "Search releases…",
					value: q,
					onChange: (e) => setQ(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-paper",
					children: "Search"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-6 space-y-3",
				children: [releases.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs text-mute",
							children: [
								r.featured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-claret/10 px-2 py-0.5 font-semibold text-claret",
									children: "Featured"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: r.companyName }),
								r.publishedAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", String(r.publishedAt).slice(0, 10)] }) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-display text-lg font-semibold",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/press/$slug",
								params: { slug: r.slug },
								className: "hover:text-claret",
								children: r.title
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 line-clamp-2 text-sm text-mute",
							children: r.summary
						})
					]
				}, r.id)), !releases.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-8 text-center text-mute",
					children: "No published releases yet."
				}) : null]
			})
		]
	});
}
//#endregion
export { PressWirePage as component };

//# sourceMappingURL=press-A3Zd6W5q.js.map