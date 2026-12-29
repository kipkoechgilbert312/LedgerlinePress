import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { o as franchiseRatesFn, s as franchiseRatesSaveFn } from "./franchise-43OPKQ78.js";
//#region src/components/franchise-rates.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var LABEL = {
	post: "Approved story",
	view: "Unique read",
	like: "Like",
	comment: "Comment",
	share: "Share"
};
var kes = (cents) => "KES " + (cents / 100).toFixed(2);
function FranchiseRates() {
	const [data, setData] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)({});
	const [msg, setMsg] = (0, import_react.useState)("");
	const show = (d) => {
		setData(d);
		setForm(Object.fromEntries(d.rows.map((r) => [r.kind, String(r.franchise / 100)])));
	};
	(0, import_react.useEffect)(() => {
		franchiseRatesFn().then(show).catch((e) => setMsg(e.message));
	}, []);
	const save = () => franchiseRatesSaveFn({ data: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, Math.round(Number(v) * 100)])) }).then((d) => {
		show(d);
		setMsg("Franchise rates saved.");
	}).catch((e) => setMsg(e.message));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-6 rounded-2xl border-2 border-amber-400 bg-white p-4 text-neutral-900",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-serif text-2xl font-bold",
				children: "Franchise stories earn more"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "mt-3 w-full text-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "text-left",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Reward" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Normal article" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Franchise (KES)" })
					]
				}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: data?.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t border-neutral-200",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "py-2 font-semibold",
							children: LABEL[r.kind]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: kes(r.normal) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: data.admin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							"aria-label": "Franchise " + LABEL[r.kind],
							type: "number",
							step: "0.01",
							min: r.normal / 100,
							className: "w-24 rounded border border-neutral-300 p-1",
							value: form[r.kind] ?? "",
							onChange: (e) => setForm({
								...form,
								[r.kind]: e.target.value
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("b", { children: kes(r.franchise) }) })
					]
				}, r.kind)) })]
			}),
			data?.admin ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-3 rounded-full bg-neutral-900 px-4 py-2 text-sm font-bold text-white",
				onClick: () => void save(),
				children: "Save franchise rates"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-2 text-sm",
				children: msg
			})
		]
	});
}
//#endregion
export { FranchiseRates as t };

//# sourceMappingURL=franchise-rates-DV4w95Cb.js.map