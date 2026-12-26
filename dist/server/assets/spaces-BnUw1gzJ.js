import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./spaces-dF2JbDik.js";
import { n as SiteFrame } from "./site-frame-kg0iOQk3.js";
//#region src/routes/spaces/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, currency = "KES") {
	if (!cents) return "Contact for quote";
	return `${currency} ${(cents / 100).toLocaleString()}`;
}
function SpacesHome() {
	const { chrome, categories, featured, plans } = Route.useLoaderData();
	const navigate = useNavigate();
	const [q, setQ] = (0, import_react.useState)("");
	const topCats = categories.filter((c) => !c.parentId);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-line bg-card px-6 py-10 text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-serif text-3xl text-claret",
							children: "Discover services"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mx-auto mt-2 max-w-xl text-sm text-mute",
							children: "Search or browse categories. Providers publish from their space dashboard."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mx-auto mt-6 flex max-w-xl gap-2",
							onSubmit: (e) => {
								e.preventDefault();
								navigate({
									to: "/spaces/search",
									search: { q: q.trim() || void 0 }
								});
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " flex-1",
								placeholder: "Search services…",
								value: q,
								onChange: (e) => setQ(e.target.value)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass,
								children: "Search"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/space-request",
									search: {},
									className: "font-semibold text-claret underline",
									children: "Request a space"
								}),
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/space-dashboard",
									className: "text-claret underline",
									children: "My dashboard"
								}),
								" · ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/earn",
									className: "text-claret underline",
									children: "Earn by reading"
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Browse by category"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4",
						children: topCats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/spaces/category/$slug",
							params: { slug: c.slug },
							className: "rounded-xl border border-line bg-card p-4 hover:border-claret/40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-medium",
								children: c.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 line-clamp-2 text-sm text-mute",
								children: c.description
							})]
						}, c.id))
					})]
				}),
				featured.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Featured & popular"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
						children: featured.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/spaces/$spaceSlug/$serviceSlug",
							params: {
								spaceSlug: s.spaceSlug || "",
								serviceSlug: s.slug
							},
							className: "rounded-xl border border-line bg-card p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "line-clamp-2 font-medium",
									children: s.title
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-mute",
									children: s.spaceName
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm font-medium",
									children: s.priceLabel || money(s.priceCents, s.currency)
								})
							]
						}, s.id))
					})]
				}) : null,
				plans.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-12 rounded-2xl border border-line bg-card p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold",
						children: "Get your own service space"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid gap-4 md:grid-cols-3",
						children: plans.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-line p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "font-semibold",
									children: p.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-mute",
									children: p.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-lg font-bold",
									children: money(p.priceCents, p.currency)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/space-request",
									search: { plan: p.key },
									className: btnClass + " mt-3 inline-block",
									children: ["Choose ", p.name]
								})
							]
						}, p.key))
					})]
				}) : null
			]
		})
	});
}
//#endregion
export { SpacesHome as component };

//# sourceMappingURL=spaces-BnUw1gzJ.js.map