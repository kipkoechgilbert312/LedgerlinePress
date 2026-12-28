import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as myFinCampaignsFn, n as finActFn, o as myWalletFn, r as finOverviewFn } from "./finance-ops-function-BWdDQx-h.js";
//#region src/components/finance-operations.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var kes = (c) => `KES ${(Number(c || 0) / 100).toLocaleString("en-KE", { minimumFractionDigits: 2 })}`;
var box = "space-y-3 rounded-xl border border-line bg-white p-4 text-sm text-ink";
var btn = "rounded-lg border border-line px-3 py-1.5 text-xs font-semibold hover:border-claret disabled:opacity-50";
var input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm";
function useFinance(loader) {
	const [data, setData] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const load = (0, import_react.useCallback)(async () => {
		try {
			const r = await loader();
			if (!r) throw new Error("The server sent no finance data.");
			setData(r);
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not load");
		}
	}, [loader]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const run = async (d) => {
		setBusy(true);
		setMsg("");
		try {
			await finActFn({ data: d });
			setMsg("Done.");
			await load();
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Failed");
		} finally {
			setBusy(false);
		}
	};
	return {
		data,
		msg,
		busy,
		run
	};
}
/** Asks for each value in turn; returns null if the person cancels. */
var ask = (...labels) => {
	const out = [];
	for (const l of labels) {
		const v = window.prompt(l);
		if (v === null) return null;
		out.push(v);
	}
	return out;
};
function ReaderWallet() {
	const { data, msg, busy, run } = useFinance(myWalletFn);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-mute",
		children: msg || "Loading wallet…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: box,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Reward wallet"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-2 sm:grid-cols-5",
				children: [
					"available",
					"pending",
					"processing",
					"paid",
					"rejected"
				].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-line p-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs capitalize text-mute",
						children: k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: kes(data.totals[k])
					})]
				}, k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-line",
				children: data.rewards.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex justify-between gap-2 py-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						new Date(r.created_at).toLocaleDateString(),
						" · ",
						r.kind,
						" · ",
						r.status,
						r.reason ? ` (${r.reason})` : ""
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: kes(r.amount_cents) })]
				}, r.id))
			}),
			data.payments.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: "Payments"
			}) : null,
			data.payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				kes(p.amount_cents),
				" to ",
				p.destination,
				" · ",
				p.status,
				p.provider_reference ? ` · ${p.provider_reference}` : "",
				p.reason ? ` · ${p.reason}` : "",
				p.status === "requested" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: `${btn} ml-2`,
					disabled: busy,
					onClick: () => void run({
						action: "payment_reject",
						id: p.id
					}),
					children: "Cancel"
				}) : null
			] }, p.id)),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: msg
			}) : null
		]
	});
}
function AdvertiserCampaigns() {
	const { data, msg, busy, run } = useFinance(myFinCampaignsFn);
	const [f, setF] = (0, import_react.useState)({
		name: "",
		kes: "",
		daily: ""
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: `${box} mt-8`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Prepaid campaigns"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-mute",
				children: "A campaign goes live once your full budget is received. Unspent money can be reused or refunded after it ends."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: input,
				placeholder: "Campaign name",
				value: f.name,
				onChange: (e) => setF({
					...f,
					name: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: input,
				type: "number",
				placeholder: "Budget (KES)",
				value: f.kes,
				onChange: (e) => setF({
					...f,
					kes: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: input,
				type: "number",
				placeholder: "Daily limit (KES, optional)",
				value: f.daily,
				onChange: (e) => setF({
					...f,
					daily: e.target.value
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btn,
				disabled: busy,
				onClick: () => void run({
					action: "campaign_create",
					name: f.name,
					kes: Number(f.kes),
					dailyKes: Number(f.daily)
				}),
				children: "Create campaign"
			}),
			(data || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-lg border border-line p-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-semibold",
						children: [
							c.name,
							" · ",
							c.status
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Budget ",
						kes(c.budget_cents),
						" · paid ",
						kes(c.funded_cents),
						" · spent ",
						kes(c.spent_cents),
						" · remaining ",
						kes(c.funded_cents - c.spent_cents - c.refunded_cents - c.held_cents)
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
						"Delivered ",
						Number(c.delivered),
						" · reach ",
						Number(c.reach),
						" · refunded ",
						kes(c.refunded_cents)
					] }),
					c.status === "ended" && Number(c.funded_cents) > Number(c.spent_cents) + Number(c.refunded_cents) + Number(c.held_cents) ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-mute",
						children: [
							"Refunds go only to ",
							c.payer_account || "the account that paid (not yet on record; ask the desk)",
							" and need two admin approvals. Due within 30 days of the request."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: btn,
						disabled: busy || !c.payer_account,
						onClick: () => void run({
							action: "refund_request",
							id: c.id
						}),
						children: "Request refund"
					})] }) : null
				]
			}, c.id)),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: msg
			}) : null
		]
	});
}
function FinanceQueue() {
	const { data, msg, busy, run } = useFinance(finOverviewFn);
	if (!data) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-mute",
		children: msg || "Loading queue…"
	});
	const B = ({ label, onClick }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		className: btn,
		disabled: busy,
		onClick,
		children: label
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm font-semibold",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: box,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "font-semibold",
						children: "Payments and approvals"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
						label: "New operating payment",
						onClick: () => {
							const v = ask("From: operating or float_fund", "Amount (KES)", "Pay to (number or account)", "Reason");
							if (v) run({
								action: "payment_operating",
								to: v[0],
								kes: Number(v[1]),
								ref: v[2],
								note: v[3]
							});
						}
					}),
					data.payments.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 border-t border-line pt-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mr-auto",
								children: [
									p.kind,
									" · ",
									p.name,
									" · ",
									kes(p.amount_cents),
									" · ",
									p.destination,
									" · ",
									p.status,
									" (",
									p.approvals,
									"/",
									p.approvals_required,
									" approvals)",
									p.overdue ? " · OVERDUE" : "",
									p.provider_reference ? ` · ${p.provider_reference}` : ""
								]
							}),
							p.status === "requested" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
								label: "Approve",
								onClick: () => void run({
									action: "payment_approve",
									id: p.id
								})
							}) : null,
							p.status === "approved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
								label: "Mark paid",
								onClick: () => {
									const v = ask("Send the money first, then enter the M-Pesa or bank transaction code");
									if (v) run({
										action: "payment_paid",
										id: p.id,
										ref: v[0]
									});
								}
							}) : null,
							p.status === "requested" || p.status === "approved" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
								label: "Reject",
								onClick: () => {
									const v = ask("Reason");
									if (v) run({
										action: "payment_reject",
										id: p.id,
										note: v[0]
									});
								}
							}) : null
						]
					}, p.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: box,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Campaigns"
				}), data.campaigns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1 border-t border-line pt-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							c.name,
							" · ",
							c.advertiser,
							" · ",
							c.status,
							c.refund_due ? " · REFUND DUE" : "",
							" · paid by ",
							c.payer_account || "NOT RECORDED"
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
							"Budget ",
							kes(c.budget_cents),
							" · paid ",
							kes(c.funded_cents),
							" · spent ",
							kes(c.spent_cents)
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
									label: "Record payment",
									onClick: () => {
										const v = ask("Amount (KES)", "Payment reference", "Number or account that paid");
										if (v) run({
											action: "campaign_fund",
											id: c.id,
											kes: Number(v[0]),
											ref: v[1],
											payer: v[2]
										});
									}
								}),
								!c.payer_account ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
									label: "Record paying account",
									onClick: () => {
										const v = ask("Number or account that paid");
										if (v) run({
											action: "campaign_payer",
											id: c.id,
											payer: v[0]
										});
									}
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
									label: "Record delivery",
									onClick: () => {
										const v = ask("Spend (KES)", "Delivered actions", "Reach", "Delivery reference");
										if (v) run({
											action: "campaign_spend",
											id: c.id,
											kes: Number(v[0]),
											delivered: Number(v[1]),
											reach: Number(v[2]),
											ref: v[3]
										});
									}
								}),
								c.status !== "ended" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
									label: c.status === "live" ? "Pause" : "Go live",
									onClick: () => void run({
										action: "campaign_status",
										id: c.id,
										to: c.status === "live" ? "paused" : "live"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
									label: "End",
									onClick: () => void run({
										action: "campaign_status",
										id: c.id,
										to: "ended"
									})
								})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
									label: "Refund unspent",
									onClick: () => void run({
										action: "refund_request",
										id: c.id
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
									label: "Move unspent",
									onClick: () => {
										const v = ask("Name of the campaign to move it to");
										const t = v && data.campaigns.find((x) => x.name === v[0] && x.advertiser_id === c.advertiser_id && x.id !== c.id);
										if (t) run({
											action: "campaign_move",
											id: c.id,
											to: t.id
										});
									}
								})] })
							]
						})
					]
				}, c.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: box,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Unpaid rewards"
				}), data.rewards.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 border-t border-line pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mr-auto",
						children: [
							r.name,
							" · ",
							r.kind,
							" · ",
							kes(r.amount_cents),
							" · ",
							r.status
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
						label: "Reject",
						onClick: () => {
							const v = ask("Reason shown to the reader");
							if (v) run({
								action: "reward_reject",
								id: r.id,
								note: v[0]
							});
						}
					})]
				}, r.id))]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: box,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Share fraud rules"
				}), data.settings.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					s.key.replaceAll("_", " "),
					": ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "break-all",
						children: s.value
					}),
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(B, {
						label: "Edit",
						onClick: () => {
							const v = window.prompt(s.key, s.value);
							if (v !== null) run({
								action: "fraud_setting",
								id: s.key,
								note: v
							});
						}
					})
				] }, s.key))]
			})
		]
	});
}
//#endregion
export { FinanceQueue as n, ReaderWallet as r, AdvertiserCampaigns as t };

//# sourceMappingURL=finance-operations-TTwR6D_G.js.map