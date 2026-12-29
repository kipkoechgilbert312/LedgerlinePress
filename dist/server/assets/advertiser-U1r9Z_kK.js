import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { t as Route } from "./advertiser-6X7-276P.js";
import { n as SiteFrame } from "./site-frame-p84fnHUG.js";
import { t as AdvertiserCampaigns } from "./finance-operations-D0pFR-1i.js";
import { o as upsertAdvertiserAccountFn, r as listMyCampaignsFn, t as createAdCampaignFn } from "./growth-revenue-seo-function-Bshons_0.js";
//#region src/routes/advertiser.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function AdvertiserPortal() {
	const { chrome } = Route.useLoaderData();
	const user = useCurrentUserState();
	const [name, setName] = (0, import_react.useState)("");
	const [headline, setHeadline] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [cta, setCta] = (0, import_react.useState)("");
	const [budget, setBudget] = (0, import_react.useState)("5000");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [campaigns, setCampaigns] = (0, import_react.useState)([]);
	async function ensureAccount() {
		await upsertAdvertiserAccountFn({ data: {
			businessName: name || "My business",
			contactEmail: ""
		} });
	}
	async function loadCampaigns() {
		try {
			const rows = await listMyCampaignsFn();
			setCampaigns(rows);
		} catch {
			setCampaigns([]);
		}
	}
	async function submit(e) {
		e.preventDefault();
		setMsg("");
		try {
			await ensureAccount();
			const res = await createAdCampaignFn({ data: {
				name: name || "Campaign",
				headline,
				body,
				ctaUrl: cta,
				budgetCents: Math.round(Number(budget) * 100) || 0,
				placements: ["home", "story"]
			} });
			setMsg(`Campaign submitted for review (${res.campaignId}).`);
			await loadCampaigns();
		} catch (err) {
			setMsg(err.message || "Failed");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-3xl px-4 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-bold tracking-tight",
					children: "Advertiser portal"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-slate-600",
					children: [
						"Buy and manage campaigns. Placements are always labelled as advertising — never mixed into editorial content. Prefer",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/advertise",
							className: "text-teal-800 underline",
							children: "package plans"
						}),
						" ",
						"for simple self-serve ads."
					]
				}),
				!user.user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-6 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/join",
							className: "font-medium text-teal-800 underline",
							children: "Sign in"
						}),
						" ",
						"to create campaigns."
					]
				}),
				user.user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: submit,
						className: "mt-8 space-y-4 rounded-xl border border-slate-200 p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								children: "Campaign / business name"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none mt-1 w-full",
								value: name,
								onChange: (e) => setName(e.target.value),
								required: true
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								children: "Headline"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none mt-1 w-full",
								value: headline,
								onChange: (e) => setHeadline(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								children: "Body"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "min-h-36 w-full border border-line bg-card px-3 py-3 text-base leading-relaxed text-ink outline-none mt-1 w-full",
								rows: 3,
								value: body,
								onChange: (e) => setBody(e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								children: "Destination URL"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none mt-1 w-full",
								value: cta,
								onChange: (e) => setCta(e.target.value),
								placeholder: "https://"
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
								className: "text-sm font-medium",
								children: "Budget (KES)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "h-11 w-full border border-line bg-card px-3 text-base text-ink outline-none mt-1 w-full",
								value: budget,
								onChange: (e) => setBudget(e.target.value),
								type: "number",
								min: 0
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
								children: "Submit for review"
							}),
							msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-slate-700",
								children: msg
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdvertiserCampaigns, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50",
							onClick: () => void loadCampaigns(),
							children: "Refresh my campaigns"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-2",
							children: campaigns.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-lg border border-slate-100 px-3 py-2 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: String(c.name) }),
									" · ",
									String(c.status),
									" · budget",
									" ",
									Number(c.budget_cents || 0) / 100,
									" KES"
								]
							}, String(c.id)))
						})]
					})
				] })
			]
		})
	});
}
//#endregion
export { AdvertiserPortal as component };

//# sourceMappingURL=advertiser-U1r9Z_kK.js.map