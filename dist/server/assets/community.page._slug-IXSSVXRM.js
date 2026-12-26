import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass } from "./ui-DouVoCoB.js";
import { Ir as invitePageFn, Kr as requestPageDeleteFn, Pr as followPageFn } from "./api-functions-woi-5jPn.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./community.page._slug-BQB2LPbd.js";
import { n as SiteFrame } from "./site-frame-CN0PBM7G.js";
import { t as usePageHref } from "./use-page-href-B0Q-uCTy.js";
//#region src/routes/community.page.$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PageView() {
	const url = usePageHref("");
	const { chrome, page } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [note, setNote] = (0, import_react.useState)("");
	if (!page) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Page not found or banned."
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold",
					children: page.name
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-mute",
					children: [
						page.followers,
						" followers · ",
						page.category
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm",
					children: page.description
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [
						user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							onClick: () => void followPageFn({ data: { pageId: page.id } }).then((m) => setNote(String(m))),
							children: "Follow"
						}) : null,
						user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnLine,
							onClick: () => void invitePageFn({ data: { pageId: page.id } }).then((code) => setNote(`Invite code: ${code} — share /community/page/${page.slug}?invite=${code}`)),
							children: "Invite link"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: btnLine,
							href: `https://wa.me/?text=${encodeURIComponent(page.name + " " + url)}`,
							target: "_blank",
							rel: "noreferrer",
							children: "Share WhatsApp"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							className: btnLine,
							href: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(page.name)}`,
							target: "_blank",
							rel: "noreferrer",
							children: "Share X"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/community",
							className: btnLine,
							children: "Feed"
						}),
						user && user.id === page.ownerId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnLine,
							onClick: () => {
								const mode = confirm("Permanent delete? OK = permanent, Cancel = temporary hide") ? "permanent" : "temporary";
								const reason = prompt("Reason for deletion request") || "";
								if (!reason) return;
								requestPageDeleteFn({ data: {
									pageId: page.id,
									mode,
									reason
								} }).then((m) => setNote(String(m)));
							},
							children: "Request delete"
						}) : null
					]
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-green-700",
					children: note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-8 font-semibold",
					children: "Posts on this page"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-3",
					children: page.posts?.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-lg border border-line p-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold",
								children: p.authorName
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: p.body }),
							p.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								loading: "lazy",
								decoding: "async",
								src: p.imageUrl,
								alt: "",
								className: "mt-2 max-h-64 object-contain"
							}) : null,
							p.videoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
								src: p.videoUrl,
								controls: true,
								className: "mt-2 max-h-64 w-full"
							}) : null
						]
					}, p.id))
				})
			]
		})
	});
}
//#endregion
export { PageView as component };

//# sourceMappingURL=community.page._slug-IXSSVXRM.js.map