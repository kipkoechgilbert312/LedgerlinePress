import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as relativeTime, t as categoryLabel } from "./format-hOCwUd0d.js";
import { t as Route } from "./football-BN1VKByb.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
import { n as TeamFavoritesStrip, t as LiveScoresStrip } from "./football-widgets-CUTIbdld.js";
//#region src/routes/football/index.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function FootballPage() {
	const data = Route.useLoaderData();
	const sports = [...data.stories ?? [], ...data.trending ?? []].filter((s) => /sport|football|soccer/i.test(s.category || "") || /sport|football|soccer/i.test(s.title || ""));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome: data.chrome,
		today: data.today,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-b border-line px-3 py-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-lg font-bold",
					children: "Football"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute",
					children: "Live scores, your teams, and match news"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveScoresStrip, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TeamFavoritesStrip, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between border-b border-line px-3 py-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-bold",
					children: "Football news"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "text-xs text-mute",
					children: "All news"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-line",
				children: (sports.length ? sports : data.stories ?? []).slice(0, 30).map((story) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/story/$slug",
					params: { slug: story.slug },
					className: "flex gap-3 px-3 py-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-mute",
							children: [
								categoryLabel(story.category),
								" · ",
								relativeTime(story.publishedOn)
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mt-0.5 text-[15px] font-semibold leading-snug",
							children: story.title
						})]
					})
				}) }, story.id))
			})
		]
	});
}
//#endregion
export { FootballPage as component };

//# sourceMappingURL=football-D9n24XC5.js.map