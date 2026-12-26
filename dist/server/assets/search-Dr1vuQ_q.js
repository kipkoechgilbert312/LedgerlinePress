import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./search-B3B9eUur.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
//#region src/routes/spaces/search.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, c = "KES") {
	return cents ? `${c} ${(cents / 100).toLocaleString()}` : "Contact for quote";
}
function SearchPage() {
	const { chrome, result, categories } = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = useNavigate();
	const [q, setQ] = (0, import_react.useState)(search.q || "");
	const top = categories.filter((c) => !c.parentId);
	function go(patch) {
		navigate({
			to: "/spaces/search",
			search: {
				...search,
				...patch,
				page: patch.page ?? 1
			}
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Search services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					className: "mt-4 flex flex-wrap gap-2",
					onSubmit: (e) => {
						e.preventDefault();
						go({ q: q.trim() || void 0 });
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " min-w-[200px] flex-1",
							value: q,
							onChange: (e) => setQ(e.target.value),
							placeholder: "Keywords…"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass,
							value: search.category || "",
							onChange: (e) => go({ category: e.target.value || void 0 }),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "All categories"
							}), top.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: c.slug,
								children: c.name
							}, c.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass,
							children: "Search"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm text-mute",
					children: [result.total.toLocaleString(), " results"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: result.services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/spaces/$spaceSlug/$serviceSlug",
						params: {
							spaceSlug: s.spaceSlug || "",
							serviceSlug: s.slug
						},
						className: "rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "font-medium",
								children: s.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 line-clamp-2 text-sm text-mute",
								children: s.summary
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs text-mute",
								children: s.spaceName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm font-medium",
								children: s.priceLabel || money(s.priceCents, s.currency)
							})
						]
					}, s.id))
				}),
				result.hasMore ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass + " mt-6",
					onClick: () => go({ page: (search.page || 1) + 1 }),
					children: "Load more"
				}) : null
			]
		})
	});
}
//#endregion
export { SearchPage as component };

//# sourceMappingURL=search-Dr1vuQ_q.js.map