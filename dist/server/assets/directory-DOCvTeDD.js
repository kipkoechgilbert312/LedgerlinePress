import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { o as inputClass } from "./ui-DouVoCoB.js";
import { u as listDirectoryFn } from "./revenue-features-function-UQJapYoD.js";
import { t as Route } from "./directory-CX5J-0Ps.js";
import { n as SiteFrame } from "./site-frame-BiKwL-BA.js";
import { t as PageAd } from "./page-ad-DjmYygA7.js";
import { t as HubCategoryBar } from "./hub-category-bar-dWp5N9vE.js";
//#region src/routes/directory/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function DirectoryFeed() {
	const { chrome, listings: initial, hubCats } = Route.useLoaderData();
	const [listings, setListings] = (0, import_react.useState)(initial || []);
	const [q, setQ] = (0, import_react.useState)("");
	const [cat, setCat] = (0, import_react.useState)("");
	async function search(nextCat = cat) {
		let list = (await listDirectoryFn({ data: { q: q || void 0 } }).catch(() => ({ listings: [] }))).listings || [];
		if (nextCat) list = list.filter((b) => String(b.category || "").toLowerCase().includes(nextCat.toLowerCase()));
		setListings(list);
	}
	const visible = cat ? (listings || []).filter((b) => String(b.category || "").toLowerCase().includes(cat.toLowerCase())) : listings || [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-6 sm:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl text-ink sm:text-3xl",
						children: "BizConnect"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "Business directory"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass + " rounded-full",
							placeholder: "Search businesses…",
							value: q,
							onChange: (e) => setQ(e.target.value)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-full bg-sky-800 px-4 py-2 text-sm font-semibold text-white",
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
					pageKey: "directory",
					className: "my-4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: [visible.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-2xl border border-sky-100 bg-white p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-semibold text-ink",
									children: b.name
								}), b.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800",
									children: "Verified"
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-mute",
								children: [
									b.category,
									" · ",
									b.city
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 line-clamp-3 text-sm text-slate-700",
								children: b.summary
							}),
							b.phone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: `tel:${b.phone}`,
								className: "mt-3 inline-block text-sm font-semibold text-sky-800",
								children: b.phone
							}) : null
						]
					}, b.id)), !visible.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "col-span-full rounded-2xl border border-dashed border-sky-200 py-16 text-center text-sm text-mute",
						children: "No businesses listed yet."
					}) : null]
				})
			]
		})
	});
}
//#endregion
export { DirectoryFeed as component };

//# sourceMappingURL=directory-DOCvTeDD.js.map