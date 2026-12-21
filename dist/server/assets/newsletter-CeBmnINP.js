import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { B as subscribeFn } from "./api-functions-D9t_z3Fp.js";
import { n as subscribeNewsletterTierFn, t as Route } from "./newsletter-qjLk7r6O.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
import { t as PageAd } from "./page-ad-DkduxW3M.js";
//#region src/routes/newsletter.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NewsletterPage() {
	const { chrome, plans, terms } = Route.useLoaderData();
	const [email, setEmail] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	const [payMethod, setPayMethod] = (0, import_react.useState)("mpesa");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)("");
	async function freeSub(e) {
		e.preventDefault();
		try {
			await subscribeFn({ data: {
				email,
				name: "",
				trap: ""
			} });
			setNote("Subscribed to free tips. Check your inbox.");
		} catch (err) {
			setNote(String(err?.message || err));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "newsletter",
					className: "mb-4"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-3xl text-claret",
					children: "Newsletter"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: "Free tips plus premium digests: Daily Brief, Business, and Sports."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "newsletter" },
						className: "inline-flex items-center gap-1 rounded-lg border border-claret/40 bg-claret/5 px-3 py-1.5 text-sm font-semibold text-claret hover:bg-claret/10",
						children: "How it works →"
					})
				}),
				terms?.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 rounded-lg border border-line bg-card px-3 py-2 text-sm text-mute",
					children: terms?.summary
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: freeSub,
					className: "mt-6 flex flex-wrap gap-2 rounded-xl border border-line bg-card p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " min-w-[200px] flex-1",
						type: "email",
						required: true,
						placeholder: "Your email",
						value: email,
						onChange: (e) => setEmail(e.target.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: btnClass,
						children: "Get free tips"
					})]
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-green-800",
					children: note
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-10 font-serif text-xl text-ink",
					children: "Premium digests"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "rounded border border-line px-2 py-1.5",
						value: payMethod,
						onChange: (e) => setPayMethod(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "mpesa",
								children: "Pay with M-Pesa"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "wallet",
								children: "Wallet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "pending",
								children: "Other / invoice"
							})
						]
					}), payMethod === "mpesa" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "rounded border border-line px-2 py-1.5",
						placeholder: "2547…",
						value: phone,
						onChange: (e) => setPhone(e.target.value)
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 grid gap-4 sm:grid-cols-3",
					children: (plans || []).map((p) => {
						const price = p.priceCents ?? p.price_cents ?? 0;
						const days = p.periodDays ?? p.period_days ?? 30;
						const tier = p.tier || "general";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col rounded-xl border border-line bg-card p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-[10px] font-semibold uppercase tracking-wide text-claret",
									children: [
										tier,
										" · ",
										p.cadence || "weekly"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
									className: "mt-1 font-semibold",
									children: p.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 flex-1 text-sm text-mute",
									children: p.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-3 font-serif text-xl text-claret",
									children: [price > 0 ? `KSh ${(price / 100).toLocaleString()}` : "Free", price > 0 && days > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-sm text-mute",
										children: [
											" / ",
											days,
											"d"
										]
									}) : null]
								}),
								price > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									disabled: !!busy,
									className: "mt-3 rounded-lg bg-claret py-2 text-sm font-semibold text-white disabled:opacity-50",
									onClick: () => {
										setBusy(p.id);
										subscribeNewsletterTierFn({ data: {
											planId: p.id,
											payMethod,
											phone
										} }).then((r) => setNote(r.message)).catch((e) => setNote(String(e?.message || e))).finally(() => setBusy(""));
									},
									children: busy === p.id ? "Processing…" : "Subscribe"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-mute",
									children: "Included with free list above."
								})
							]
						}, p.id);
					})
				})
			]
		})
	});
}
//#endregion
export { NewsletterPage as component };

//# sourceMappingURL=newsletter-CeBmnINP.js.map