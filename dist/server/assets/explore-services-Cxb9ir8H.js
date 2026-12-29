import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { t as Route } from "./explore-services-CkZ92z7S.js";
import { n as SiteFrame } from "./site-frame-p84fnHUG.js";
import { a as groupServices, i as buildServiceDirectory, n as useHomePrefs, o as searchServices } from "./personalize-panel-DMD49fJC.js";
//#region src/routes/explore-services.tsx?tsr-split=component
/**
* Explore All Services (strategy section 3). A permanent, searchable directory of
* every service the admin has enabled. Anonymous visitors can use all of it. Signed-in
* readers can pin favourites, which only changes their quick links, never this list.
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ExploreServices() {
	const { links, chrome } = Route.useLoaderData();
	const entries = (0, import_react.useMemo)(() => buildServiceDirectory(links), [links]);
	const [query, setQuery] = (0, import_react.useState)("");
	const groups = (0, import_react.useMemo)(() => groupServices(searchServices(entries, query)), [entries, query]);
	const { user, isPending } = useCurrentUserState();
	const home = useHomePrefs();
	const signedIn = !!user && !isPending && home.status === "ready";
	const pinned = signedIn ? entries.filter((e) => home.prefs.pins.includes(e.href)) : [];
	const togglePin = async (href) => {
		const has = home.prefs.pins.includes(href);
		if (!has && home.prefs.pins.length >= 8) return;
		const pins = has ? home.prefs.pins.filter((p) => p !== href) : [...home.prefs.pins, href];
		await home.save({
			...home.prefs,
			pins
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-[1100px] px-3 py-6 sm:px-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl font-bold",
					children: "Explore all services"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-neutral-700",
					children: "Everything LedgerlinePress offers, in one place. Search by name or pick a category."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "service-search",
						className: "sr-only",
						children: "Search services"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "service-search",
						type: "search",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Search services, for example jobs or recipes",
						className: "w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm"
					})]
				}),
				pinned.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "pinned-heading",
					className: "mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "pinned-heading",
						className: "font-serif text-xl font-bold",
						children: "Your pinned services"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 flex flex-wrap gap-2",
						children: pinned.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: e.href,
							className: "inline-flex rounded-full bg-neutral-900 px-3 py-1 text-xs font-bold text-white no-underline",
							children: e.label
						}) }, e.href))
					})]
				}) : null,
				!entries.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-sm text-neutral-600",
					children: "Services are unavailable right now. Please try again shortly."
				}) : !groups.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-8 text-sm text-neutral-600",
					children: [
						"No service matches “",
						query,
						"”. Try a shorter word."
					]
				}) : null,
				groups.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": `cat-${g.category.replace(/\W+/g, "-")}`,
					className: "mt-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: `cat-${g.category.replace(/\W+/g, "-")}`,
						className: "font-serif text-xl font-bold",
						children: g.category
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
						children: g.items.map((e) => {
							const isPinned = signedIn && home.prefs.pins.includes(e.href);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-start justify-between gap-2 rounded-xl border border-neutral-200 bg-white p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: e.href,
									className: "min-w-0 flex-1 no-underline",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-sm font-bold text-neutral-900",
										children: [e.icon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mr-1",
											"aria-hidden": true,
											children: e.icon
										}) : null, e.label]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-0.5 block truncate text-xs text-neutral-500",
										children: e.href
									})]
								}), signedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => togglePin(e.href),
									"aria-pressed": isPinned,
									className: "shrink-0 rounded-md border border-neutral-300 px-2 py-1 text-[11px] font-bold hover:border-rose-500",
									children: isPinned ? "Unpin" : "Pin"
								}) : null]
							}, e.href);
						})
					})]
				}, g.category)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-10 text-xs text-neutral-600",
					children: [
						signedIn ? "Pinning only changes your quick links. This directory always lists every active service. " : "Sign in to pin favourite services. ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/more",
							className: "font-semibold text-rose-700 underline",
							children: "More pages"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							className: "font-semibold text-rose-700 underline",
							children: "Back to the homepage"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { ExploreServices as component };

//# sourceMappingURL=explore-services-Cxb9ir8H.js.map