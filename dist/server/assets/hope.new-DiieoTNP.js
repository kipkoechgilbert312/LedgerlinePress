import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useNavigate } from "./useNavigate-OMjWysX7.js";
import { n as createHopeStoryFn } from "./hope-stories-function-_5uJU9OG.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
//#region src/routes/hope.new.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NewHopeStory() {
	const nav = useNavigate();
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("assistance");
	const [locationName, setLocationName] = (0, import_react.useState)("");
	const [seekingHelp, setSeekingHelp] = (0, import_react.useState)(false);
	const [helpGoal, setHelpGoal] = (0, import_react.useState)("");
	const [paymentMethod, setPaymentMethod] = (0, import_react.useState)("mpesa");
	const [paymentDetails, setPaymentDetails] = (0, import_react.useState)("");
	const [imageUrls, setImageUrls] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/hope",
				className: "text-sm text-claret",
				children: "← Hope Stories"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold",
				children: "Share a hope story"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-mute",
				children: [
					"Post real photos and true accounts of assistance or survival. Scams will be banned.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/hope/terms",
						className: "text-claret underline",
						children: "Read terms"
					}),
					"."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-6 space-y-3",
				onSubmit: (e) => {
					e.preventDefault();
					setBusy(true);
					setError("");
					const images = imageUrls.split(/\n|,/).map((u) => u.trim()).filter(Boolean).map((url) => ({ url }));
					createHopeStoryFn({ data: {
						title,
						body,
						category,
						locationName,
						seekingHelp,
						helpGoalCents: Math.round((Number(helpGoal) || 0) * 100),
						paymentMethod: seekingHelp ? paymentMethod : "",
						paymentDetails: seekingHelp ? paymentDetails : "",
						images
					} }).then((r) => {
						if (r.status === "published") nav({
							to: "/hope/$id",
							params: { id: r.id }
						});
						else nav({ to: "/hope/dashboard" });
					}).catch((err) => setError(err instanceof Error ? err.message : "Failed")).finally(() => setBusy(false));
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded-lg border border-line px-3 py-2 text-sm",
						placeholder: "Title",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "w-full rounded-lg border border-line px-3 py-2 text-sm",
						rows: 8,
						placeholder: "Tell the real story — who was helped, what happened, how they are now…",
						value: body,
						onChange: (e) => setBody(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "w-full rounded-lg border border-line px-3 py-2 text-sm",
						value: category,
						onChange: (e) => setCategory(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "assistance",
								children: "Assistance given / received"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "survival",
								children: "Survival / recovery"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "medical",
								children: "Medical"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "education",
								children: "Education"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "community",
								children: "Community"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "other",
								children: "Other"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "w-full rounded-lg border border-line px-3 py-2 text-sm",
						placeholder: "Location (optional)",
						value: locationName,
						onChange: (e) => setLocationName(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "w-full rounded-lg border border-line px-3 py-2 text-sm",
						rows: 2,
						placeholder: "Image URLs (one per line) — real photos only",
						value: imageUrls,
						onChange: (e) => setImageUrls(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: seekingHelp,
							onChange: (e) => setSeekingHelp(e.target.checked)
						}), "I am seeking help from well-wishers"]
					}),
					seekingHelp ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-lg border border-amber-200 bg-amber-50 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Help goal (e.g. 50000 for 50,000 KES)",
								value: helpGoal,
								onChange: (e) => setHelpGoal(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								value: paymentMethod,
								onChange: (e) => setPaymentMethod(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "mpesa",
										children: "M-Pesa"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "bank",
										children: "Bank"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paypal",
										children: "PayPal"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "other",
										children: "Other"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Payment details (phone, account…)",
								value: paymentDetails,
								onChange: (e) => setPaymentDetails(e.target.value)
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: "w-full rounded-lg bg-claret py-2.5 text-sm font-semibold text-white disabled:opacity-50",
						children: busy ? "Submitting…" : "Submit story"
					}),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-red-700",
						children: error
					}) : null
				]
			})
		]
	}) });
}
//#endregion
export { NewHopeStory as component };

//# sourceMappingURL=hope.new-DiieoTNP.js.map