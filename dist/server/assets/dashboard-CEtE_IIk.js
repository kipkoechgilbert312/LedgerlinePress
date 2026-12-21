import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { n as AuthModalTrigger } from "./auth-modal-Cx0eBylJ.js";
import { a as SessionLoading } from "./gates-zGuhkLqV.js";
import { t as EntertainmentCreatorStudio } from "./entertainment-creator-studio-DitZKvFU.js";
//#region src/routes/entertainment/dashboard.tsx?tsr-split=component
/**
* Entertainment Creator Studio — full workspace (sidebar layout).
*/
var import_jsx_runtime = require_jsx_runtime();
function DashPage() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SessionLoading, { label: "Opening Creator Studio…" });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[100dvh] items-center justify-center bg-[#f5f8fa] px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md rounded-2xl border border-[#eff2f5] bg-white p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold uppercase tracking-wider text-[#7f1733]",
					children: "Entertainment"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 text-2xl font-semibold text-[#181c32]",
					children: "Creator Studio"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-[#7e8299]",
					children: "Sign in with your Entertainment account to upload memes, track performance and manage earnings."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
						mode: "login",
						kind: "entertainment",
						className: btnClass + " bg-[#7f1733] text-white",
						children: "Sign in"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
						mode: "register",
						kind: "entertainment",
						className: btnClass + " border border-[#eff2f5]",
						children: "Register"
					})]
				})
			]
		})
	});
	const name = user.name || user.displayName || user.email?.split?.("@")?.[0] || "Creator";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EntertainmentCreatorStudio, { userName: name });
}
//#endregion
export { DashPage as component };

//# sourceMappingURL=dashboard-CEtE_IIk.js.map