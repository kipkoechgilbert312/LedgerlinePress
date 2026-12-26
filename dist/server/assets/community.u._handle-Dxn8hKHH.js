import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass } from "./ui-DouVoCoB.js";
import { $r as startChatFn, Mr as blockUserFn, Si as unfriendFn, ei as submitReportFn, xi as unfollowSocialFn } from "./api-functions-B-o5bB8W.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./community.u._handle-CtSC4AYp.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as usePageHref } from "./use-page-href-B0Q-uCTy.js";
//#region src/routes/community.u.$handle.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ProfilePage() {
	const shareUrl = usePageHref("");
	const { chrome, profile } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [note, setNote] = (0, import_react.useState)("");
	if (!profile) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Profile not found or locked/banned."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-[#e4e6eb] text-2xl font-bold",
						children: profile.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: profile.avatarUrl,
							alt: "",
							className: "h-full w-full object-cover"
						}) : profile.name[0]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "text-2xl font-bold",
							children: profile.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-mute",
							children: ["@", profile.handle]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-mute",
							children: [
								profile.followers,
								" followers · ",
								profile.following,
								" following"
							]
						}),
						profile.locked && !profile.isSelf ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-amber-700",
							children: "This profile is locked. Only the photo may be visible."
						}) : null
					] })]
				}),
				profile.bio ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm",
					children: profile.bio
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [
						user && !profile.isSelf ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								onClick: () => void startChatFn({ data: { otherUserId: profile.userId } }).then((id) => {
									window.location.href = "/community/inbox";
								}),
								children: "Message"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine,
								onClick: () => void unfriendFn({ data: { otherUserId: profile.userId } }).then((m) => setNote(String(m))),
								children: "Unfriend"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine,
								onClick: () => void unfollowSocialFn({ data: { followingId: profile.userId } }).then((m) => setNote(String(m))),
								children: "Unfollow"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine,
								onClick: () => void blockUserFn({ data: { blockedId: profile.userId } }).then((m) => setNote(String(m))),
								children: "Block"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine,
								onClick: () => void submitReportFn({ data: {
									targetType: "user",
									targetId: profile.userId,
									reason: "Suspicious",
									detail: "Reported from profile"
								} }).then((m) => setNote(String(m))),
								children: "Report"
							})
						] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: btnLine,
							href: `https://wa.me/?text=${encodeURIComponent(profile.name + " " + shareUrl)}`,
							target: "_blank",
							rel: "noreferrer",
							children: "WhatsApp"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: btnLine,
							href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(profile.name)}`,
							target: "_blank",
							rel: "noreferrer",
							children: "X"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/community",
							className: btnLine,
							children: "Feed"
						})
					]
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-green-700",
					children: note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-8 font-semibold",
					children: "Posts"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-3",
					children: profile.posts?.length ? profile.posts.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-lg border border-line bg-card p-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p.body }),
							p.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								loading: "lazy",
								decoding: "async",
								src: p.imageUrl,
								alt: "",
								className: "mt-2 max-h-64 rounded object-contain"
							}) : null,
							p.videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
								src: p.videoUrl,
								controls: true,
								className: "mt-2 max-h-64 w-full"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-xs text-mute",
								children: [
									p.likes,
									" likes · ",
									p.views,
									" views"
								]
							})
						]
					}, p.id)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-mute text-sm",
						children: "No public posts."
					})
				})
			]
		})
	});
}
//#endregion
export { ProfilePage as component };

//# sourceMappingURL=community.u._handle-Dxn8hKHH.js.map