import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_slug-zkHE7iaV.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
//#region src/components/gallery-view.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function GalleryView({ gallery }) {
	const [active, setActive] = (0, import_react.useState)(0);
	const items = gallery.items || [];
	const current = items[active];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "my-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-widest text-claret",
						children: "Gallery"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 font-serif text-3xl font-semibold",
						children: gallery.title
					}),
					gallery.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mute",
						children: gallery.description
					}) : null
				]
			}),
			current ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-hidden rounded-xl border border-line bg-black/5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					loading: "lazy",
					decoding: "async",
					src: current.imageUrl,
					alt: current.altText || current.caption || gallery.title,
					className: "max-h-[70vh] w-full object-contain"
				}), current.caption ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "border-t border-line bg-card px-4 py-2 text-sm text-mute",
					children: current.caption
				}) : null]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "No images in this album yet."
			}),
			items.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4 flex gap-2 overflow-x-auto pb-2",
				children: items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setActive(i),
					className: `h-16 w-20 shrink-0 overflow-hidden rounded border-2 ${i === active ? "border-claret" : "border-transparent opacity-70"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: it.imageUrl,
						alt: "",
						className: "h-full w-full object-cover"
					})
				}, it.id))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 text-xs text-mute",
				children: [
					items.length,
					" photo",
					items.length === 1 ? "" : "s",
					items.length > 1 ? ` · ${active + 1} of ${items.length}` : ""
				]
			})
		]
	});
}
//#endregion
//#region src/routes/gallery/$slug.tsx?tsr-split=component
function GalleryPage() {
	const { gallery, chrome } = Route.useLoaderData();
	if (!gallery || gallery.status !== "published") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-4 py-16 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl",
				children: "Gallery not found"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/galleries",
				className: "mt-4 inline-block text-claret underline",
				children: "All galleries"
			})]
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-4xl px-4 py-8",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GalleryView, { gallery })
		})
	});
}
//#endregion
export { GalleryPage as component };

//# sourceMappingURL=_slug-DTYEsjJH.js.map