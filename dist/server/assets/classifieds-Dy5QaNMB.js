import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { o as inputClass } from "./ui-DouVoCoB.js";
import { c as listClassifiedsFn } from "./revenue-features-function-UQJapYoD.js";
import { t as Route } from "./classifieds-BJm9i2bW.js";
import { n as SiteFrame } from "./site-frame-BiKwL-BA.js";
import { t as PageAd } from "./page-ad-DjmYygA7.js";
import { t as HubCategoryBar } from "./hub-category-bar-dWp5N9vE.js";
//#region src/routes/classifieds/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents) {
	if (cents == null) return "";
	return `KES ${(Number(cents) / 100).toLocaleString(void 0, { maximumFractionDigits: 0 })}`;
}
function ClassifiedsFeed() {
	const { chrome, listings, hubCats } = Route.useLoaderData();
	const [cat, setCat] = (0, import_react.useState)("");
	const [q, setQ] = (0, import_react.useState)("");
	const [items, setItems] = (0, import_react.useState)(listings || []);
	(0, import_react.useEffect)(() => {
		setItems(listings || []);
	}, [listings]);
	async function search(nextCat = cat) {
		const res = await listClassifiedsFn({ data: {
			category: nextCat || void 0,
			q: q || void 0
		} }).catch(() => ({ listings: [] }));
		setItems(res.listings || []);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-6 sm:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl text-ink sm:text-3xl",
						children: "SokoHub"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "Marketplace listings"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " rounded-full",
							placeholder: "Search…",
							value: q,
							onChange: (e) => setQ(e.target.value),
							onKeyDown: (e) => e.key === "Enter" && void search()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-full bg-teal-800 px-4 py-2 text-sm font-semibold text-white",
							onClick: () => void search(),
							children: "Search"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubCategoryBar, {
						categories: hubCats.map((c) => ({
							slug: c.slug,
							name: c.name
						})),
						active: cat,
						onSelect: (s) => {
							setCat(s);
							search(s);
						}
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "classifieds",
					className: "my-4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: [(items || []).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/classifieds/$slug",
						params: { slug: item.slug || item.id },
						className: "overflow-hidden rounded-2xl border border-teal-100 bg-white shadow-sm no-underline transition hover:shadow-md",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "aspect-[16/10] bg-teal-50",
							children: item.imageUrl || item.coverUrl || item.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: item.imageUrl || item.coverUrl || item.image_url,
								alt: "",
								className: "h-full w-full object-cover",
								loading: "lazy"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-full items-center justify-center text-teal-200",
								children: "Listing"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[11px] font-semibold uppercase tracking-wide text-teal-700",
									children: [item.category || item.categoryName || "Listing", item.city ? ` · ${item.city}` : ""]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-1 text-[15px] font-semibold text-ink",
									children: item.title
								}),
								item.priceCents != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm font-semibold text-teal-800",
									children: money(item.priceCents)
								}) : null
							]
						})]
					}, item.id)), !(items || []).length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "col-span-full rounded-2xl border border-dashed border-teal-200 py-16 text-center text-sm text-mute",
						children: "No listings yet."
					}) : null]
				})
			]
		})
	});
}
//#endregion
export { ClassifiedsFeed as component };

//# sourceMappingURL=classifieds-Dy5QaNMB.js.map