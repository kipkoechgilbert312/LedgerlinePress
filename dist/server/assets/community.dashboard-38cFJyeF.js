import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { ci as myCreatorDashboardFn, ii as followHashtagFn, ui as saveCreatorPaymentFn } from "./api-functions-DE0Frazk.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { t as Route } from "./community.dashboard-Do6GXavS.js";
import { n as SiteFrame } from "./site-frame-DTUROOhF.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-7pSQ3em2.js";
//#region src/routes/community.dashboard.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function money(cents, cur = "KES") {
	return `${cur} ${(cents / 100).toLocaleString(void 0, { minimumFractionDigits: 2 })}`;
}
function CreatorDash() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [data, setData] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [tag, setTag] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		paymentMethod: "mpesa",
		paymentDetails: "",
		paymentPhone: "",
		paymentName: "",
		autoBatchOptIn: true
	});
	(0, import_react.useEffect)(() => {
		if (!user) return;
		myCreatorDashboardFn().then((d) => {
			setData(d);
			setForm({
				paymentMethod: d.profile.paymentMethod || "mpesa",
				paymentDetails: d.profile.paymentDetails || "",
				paymentPhone: d.profile.paymentPhone || "",
				paymentName: d.profile.paymentName || "",
				autoBatchOptIn: d.profile.autoBatchOptIn !== false
			});
		}).catch((e) => setNote(String(e?.message || e)));
	}, [user]);
	async function savePay(e) {
		e.preventDefault();
		setBusy(true);
		setNote("");
		try {
			const r = await saveCreatorPaymentFn({ data: form });
			setNote(r.message);
		} catch (err) {
			setNote(String(err?.message || err));
		} finally {
			setBusy(false);
		}
	}
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-4xl px-4 pt-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, { title: "Content & engagement" })
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-4 py-16 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold",
					children: "Creator dashboard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: "Sign in to manage earnings and payment methods."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login",
					className: btnClass + " mt-4 inline-block",
					children: "Sign in"
				})
			]
		})
	})] });
	const s = data?.settings;
	const p = data?.profile;
	const bal = data?.balance;
	const st = data?.stats;
	const need = Math.max(0, (s?.monetizeMinFollowers || 1e3) - (p?.followers || 0));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-serif text-2xl text-claret",
						children: "Creator dashboard"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/community",
						className: btnLine,
						children: "Back to feed"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "community_monetize" },
						className: "text-claret underline",
						children: "How monetization works"
					})
				}),
				note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-green-800",
					children: note
				}) : null,
				data ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 grid gap-3 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-card p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-mute",
									children: "Available"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: money(bal.available, s.currency)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-card p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-mute",
									children: "Pending"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: money(bal.pending, s.currency)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl border border-line bg-card p-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xs text-mute",
									children: "Paid out"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-xl font-bold",
									children: money(bal.paid, s.currency)
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: "Monetization"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm",
								children: p.monetized ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-green-800",
									children: "Monetized account"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									"Need ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: need }),
									" more followers (threshold: ",
									s.monetizeMinFollowers,
									")"
								] })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-mute",
								children: [
									"Followers: ",
									p.followers,
									" · Engagement pays every ",
									s.engagementUnit.toLocaleString(),
									" interactions (",
									money(s.rateEngagementUnitCents, s.currency),
									" per unit when monetized)"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-xs text-mute",
								children: [s.userWithdrawEnabled ? "Self-withdrawal is enabled by LedgerlinePress." : "Self-withdrawal is disabled. ", s.autoBatchEnabled ? `Auto-batch runs around day ${s.autoBatchDay} each month for accounts that meet the minimum (${money(s.minWithdrawCents, s.currency)}) and have payment details.` : "Auto-batch is currently off."]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 rounded-xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Your posts"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-sm text-mute",
							children: [
								st.posts,
								" posts · ",
								st.views,
								" views · ",
								st.likes,
								" likes · ",
								st.comments,
								" comments · ",
								st.shares,
								" shares"
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: savePay,
						className: "mt-6 space-y-3 rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: "Payment methods"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: "LedgerlinePress controls whether you can withdraw yourself. With auto-batch, the system can transfer earnings to these details monthly when you meet the minimum."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass,
								value: form.paymentMethod,
								onChange: (e) => setForm((f) => ({
									...f,
									paymentMethod: e.target.value
								})),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "mpesa",
										children: "M-Pesa"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "bank",
										children: "Bank transfer"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "paypal",
										children: "PayPal"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "usdt",
										children: "USDT"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "other",
										children: "Other"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Account name",
								value: form.paymentName,
								onChange: (e) => setForm((f) => ({
									...f,
									paymentName: e.target.value
								}))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Phone (M-Pesa) or account number",
								value: form.paymentPhone,
								onChange: (e) => setForm((f) => ({
									...f,
									paymentPhone: e.target.value
								}))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Extra details (bank name, PayPal email…)",
								value: form.paymentDetails,
								onChange: (e) => setForm((f) => ({
									...f,
									paymentDetails: e.target.value
								}))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: form.autoBatchOptIn,
									onChange: (e) => setForm((f) => ({
										...f,
										autoBatchOptIn: e.target.checked
									}))
								}), "Include me in automatic monthly payout batch"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass,
								disabled: busy,
								children: busy ? "Saving…" : "Save payment details"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 rounded-xl border border-line bg-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: "Follow hashtags"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: "Open feed: follow #topics so friends can encourage each other to engage."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								className: "mt-2 flex gap-2",
								onSubmit: (e) => {
									e.preventDefault();
									followHashtagFn({ data: { tag } }).then(() => {
										setNote(`Following #${tag.replace(/^#/, "")}`);
										setTag("");
										return myCreatorDashboardFn().then(setData);
									}).catch((err) => setNote(String(err?.message || err)));
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " flex-1",
									placeholder: "#topic",
									value: tag,
									onChange: (e) => setTag(e.target.value)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: btnClass,
									children: "Follow"
								})]
							}),
							data.followedTags?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-sm text-mute",
								children: ["Following: ", data.followedTags.map((x) => `#${x}`).join(" · ")]
							}) : null
						]
					})
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-8 text-mute",
					children: "Loading…"
				})
			]
		})
	});
}
//#endregion
export { CreatorDash as component };

//# sourceMappingURL=community.dashboard-38cFJyeF.js.map