import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as hopeSettingsFn, d as submitHopeVerificationFn, s as myHopeDashboardFn } from "./hope-stories-function-Dls7mdRV.js";
import { n as HopeNav, t as HopeFooter } from "./hope-chrome-CEH-MO88.js";
//#region src/routes/hope.settings.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HopeSettingsPage() {
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [dash, setDash] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [idUrl, setIdUrl] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		hopeSettingsFn().then(setSettings).catch(() => null);
		myHopeDashboardFn().then(setDash).catch((e) => setError(e instanceof Error ? e.message : "Sign in to manage Hope settings"));
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-screen bg-paper text-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/hope",
					className: "text-sm text-claret",
					children: "← Hope Stories"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-display text-2xl font-semibold",
					children: "Hope Stories settings"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeNav, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-8 rounded-xl border border-line bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Section status"
					}), settings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-2 space-y-1 text-sm text-mute",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Posting requires verification: ", settings.postingRequiresVerified ? "Yes" : "No"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Premium required to post: ", settings.premiumRequired ? "Yes" : "No"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Dashboard premium: ", settings.dashboardPremium ? "Yes" : "No"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Help requests: ", settings.helpRequestsEnabled ? "Enabled" : "Off"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Story earnings: ", settings.earningsEnabled ? "Enabled" : "Off"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Moderation: ", settings.moderationMode] })
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mute",
						children: "Loading…"
					})]
				}),
				error && !dash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 text-sm text-red-700",
					children: [
						error,
						". ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/account",
							className: "text-claret underline",
							children: "Sign in"
						})
					]
				}) : null,
				dash ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6 rounded-xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Your Hope account"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm",
							children: [
								"Verification: ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: dash.verified ? "Verified ✓" : dash.verificationStatus || "none" }),
								dash.earningsAllowed ? " · Earnings allowed by LedgerlinePress" : " · Earnings not enabled for you yet"
							]
						}),
						dash.banned ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-red-700",
							children: "This account is banned from Hope Stories."
						}) : null,
						!dash.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							className: "mt-4 space-y-2",
							onSubmit: (e) => {
								e.preventDefault();
								submitHopeVerificationFn({ data: {
									fullName,
									idDocumentUrl: idUrl,
									proofNote: note
								} }).then((r) => setMsg(r.message)).catch((err) => setError(err instanceof Error ? err.message : "Failed"));
							},
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-mute",
									children: "Submit verification to unlock posting (if required)."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-full rounded border border-line px-3 py-2 text-sm",
									placeholder: "Full legal name",
									value: fullName,
									onChange: (e) => setFullName(e.target.value),
									required: true
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: "w-full rounded border border-line px-3 py-2 text-sm",
									placeholder: "ID / document image URL",
									value: idUrl,
									onChange: (e) => setIdUrl(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: "w-full rounded border border-line px-3 py-2 text-sm",
									rows: 3,
									placeholder: "Notes for moderators",
									value: note,
									onChange: (e) => setNote(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "rounded bg-claret px-4 py-2 text-sm font-semibold text-white",
									children: "Submit verification"
								})
							]
						}) : null
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-6 rounded-xl border border-line bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Policies & help"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 grid gap-1 text-sm sm:grid-cols-2",
						children: [
							["About", "/hope/about"],
							["Terms", "/hope/terms"],
							["Privacy", "/hope/privacy"],
							["Guidelines", "/hope/guidelines"],
							["Safety", "/hope/safety"],
							["FAQ", "/hope/faq"],
							["Monetization", "/hope/monetization"],
							["Cookies", "/hope/cookies"],
							["Contact", "/hope/contact"]
						].map(([label, href]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href,
							className: "text-claret hover:underline",
							children: label
						}) }, href))
					})]
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-emerald-800",
					children: msg
				}) : null
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeFooter, {})]
	});
}
//#endregion
export { HopeSettingsPage as component };

//# sourceMappingURL=hope.settings-CRNoAO6N.js.map