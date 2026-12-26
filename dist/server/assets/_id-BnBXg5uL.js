import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, r as areaClass } from "./ui-DouVoCoB.js";
import { Bt as addEntertainmentCommentFn, Qt as getEntertainmentPostFn, Zt as followEntertainmentCreatorFn, an as toggleEntertainmentLikeFn, nn as reportEntertainmentFn, rn as saveEntertainmentPostFn } from "./api-functions-B-o5bB8W.js";
import { t as Route } from "./_id-D_1A-pM7.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as RequireAuthButton } from "./require-auth-action-B7341EY0.js";
import { t as CrossDiscoveryRail } from "./cross-discovery-rail-DETtZjss.js";
//#region src/routes/entertainment/$id.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PostDetail() {
	const { id } = Route.useParams();
	const [data, setData] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [comment, setComment] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	async function load() {
		try {
			const res = await getEntertainmentPostFn({ data: { id } });
			setData(res);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Not found");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [id]);
	if (error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-sm text-mute",
		children: error
	}) });
	if (!data?.post) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-sm text-mute",
		children: "Loading…"
	}) });
	const p = data.post;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-2xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/entertainment",
				className: "text-sm text-fuchsia-700 underline",
				children: "← Entertainment"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
				className: "mt-4 overflow-hidden rounded-2xl border border-line bg-card shadow-sm",
				children: [p.mediaUrl ? p.mediaType === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
					src: p.mediaUrl,
					controls: true,
					className: "w-full bg-black"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					loading: "lazy",
					decoding: "async",
					src: p.mediaUrl,
					alt: "",
					className: "w-full object-contain bg-muted"
				}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-serif text-2xl text-ink",
							children: p.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-mute",
							children: [
								p.authorName,
								" · ",
								p.views,
								" views · ",
								p.likes,
								" likes · ",
								p.commentsCount,
								" comments"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 whitespace-pre-wrap text-sm leading-relaxed text-ink",
							children: p.caption
						}),
						p.hashtags ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-xs text-fuchsia-800",
							children: p.hashtags
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthButton, {
									className: btnLine,
									onClick: async () => {
										await toggleEntertainmentLikeFn({ data: { postId: p.id } });
										load();
									},
									children: data.liked ? "Unlike" : "Like"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthButton, {
									className: btnLine,
									onClick: async () => {
										await saveEntertainmentPostFn({ data: { postId: p.id } });
										load();
									},
									children: data.saved ? "Saved" : "Save"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthButton, {
									className: btnLine,
									onClick: async () => {
										await followEntertainmentCreatorFn({ data: { creatorId: p.userId } });
										setMsg("Follow updated.");
									},
									children: "Follow creator"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuthButton, {
									className: btnLine,
									onClick: async () => {
										await reportEntertainmentFn({ data: {
											postId: p.id,
											reason: "Reported from post page"
										} });
										setMsg("Report submitted.");
									},
									children: "Report"
								})
							]
						}),
						msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-teal-800",
							children: msg
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl",
						children: "Comments"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 space-y-2",
						onSubmit: async (e) => {
							e.preventDefault();
							try {
								await addEntertainmentCommentFn({ data: {
									postId: p.id,
									body: comment
								} });
								setComment("");
								load();
							} catch (err) {
								setMsg(err instanceof Error ? err.message : "Could not comment");
							}
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							rows: 3,
							value: comment,
							onChange: (e) => setComment(e.target.value),
							placeholder: "Add a comment…"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "submit",
							className: btnClass + " bg-fuchsia-600 text-white",
							children: "Post comment"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 space-y-3",
						children: (data.comments || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl border border-line bg-card p-3 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-ink",
								children: c.authorName
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-mute",
								children: c.body
							})]
						}, c.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrossDiscoveryRail, {
				placement: "entertainment_detail",
				kind: "entertainment",
				category: p.category || "memes",
				title: p.title,
				excludeIds: [p.id],
				heading: "More laughs, news & opportunities"
			})
		]
	}) });
}
//#endregion
export { PostDetail as component };

//# sourceMappingURL=_id-BnBXg5uL.js.map