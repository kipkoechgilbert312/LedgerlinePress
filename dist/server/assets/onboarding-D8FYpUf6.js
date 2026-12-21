import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Navigate } from "./useNavigate-OMjWysX7.js";
import { a as saveOnboardingIntentFn, i as requestEmailVerificationFn } from "./verification-seo-function-Db6PeOVJ.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { t as Route } from "./onboarding-Dc7cO0-u.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
//#region src/routes/onboarding.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function OnboardingPage() {
	const { chrome, intents } = Route.useLoaderData();
	const { user, isPending } = useCurrentUserState();
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (!isPending && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/join" });
	async function pick(key) {
		setBusy(true);
		try {
			const r = await saveOnboardingIntentFn({ data: {
				intentKey: key,
				accountType: key === "hire" ? "employer" : key === "write" || key === "career" ? "creator" : "reader"
			} });
			setNote(`Great — continuing to ${r.label}.`);
			if (key === "hire") try {
				const v = await requestEmailVerificationFn({ data: {} });
				setNote(r.label + ". " + v.message);
			} catch {}
			setTimeout(() => {
				window.location.href = r.href || "/";
			}, 900);
		} catch (e) {
			setNote(String(e?.message || e));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-3 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: "What are you looking for?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-mute",
					children: "Choose one to continue. Some services need email or system verification before full access."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid gap-3 sm:grid-cols-2",
					children: (intents || []).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						disabled: busy,
						onClick: () => void pick(i.key),
						className: "rounded-xl border border-line bg-card p-4 text-left hover:border-claret",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-lg",
								children: i.icon
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-semibold text-ink",
								children: i.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 text-xs text-mute",
								children: i.description
							})
						]
					}, i.key))
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-green-800",
					children: note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 text-xs text-mute",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/verify-email",
							search: {},
							className: "text-claret underline",
							children: "Verify email"
						}),
						" · ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/contact",
							className: "text-claret underline",
							children: "Contact support"
						})
					]
				})
			]
		})
	});
}
//#endregion
export { OnboardingPage as component };

//# sourceMappingURL=onboarding-D8FYpUf6.js.map