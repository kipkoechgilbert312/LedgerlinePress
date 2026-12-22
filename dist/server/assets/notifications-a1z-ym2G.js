import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./notifications-DqCc8Qii.js";
import { n as SiteFrame, r as UserNotificationsBanner } from "./site-frame-D6kHQdLt.js";
//#region src/routes/notifications.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
var SplitComponent = function NotificationsPage() {
	const { chrome } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl space-y-4 px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Notifications"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "Approvals, comments, payments, and security notices appear here when your account is signed in."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserNotificationsBanner, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/account",
							className: "text-claret underline",
							children: "Account settings"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/desk",
							className: "text-claret underline",
							children: "Writing desk"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/author/dashboard",
							className: "text-claret underline",
							children: "Author dashboard"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/earn",
							className: "text-claret underline",
							children: "Earn"
						})
					]
				})
			]
		})
	});
};
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=notifications-a1z-ym2G.js.map