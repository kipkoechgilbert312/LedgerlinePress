import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as RoleRegisterPanel, t as RoleAuthPanel } from "./role-auth-panel-BuCtdqG2.js";
//#region src/components/auth-modal.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var AuthModalContext = (0, import_react.createContext)(null);
function useAuthModal() {
	const ctx = (0, import_react.useContext)(AuthModalContext);
	if (!ctx) return {
		open: false,
		mode: "login",
		kind: "author",
		openAuth: (_opts) => {
			if (typeof window !== "undefined") {
				const mode = _opts?.mode || "login";
				const kind = _opts?.kind || "author";
				window.location.href = mode === "register" ? `/register/${kind === "community_reporter" ? "reporter" : kind}` : `/login/${kind === "community_reporter" ? "reporter" : kind}`;
			}
		},
		closeAuth: () => {},
		setMode: () => {},
		setKind: () => {}
	};
	return ctx;
}
var ROLE_TABS = [
	{
		id: "subscriber",
		label: "Reader"
	},
	{
		id: "author",
		label: "Author"
	},
	{
		id: "community_reporter",
		label: "Reporter"
	},
	{
		id: "employer",
		label: "Employer"
	},
	{
		id: "career_seeker",
		label: "Job seeker"
	},
	{
		id: "heartbridge",
		label: "HeartBridge"
	},
	{
		id: "hope_contributor",
		label: "Hope"
	},
	{
		id: "soko_seller",
		label: "SokoHub"
	},
	{
		id: "savings",
		label: "Wealth"
	},
	{
		id: "business_connect",
		label: "Business"
	},
	{
		id: "entertainment",
		label: "Entertainment"
	},
	{
		id: "event_organizer",
		label: "EventsHub"
	},
	{
		id: "admin",
		label: "Staff"
	}
];
function AuthModalProvider({ children }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [mode, setMode] = (0, import_react.useState)("login");
	const [kind, setKind] = (0, import_react.useState)("author");
	const titleId = (0, import_react.useId)();
	const openAuth = (0, import_react.useCallback)((opts) => {
		if (opts?.mode) setMode(opts.mode);
		if (opts?.kind) setKind(opts.kind);
		setOpen(true);
	}, []);
	const closeAuth = (0, import_react.useCallback)(() => setOpen(false), []);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const prev = document.body.style.overflow;
		document.body.style.overflow = "hidden";
		const onKey = (e) => {
			if (e.key === "Escape") closeAuth();
		};
		window.addEventListener("keydown", onKey);
		return () => {
			document.body.style.overflow = prev;
			window.removeEventListener("keydown", onKey);
		};
	}, [open, closeAuth]);
	const value = (0, import_react.useMemo)(() => ({
		open,
		mode,
		kind,
		openAuth,
		closeAuth,
		setMode,
		setKind
	}), [
		open,
		mode,
		kind,
		openAuth,
		closeAuth
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AuthModalContext.Provider, {
		value,
		children: [children, open ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "fixed inset-0 z-[200] flex items-end justify-center sm:items-center",
			role: "presentation",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "absolute inset-0 bg-slate-950/55 backdrop-blur-[2px] transition-opacity",
				"aria-label": "Close authentication",
				onClick: closeAuth
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": titleId,
				className: "relative z-[201] flex max-h-[min(92vh,880px)] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-200 bg-white shadow-2xl sm:mx-4 sm:rounded-3xl dark:border-slate-700 dark:bg-slate-900",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500 dark:text-slate-400",
							children: "LedgerlinePress"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: titleId,
							className: "font-serif text-xl text-slate-900 dark:text-white",
							children: mode === "login" ? "Sign in" : "Create account"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800",
							onClick: closeAuth,
							"aria-label": "Close",
							children: "×"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-b border-slate-100 px-5 py-3 dark:border-slate-800",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "flex-1 rounded-lg py-2 text-sm font-semibold transition " + (mode === "login" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-600 dark:text-slate-300"),
								onClick: () => setMode("login"),
								children: "Sign in"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "flex-1 rounded-lg py-2 text-sm font-semibold transition " + (mode === "register" ? "bg-white text-slate-900 shadow-sm dark:bg-slate-700 dark:text-white" : "text-slate-600 dark:text-slate-300"),
								onClick: () => setMode("register"),
								children: "Create account"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "mb-1 block text-[11px] font-semibold uppercase tracking-wide text-slate-500",
								children: "Account type"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-medium text-slate-900 shadow-sm outline-none focus:border-slate-400 dark:border-slate-600 dark:bg-slate-800 dark:text-white",
								value: kind,
								onChange: (e) => setKind(e.target.value),
								children: ROLE_TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: t.id,
									children: t.label
								}, t.id))
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex-1 overflow-y-auto px-1 pb-6 pt-2",
						children: mode === "login" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleAuthPanel, {
							kind,
							variant: "modal",
							onRequestRegister: () => setMode("register")
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleRegisterPanel, {
							kind,
							variant: "modal",
							onRequestLogin: () => setMode("login")
						})
					})
				]
			})]
		}) : null]
	});
}
/** Button that opens the auth modal (falls back to routes if provider missing). */
function AuthModalTrigger({ mode = "login", kind = "author", className, children }) {
	const { openAuth } = useAuthModal();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className,
		onClick: () => openAuth({
			mode,
			kind
		}),
		children
	});
}
//#endregion
export { AuthModalTrigger as n, AuthModalProvider as t };

//# sourceMappingURL=auth-modal-DLlztvZn.js.map