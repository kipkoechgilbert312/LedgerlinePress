import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { c as bookmarksFn } from "./api-functions--Y-h8BAz.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./bookmarks-C8R3f5J1.js";
import { n as SiteFrame } from "./site-frame-0HiG-PEz.js";
import { n as RedirectToSignIn } from "./gates-C4f8XkqO.js";
//#region src/routes/bookmarks.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function BookmarksPage() {
	const { chrome, today } = Route.useLoaderData();
	const { user, isPending } = useCurrentUserState();
	const [items, setItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		bookmarksFn().then(setItems).catch(() => setItems([]));
	}, [user?.id]);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "p-8 text-sm text-mute",
		children: "Loading…"
	}) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		today,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-4xl",
				children: "Saved stories"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Articles you bookmarked for later."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-8 divide-y divide-line border-y border-line",
				children: [items.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "py-4 text-sm text-mute",
					children: "No bookmarks yet."
				}) : null, items.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/story/$slug",
							params: { slug: b.slug },
							className: "font-serif text-xl hover:text-claret",
							children: b.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-mute",
							children: [
								b.authorName,
								" · ",
								b.category,
								" · ",
								b.views,
								" views"
							]
						}),
						b.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm",
							children: b.dek
						}) : null
					]
				}, b.id))]
			})
		]
	});
}
//#endregion
export { BookmarksPage as component };

//# sourceMappingURL=bookmarks-CuDka4QD.js.map