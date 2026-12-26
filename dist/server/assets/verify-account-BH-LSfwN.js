import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { a as submitVerificationRequestFn, n as myVerificationStatusFn, r as setMyAvatarStyleFn, t as markVerificationPaidFn } from "./verification-function-CZWBH9Yx.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { r as RequireAuth } from "./gates-C4f8XkqO.js";
import { t as ProfileAvatar } from "./profile-avatar-BskWsxOj.js";
//#region src/routes/verify-account.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function VerifyAccountPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RequireAuth, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VerifyForm, {}) }) });
}
function VerifyForm() {
	const [status, setStatus] = (0, import_react.useState)(null);
	const [fullName, setFullName] = (0, import_react.useState)("");
	const [idDoc, setIdDoc] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function load() {
		try {
			const s = await myVerificationStatusFn();
			setStatus(s);
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not load status");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!status) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-12 text-sm text-mute",
		children: "Loading…"
	});
	const fee = status.settings?.verificationFeeCents || 0;
	const feeLabel = (fee / 100).toFixed(0);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-8 space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-claret",
				children: "LedgerlinePress verification"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-mute",
				children: ["Your elegant dashboard stays inactive until LedgerlinePress verifies your account.", fee > 0 ? ` A small fee of ${feeLabel} KES applies (set by LedgerlinePress).` : ""]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-4 rounded-2xl border border-line p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileAvatar, {
					src: status.avatarUrl,
					name: status.displayName,
					style: status.avatarStyle,
					size: "lg",
					verified: status.verified
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: status.displayName || status.handle || "Member"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: status.verified ? "Verified by LedgerlinePress" : status.dashboardActive ? "Dashboard active" : "Dashboard inactive — verification required"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex gap-2 text-xs",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `rounded-full border px-2 py-0.5 ${status.avatarStyle === "half" ? "border-claret text-claret" : ""}`,
							onClick: async () => {
								await setMyAvatarStyleFn({ data: { style: "half" } });
								load();
							},
							children: "Half photo"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: `rounded-full border px-2 py-0.5 ${status.avatarStyle === "full" ? "border-claret text-claret" : ""}`,
							onClick: async () => {
								await setMyAvatarStyleFn({ data: { style: "full" } });
								load();
							},
							children: "Full photo"
						})]
					})
				] })]
			}),
			status.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-teal-200 bg-teal-50 p-4 text-sm text-teal-900",
				children: ["You are verified. Your elegant dashboard is active.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/account",
						className: "text-claret underline",
						children: "Open dashboard"
					})
				})]
			}) : null,
			status.latestRequest?.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-amber-900",
						children: "Request pending review"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-amber-800",
						children: [
							"Payment: ",
							status.latestRequest.paymentStatus,
							fee > 0 ? ` · ${feeLabel} KES` : ""
						]
					}),
					status.latestRequest.paymentStatus !== "paid" && fee > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: btnClass + " mt-3 bg-claret text-white",
						onClick: async () => {
							try {
								await markVerificationPaidFn({ data: {
									requestId: status.latestRequest.id,
									method: "platform",
									ref: "manual-confirm"
								} });
								setMsg("Payment recorded. Awaiting LedgerlinePress review.");
								load();
							} catch (e) {
								setMsg(e instanceof Error ? e.message : "Payment failed");
							}
						},
						children: [
							"Confirm payment of ",
							feeLabel,
							" KES"
						]
					}) : null
				]
			}) : null,
			!status.verified && status.latestRequest?.status !== "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "space-y-3 rounded-2xl border border-line p-4",
				onSubmit: async (e) => {
					e.preventDefault();
					setBusy(true);
					setMsg("");
					try {
						const res = await submitVerificationRequestFn({ data: {
							fullName,
							idDocumentUrl: idDoc || void 0,
							proofNote: note || void 0
						} });
						setMsg(res.message);
						load();
					} catch (err) {
						setMsg(err instanceof Error ? err.message : "Could not submit");
					} finally {
						setBusy(false);
					}
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-sm",
						children: "Apply for verification"
					}),
					status.settings?.verificationInstructionsMd ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute whitespace-pre-wrap",
						children: status.settings.verificationInstructionsMd
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-mute",
						children: ["Provide your legal name and optional ID document link. LedgerlinePress reviews every application. ", fee > 0 ? `Fee: ${feeLabel} KES.` : "No fee currently."]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-semibold text-mute",
						children: "Full name"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " mt-1 w-full",
						value: fullName,
						onChange: (e) => setFullName(e.target.value),
						required: true,
						maxLength: 120
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-semibold text-mute",
						children: "ID document URL (optional)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " mt-1 w-full",
						value: idDoc,
						onChange: (e) => setIdDoc(e.target.value),
						placeholder: "https://…"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						className: "text-xs font-semibold text-mute",
						children: "Note"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " mt-1 w-full",
						rows: 3,
						value: note,
						onChange: (e) => setNote(e.target.value),
						placeholder: "Anything that helps LedgerlinePress verify you"
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: btnClass + " w-full bg-claret text-white",
						children: busy ? "Submitting…" : fee > 0 ? `Submit & pay ${feeLabel} KES` : "Submit for review"
					})
				]
			}) : null,
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null
		]
	});
}
//#endregion
export { VerifyAccountPage as component };

//# sourceMappingURL=verify-account-BH-LSfwN.js.map