import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Navigate } from "./useNavigate-OMjWysX7.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass, r as areaClass, t as Field } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import "node:crypto";
createServerFn({ method: "GET" }).handler(createSsrRpc("5102cb18aa7c7523aea6c1fa831557c76c9f19e7b2c97625e792995e2a9a7e7e"));
createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("9fadc39e6aff375b48914e1594603972f23ae0a0cce36d5cf76538021462b506"));
createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("94cdf24ed7c3092b28a10355f02d7fa21d5139afb16a2737409e3b197c721640"));
var profileGateFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("dccee491130d682b52b6a95d668349d905ae7b1178f52790e05eea1e757f5891"));
var completeProfileFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("4c6fa94d45532d10348468898a4b665dd1b9d22e4ce259561cacfcbd4d0fbe79"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("5921d6b077ed6bc9bfbdbf9b69c524cba4bb687bb1400265b037df7a273510ba"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("5ae75a9fa1c4c98c94db54fa6baf8a1e9a56b4674f519727645c3751a16e7149"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("9bb68fb3c4869b57991deefc79901437751b973aff9e491a9c97505e7b43711a"));
createServerFn({ method: "POST" }).validator((input) => input).handler(createSsrRpc("d5ba0f36bc600fe2b30bfd210806f876d642f420e59675209e9e8b660bf4d8ec"));
createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(createSsrRpc("d8ff232667ead5b94fd372f450a87d3ea05a85e98161a1a9756fded61d744826"));
//#endregion
//#region src/routes/complete-profile.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CompleteProfilePage() {
	const { user, isPending } = useCurrentUserState();
	const [handle, setHandle] = (0, import_react.useState)("");
	const [displayName, setDisplayName] = (0, import_react.useState)("");
	const [shortBio, setShortBio] = (0, import_react.useState)("");
	const [dob, setDob] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [avatarUrl, setAvatarUrl] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [gate, setGate] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		profileGateFn().then(setGate).catch(() => null);
	}, [user?.id]);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", { className: "min-h-screen bg-paper" });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/join" });
	if (gate?.canPublish) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/desk" });
	async function save(e) {
		e.preventDefault();
		setBusy(true);
		setErr("");
		setMsg("");
		try {
			const res = await completeProfileFn({ data: {
				handle,
				displayName,
				shortBio,
				dateOfBirth: dob,
				phone,
				avatarUrl
			} });
			setMsg(res.message);
			setGate(await profileGateFn());
		} catch (ex) {
			setErr(ex instanceof Error ? ex.message : "Could not save profile.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto min-h-screen max-w-lg bg-paper px-6 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "text-sm font-semibold text-claret",
				children: "Ledgerline"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-4 font-serif text-4xl",
				children: "Complete your profile"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Your account stays inactive for posting until this is filled. You must be 18 or older. Profile photo is optional — if you skip it, no placeholder is shown publicly."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-8 space-y-4",
				onSubmit: (e) => void save(e),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Username (public)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							required: true,
							value: handle,
							onChange: (e) => setHandle(e.target.value),
							placeholder: "jaramogi"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Display name (one name is fine)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: displayName,
							onChange: (e) => setDisplayName(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Short bio",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: areaClass,
							required: true,
							rows: 4,
							value: shortBio,
							onChange: (e) => setShortBio(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Date of birth",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "date",
							required: true,
							value: dob,
							onChange: (e) => setDob(e.target.value)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Phone (optional, for login)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: phone,
							onChange: (e) => setPhone(e.target.value),
							placeholder: "+254…"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Profile picture URL (optional)",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							value: avatarUrl,
							onChange: (e) => setAvatarUrl(e.target.value),
							placeholder: "https://…"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						disabled: busy,
						children: busy ? "Saving…" : "Save profile"
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-green-800",
						children: msg
					}) : null,
					err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-claret",
						children: err
					}) : null,
					gate?.accountStatus === "pending_review" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "Status: pending LedgerlinePress review. You will be emailed when you can start posting."
					}) : null
				]
			})
		]
	});
}
//#endregion
export { CompleteProfilePage as component, profileGateFn as n, completeProfileFn as t };

//# sourceMappingURL=complete-profile-Bd_a3nEx.js.map