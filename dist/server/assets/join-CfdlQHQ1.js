import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { t as assertRegistrationAllowedFn } from "./site-controls-function-tFUQa-_j.js";
import { n as RoleRegisterPanel } from "./role-auth-panel-BENennls.js";
import { t as Route } from "./join-UZaO0Bjp.js";
import { n as SiteFrame } from "./site-frame-kg0iOQk3.js";
//#region src/routes/join.tsx?tsr-split=component
/**
* /join — entry for invites and referrals.
* ?invite=CODE → author registration with code autofilled
* ?ref=CODE → reader registration with referral autofilled (or author if path is author)
* Default form is author registration; hub lists all pathways.
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function JoinPage() {
	const search = Route.useSearch();
	const navigate = useNavigate();
	const [blocked, setBlocked] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		try {
			const inv = (search.invite || "").trim();
			const ref = (search.ref || "").trim();
			if (inv) sessionStorage.setItem("ll-invite", inv);
			if (ref) sessionStorage.setItem("ll-ref", ref);
			if (!inv && ref) navigate({
				to: "/register/reader",
				search: { ref },
				replace: true
			});
		} catch {}
	}, [
		search.invite,
		search.ref,
		navigate
	]);
	(0, import_react.useEffect)(() => {
		assertRegistrationAllowedFn().then((r) => {
			if (!r.allowed) setBlocked(r.message || "Registration disabled");
		}).catch(() => null);
	}, []);
	if (blocked) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-[50vh] flex-col items-center justify-center px-4 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-serif text-2xl text-claret",
				children: "Registration closed"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 max-w-md text-sm text-mute",
				children: blocked
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "mt-6 text-sm font-semibold text-claret",
				children: "Sign in"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl px-4 pt-6 text-sm text-mute",
		children: [
			"Looking for another pathway?",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/register",
				className: "font-semibold text-claret hover:underline",
				children: "All contributor types"
			}),
			" · ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/register/reader",
				className: "font-semibold text-claret hover:underline",
				children: "Reader account"
			}),
			" · ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/subscribe",
				className: "font-semibold text-claret hover:underline",
				children: "Email subscribe only"
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleRegisterPanel, { kind: "author" })] });
}
//#endregion
export { JoinPage as component };

//# sourceMappingURL=join-CfdlQHQ1.js.map