import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { ln as listCommunityReporterPostsFn } from "./api-functions-B-o5bB8W.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as routeParent } from "./route-parent-CcsexGIa.js";
import { t as PageAd } from "./page-ad-DiUgOAzA.js";
import { n as T } from "./site-copy-5g5Dh7MV.js";
import { t as FairHomeFeed } from "./fair-home-feed-BPzKlOhG.js";
//#region src/routes/reporters.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ReportersUpdatesPage() {
	const [posts, setPosts] = (0, import_react.useState)([]);
	const [err, setErr] = (0, import_react.useState)("");
	const [ready, setReady] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		listCommunityReporterPostsFn({ data: { limit: 48 } }).then((r) => {
			const payload = r && typeof r === "object" ? r : {};
			const list = Array.isArray(payload.posts) ? payload.posts : Array.isArray(payload.submissions) ? payload.submissions : Array.isArray(payload) ? payload : [];
			setPosts(list);
		}).catch((e) => {
			setPosts([]);
			setErr(e?.message || "Could not load updates");
		}).finally(() => setReady(true));
	}, []);
	const stories = posts.map((p) => ({
		id: String(p.id),
		slug: p.slug || p.id,
		title: p.title || p.headline || "Community update",
		category: p.category || "community",
		coverUrl: p.coverUrl || p.cover_url || p.imageUrl || p.image_url || "",
		publishedOn: p.publishedAt || p.published_at || p.createdAt || p.created_at,
		excerpt: p.excerpt || p.body || p.caption || "",
		authorName: p.displayName || p.display_name || p.authorName || "Reporter"
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "mx-auto mb-6 max-w-6xl rounded-3xl border-b-8 border-amber-400 bg-slate-950 p-7 text-white sm:p-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "font-serif text-4xl font-bold",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "reporters_title" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 max-w-xl text-white/80",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "reporters_text" })
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
			pageKey: "reporters",
			className: "mb-4"
		}), !ready ? null : err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-red-800",
			children: err
		}) : posts.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-16 text-center text-sm text-mute",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "reporters_no_published_community_reports_yet" })
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ll-zigzag space-y-6",
			children: [posts.map((p) => {
				const img = p.coverUrl || p.cover_url || p.imageUrl || p.image_url;
				const title = p.title || p.headline || "Community update";
				const body = p.excerpt || p.caption || p.body || "";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "overflow-hidden rounded-2xl border border-line bg-white shadow-sm",
					children: [img ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: img,
						alt: "",
						className: "aspect-[16/10] w-full object-cover",
						loading: "lazy"
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] font-semibold uppercase tracking-wide text-claret",
								children: [
									p.category || "Community",
									" · ",
									p.displayName || p.display_name || "Reporter"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-1 text-lg font-semibold text-ink",
								children: title
							}),
							body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 line-clamp-4 text-sm leading-relaxed text-mute",
								children: String(body).slice(0, 400)
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap gap-3 text-xs text-mute",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["👍 ", p.likes || 0] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["💬 ", p.comments || 0] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "reporters_share" }) })
								]
							})
						]
					})]
				}, p.id);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "border-t border-line pt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mb-3 text-sm font-bold uppercase tracking-wide text-ink",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "reporters_you_may_also_like" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FairHomeFeed, {
					stories,
					limit: 12,
					adsEnabled: true,
					jobsEnabled: false
				})]
			})]
		})]
	})] });
}
var SplitComponent = routeParent(ReportersUpdatesPage);
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=reporters-CLG0-UNJ.js.map