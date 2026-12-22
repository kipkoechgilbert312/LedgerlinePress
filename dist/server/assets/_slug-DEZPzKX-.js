import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as myTenderAccountFn, n as getTenderFn, o as submitTenderBidFn } from "./tenders-function-BHJKGI_L.js";
import { t as Route } from "./_slug-C_IorRTq.js";
//#region src/routes/tenders/$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TenderDetail() {
	const { slug } = Route.useParams();
	const [tender, setTender] = (0, import_react.useState)(null);
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [sub, setSub] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [companyName, setCompanyName] = (0, import_react.useState)("");
	const [proposal, setProposal] = (0, import_react.useState)("");
	const [docUrl, setDocUrl] = (0, import_react.useState)("");
	const [amount, setAmount] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getTenderFn({ data: { idOrSlug: slug } }).then((r) => {
			setTender(r.tender);
			setSettings(r.settings);
		}).catch((e) => setError(e instanceof Error ? e.message : "Not found"));
		myTenderAccountFn().then((a) => setSub(a.subscription)).catch(() => null);
	}, [slug]);
	if (error && !tender) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: error
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/tenders",
			className: "mt-4 inline-block text-claret underline",
			children: "Back to tenders"
		})]
	});
	if (!tender) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-8 text-center text-mute",
		children: "Loading…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-3xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/tenders",
				className: "text-sm text-claret",
				children: "← Tenders"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-2xl font-semibold md:text-3xl",
				children: tender.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-1 text-sm text-mute",
				children: [
					tender.organization,
					" · ",
					tender.organizationType,
					tender.referenceCode ? ` · Ref ${tender.referenceCode}` : ""
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-3 text-sm",
				children: [
					tender.closingAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full border border-line px-3 py-1",
						children: ["Closes ", String(tender.closingAt).slice(0, 16)]
					}) : null,
					tender.locationName ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full border border-line px-3 py-1",
						children: tender.locationName
					}) : null,
					tender.budgetText ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full border border-line px-3 py-1",
						children: ["Budget ", tender.budgetText]
					}) : null
				]
			}),
			tender.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-6 text-sm leading-relaxed",
				children: tender.summary
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "prose mt-4 max-w-none whitespace-pre-wrap text-sm",
				children: tender.body
			}),
			tender.documents?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-semibold",
					children: "Documents"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-2 space-y-1 text-sm",
					children: tender.documents.map((d, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: d.url,
						className: "text-claret underline",
						target: "_blank",
						rel: "noreferrer",
						children: d.label || "Document"
					}) }, i))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-10 rounded-xl border border-line bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Submit a bid"
					}),
					settings?.requireSubToBid && !sub?.active ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-amber-900",
						children: [
							"A bidder subscription is required.",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/tenders/subscribe",
								className: "font-semibold text-claret underline",
								children: "Subscribe"
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-3 space-y-2",
						onSubmit: (e) => {
							e.preventDefault();
							submitTenderBidFn({ data: {
								tenderId: tender.id,
								companyName,
								proposalSummary: proposal,
								documentUrl: docUrl,
								amountCents: Math.round((Number(amount) || 0) * 100)
							} }).then((r) => setMsg(r.message)).catch((err) => setError(err instanceof Error ? err.message : "Bid failed"));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Company / bidder name",
								value: companyName,
								onChange: (e) => setCompanyName(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								rows: 4,
								placeholder: "Proposal summary",
								value: proposal,
								onChange: (e) => setProposal(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Proposal document URL (optional)",
								value: docUrl,
								onChange: (e) => setDocUrl(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: "w-full rounded border border-line px-3 py-2 text-sm",
								placeholder: "Bid amount (e.g. 1500000)",
								value: amount,
								onChange: (e) => setAmount(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: "rounded bg-claret px-4 py-2 text-sm font-semibold text-white",
								children: "Submit bid"
							})
						]
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-emerald-800",
						children: msg
					}) : null,
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-red-700",
						children: error
					}) : null
				]
			})
		]
	});
}
//#endregion
export { TenderDetail as component };

//# sourceMappingURL=_slug-DEZPzKX-.js.map