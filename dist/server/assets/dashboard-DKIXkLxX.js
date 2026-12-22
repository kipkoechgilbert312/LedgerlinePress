import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { i as myAdCampaignsFn } from "./self-serve-ads-function-CjP6jDry.js";
import { t as Route } from "./dashboard-1ZdQNDsB.js";
import { n as SiteFrame } from "./site-frame-D6kHQdLt.js";
//#region src/routes/advertise/dashboard.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function statusStyle(status) {
	const s = status || "";
	if (s === "live") return "bg-green-100 text-green-900";
	if (s === "paid" || s === "awaiting_payment") return "bg-amber-100 text-amber-900";
	if (s === "pending_review" || s === "pending") return "bg-slate-100 text-slate-800";
	if (s === "rejected" || s === "cancelled") return "bg-red-100 text-red-900";
	if (s === "completed") return "bg-blue-100 text-blue-900";
	return "bg-slate-100 text-slate-700";
}
function AdvertiserDashboard() {
	const { chrome } = Route.useLoaderData();
	const { user } = useCurrentUserState();
	const [campaigns, setCampaigns] = (0, import_react.useState)([]);
	const [totals, setTotals] = (0, import_react.useState)({
		impressions: 0,
		clicks: 0,
		spendCents: 0
	});
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [err, setErr] = (0, import_react.useState)("");
	const load = (0, import_react.useCallback)(async () => {
		if (!user) return;
		setLoading(true);
		setErr("");
		try {
			const res = await myAdCampaignsFn();
			setCampaigns(res.campaigns || []);
			setTotals(res.totals || {
				impressions: 0,
				clicks: 0,
				spendCents: 0
			});
		} catch (e) {
			setErr(e?.message || "Could not load campaigns");
		} finally {
			setLoading(false);
		}
	}, [user]);
	(0, import_react.useEffect)(() => {
		load();
	}, [load]);
	const ctr = totals.impressions > 0 ? (totals.clicks / totals.impressions * 100).toFixed(2) : "0.00";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-3 py-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-wide text-claret",
						children: "Advertiser"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 font-serif text-3xl text-ink",
						children: "Campaign dashboard"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-mute",
						children: "Performance for your homepage, category, sponsored article, newsletter and business placements."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/advertise",
						className: btnClass + " text-sm",
						children: "+ New campaign"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " text-sm",
						onClick: () => void load(),
						disabled: loading,
						children: loading ? "Refreshing…" : "Refresh"
					})]
				})]
			}), !user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-8 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "font-medium text-teal-800 underline",
						children: "Sign in"
					}),
					" ",
					"to view your campaigns and performance."
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-line bg-card p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: "Impressions"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-serif text-2xl text-ink",
								children: totals.impressions.toLocaleString()
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-line bg-card p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: "Clicks · CTR"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 font-serif text-2xl text-ink",
								children: [
									totals.clicks.toLocaleString(),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-base text-mute",
										children: [
											"(",
											ctr,
											"%)"
										]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-line bg-card p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: "Spend (paid / live)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 font-serif text-2xl text-claret",
								children: ["KSh ", (totals.spendCents / 100).toLocaleString()]
							})]
						})
					]
				}),
				err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-sm text-red-700",
					children: err
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-8 space-y-3",
					children: [campaigns.length === 0 && !loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-mute",
						children: [
							"No campaigns yet.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/advertise",
								className: "text-teal-800 underline",
								children: "Create your first placement"
							}),
							"."
						]
					}) : null, campaigns.map((c) => {
						const cCtr = c.impressions > 0 ? (c.clicks / c.impressions * 100).toFixed(2) : "0.00";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded-xl border border-line bg-card p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: c.placementIcon || "📢" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-ink",
											children: c.title || c.businessName
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `rounded px-1.5 py-0.5 text-[10px] font-medium uppercase ${statusStyle(c.status)}`,
											children: c.status.replace(/_/g, " ")
										})
									]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-mute",
									children: [
										c.businessName,
										" · ",
										c.placementName || c.placementType,
										c.startDate && c.endDate ? ` · ${c.startDate} → ${c.endDate}` : ""
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-sm font-medium text-claret",
									children: ["KSh ", (c.amountCents / 100).toLocaleString()]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap gap-4 text-xs text-mute",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Impressions: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-ink",
										children: c.impressions.toLocaleString()
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Clicks: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
										className: "text-ink",
										children: c.clicks.toLocaleString()
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["CTR: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
										className: "text-ink",
										children: [cCtr, "%"]
									})] }),
									c.linkUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: c.linkUrl,
										target: "_blank",
										rel: "noreferrer",
										className: "text-teal-800 underline",
										children: "Destination"
									}) : null
								]
							})]
						}, c.id);
					})]
				})
			] })]
		})
	});
}
//#endregion
export { AdvertiserDashboard as component };

//# sourceMappingURL=dashboard-DKIXkLxX.js.map