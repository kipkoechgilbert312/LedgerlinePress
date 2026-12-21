import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Navigate } from "./useNavigate-OMjWysX7.js";
import { a as signOut } from "./client-B0bgDFQM.js";
import { n as hasGateSessionMarker } from "./gate-session-marker-BzJSVLlW.js";
import { n as useCurrentUserState, t as useCurrentUser } from "./use-current-user-Co-LHYs9.js";
//#region src/lib/auth/gates.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
/** Where `RedirectToSignIn` sends signed-out visitors. */
var SIGN_IN_PATH = "/login";
/** Visible while the session is resolving — never a blank screen. */
function SessionLoading({ label = "Opening your dashboard…" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-[50vh] items-center justify-center bg-[#f5f8fa] px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm rounded-2xl border border-[#eff2f5] bg-white p-6 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-widest text-claret",
					children: "LedgerlinePress"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-xl text-ink",
					children: label
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto mt-4 h-2 w-full overflow-hidden rounded-full bg-[#eff2f5]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-full w-1/2 animate-pulse rounded-full bg-claret" })
				})
			]
		})
	});
}
/**
* Render children only when signed in.
* While the session is still loading, show a spinner (not a blank page).
*/
function SignedIn({ children, loading }) {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: loading !== void 0 ? loading : children });
	return user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
}
/**
* Render children only once we KNOW the visitor is signed out.
* Hidden while the session is still loading (avoids flash).
*/
function SignedOut({ children }) {
	const { user, isPending } = useCurrentUserState();
	if (isPending || user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
function RedirectToSignIn({ to = SIGN_IN_PATH, search }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, {
		to,
		search
	});
}
/**
* Guard a dashboard/route: loading → redirect if signed out → children if signed in.
* Prefer this over nesting SignedIn + SignedOut (which used to render a blank page).
*/
function RequireAuth({ children, loadingLabel = "Opening your dashboard…", redirectTo = SIGN_IN_PATH }) {
	const { user, isPending } = useCurrentUserState();
	if (!isPending && !user) {
		if (typeof window !== "undefined") {
			const path = window.location.pathname + window.location.search;
			try {
				sessionStorage.setItem("ll-post-login-redirect", path);
			} catch {}
		}
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, { to: redirectTo });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
function UserButton({ showSignOut = false } = {}) {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
			href: "/my-dashboard",
			className: "flex items-center gap-2 rounded-full pr-1 transition hover:opacity-90",
			title: "Open your dashboard",
			"aria-label": `${label} — open dashboard`,
			children: [user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium hover:text-claret hover:underline underline-offset-4",
				children: label
			})]
		}), showSignOut && !gateSession ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			disabled: signingOut,
			onClick: () => {
				setSigningOut(true);
				signOut({ redirectTo: "/" }).then(() => {
					try {
						window.location.href = "/";
					} catch {}
				}).catch(() => setSigningOut(false));
			},
			className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
			children: signingOut ? "Signing out…" : "Sign out"
		}) : null]
	});
}
/** Explicit sign-out for dashboards only — always returns to homepage. */
function DashboardSignOutButton({ className = "" }) {
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		disabled: signingOut,
		className: className || "cursor-pointer rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60",
		onClick: () => {
			setSigningOut(true);
			signOut().then(() => {
				try {
					sessionStorage.clear();
				} catch {}
				window.location.href = "/";
			}).catch(() => {
				setSigningOut(false);
				window.location.href = "/";
			});
		},
		children: signingOut ? "Signing out…" : "Sign out"
	});
}
//#endregion
export { SessionLoading as a, UserButton as c, SIGN_IN_PATH as i, RedirectToSignIn as n, SignedIn as o, RequireAuth as r, SignedOut as s, DashboardSignOutButton as t };

//# sourceMappingURL=gates-zGuhkLqV.js.map