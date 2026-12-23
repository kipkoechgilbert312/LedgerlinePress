import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-BFhDUYAI.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
//#region src/lib/news/control-plane-function.ts
var openControlIncidentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("678929b9f03b7d22203228d994f43c2ddbb5e9c9f1eabcab7bd57976f90a04df"));
var resolveControlIncidentFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ee50bb41bf973c13a03d90ca52824391ab26cc136e3a6f32a04ac99e563bc2cd"));
var controlPlaneDashboardFn = createServerFn({ method: "GET" }).handler(createSsrRpc("ae953b538cab93f2a415f9b94560932ac74af32f87356899f96184871e666962"));
//#endregion
//#region src/routes/desk.control-plane.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ControlPlanePage() {
	const [data, setData] = (0, import_react.useState)(null);
	const [title, setTitle] = (0, import_react.useState)("");
	const [domain, setDomain] = (0, import_react.useState)("seo");
	const [err, setErr] = (0, import_react.useState)("");
	async function load() {
		try {
			setData(await controlPlaneDashboardFn());
		} catch (e) {
			setErr(e.message);
		}
	}
	async function openIncident() {
		try {
			await openControlIncidentFn({ data: {
				domain,
				title,
				severity: "medium"
			} });
			setTitle("");
			await load();
		} catch (e) {
			setErr(e.message);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Quality & Revenue Control Plane"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-slate-600",
				children: "Cross-domain incidents across SEO, ads, finance, and growth. Prioritized issues, owners, evidence — not automatic partner approval or ranking guarantees."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: btnClass + " mt-4",
				onClick: () => void load(),
				children: "Refresh"
			}),
			err && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-red-700",
				children: err
			}),
			data && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-3 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded border p-3",
								children: ["SEO gaps: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.summary.seoGaps })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded border p-3",
								children: ["Finance anomalies: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data.summary.finAnomalies })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded border p-3",
								children: ["Publisher readiness: ", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [data.summary.readinessScore, "%"] })]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2",
						children: data.incidents.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "rounded border px-3 py-2 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [
									"[",
									String(i.domain),
									"]"
								] }),
								" ",
								String(i.title),
								" · ",
								String(i.status),
								" · ",
								String(i.severity),
								String(i.status) !== "verified" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50 ml-2",
									onClick: () => void resolveControlIncidentFn({ data: {
										id: String(i.id),
										status: "resolved"
									} }).then(load),
									children: "Resolve"
								})
							]
						}, String(i.id)))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-slate-500",
						children: data.note
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputClass,
						value: domain,
						onChange: (e) => setDomain(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "seo",
								children: "seo"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "ads",
								children: "ads"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "finance",
								children: "finance"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "growth",
								children: "growth"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "system",
								children: "system"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " min-w-[12rem] flex-1",
						value: title,
						onChange: (e) => setTitle(e.target.value),
						placeholder: "Incident title"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void openIncident(),
						children: "Open incident"
					})
				]
			})
		]
	});
}
//#endregion
export { ControlPlanePage as component };

//# sourceMappingURL=desk.control-plane-C_CXjSS8.js.map