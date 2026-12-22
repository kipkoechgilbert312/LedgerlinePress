import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { d as orderPrPackageFn, f as orderSeoServicePackageFn, l as listSeoServicePackagesFn, o as listLocalSeoPacksFn, s as listPrPackagesFn, u as orderLocalSeoPackFn } from "./seo-revenue-suite-function-Xd4FaFlt.js";
import { n as SiteFrame } from "./site-frame-0HiG-PEz.js";
//#region src/routes/seo-services.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function SeoServicesPage() {
	const [local, setLocal] = (0, import_react.useState)([]);
	const [svc, setSvc] = (0, import_react.useState)([]);
	const [pr, setPr] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		email: "",
		phone: "",
		city: "",
		website: "",
		brief: ""
	});
	(0, import_react.useEffect)(() => {
		Promise.all([
			listLocalSeoPacksFn(),
			listSeoServicePackagesFn(),
			listPrPackagesFn()
		]).then(([a, b, c]) => {
			setLocal(a);
			setSvc(b);
			setPr(c);
		});
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl space-y-10 px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-3xl text-claret",
				children: "SEO & visibility services"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Local SEO packs, monthly content packages, and clearly labelled sponsored coverage from LedgerlinePress."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Local SEO packs (SMEs)"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				children: local.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-line p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: p.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mute",
							children: p.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-claret font-semibold",
							children: [
								(Number(p.price_cents) / 100).toLocaleString(),
								" ",
								p.currency
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-3",
							onClick: () => {
								if (!form.name || !form.email) {
									setMsg("Enter business name and email below first.");
									return;
								}
								orderLocalSeoPackFn({ data: {
									packId: p.id,
									businessName: form.name,
									contactEmail: form.email,
									contactPhone: form.phone,
									city: form.city
								} }).then((r) => setMsg(r.message));
							},
							children: "Order"
						})
					]
				}, p.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Monthly SEO content packages"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2",
				children: svc.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-xl border border-line p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-semibold",
							children: p.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-mute",
							children: p.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-claret font-semibold",
							children: [
								(Number(p.price_cents) / 100).toLocaleString(),
								" ",
								p.currency,
								"/mo"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-3",
							onClick: () => {
								if (!form.name || !form.email) {
									setMsg("Enter name and email below first.");
									return;
								}
								orderSeoServicePackageFn({ data: {
									packageId: p.id,
									clientName: form.name,
									clientEmail: form.email,
									websiteUrl: form.website
								} }).then((r) => setMsg(r.message));
							},
							children: "Order"
						})
					]
				}, p.id))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Sponsored / PR marketplace"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute",
					children: "All published pieces are labelled as sponsored."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-3 grid gap-3 sm:grid-cols-2",
					children: pr.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border border-line p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: p.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-mute",
								children: p.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-claret font-semibold",
								children: [
									(Number(p.price_cents) / 100).toLocaleString(),
									" ",
									p.currency
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " mt-3",
								onClick: () => {
									if (!form.name || !form.email) {
										setMsg("Enter brand name and email below first.");
										return;
									}
									orderPrPackageFn({ data: {
										packageId: p.id,
										brandName: form.name,
										contactEmail: form.email,
										targetUrl: form.website,
										brief: form.brief
									} }).then((r) => setMsg(r.message));
								},
								children: "Request placement"
							})
						]
					}, p.id))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-xl border border-line bg-card p-4 space-y-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Your details"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Business / brand name",
						value: form.name,
						onChange: (e) => setForm({
							...form,
							name: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Email",
						value: form.email,
						onChange: (e) => setForm({
							...form,
							email: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Phone",
						value: form.phone,
						onChange: (e) => setForm({
							...form,
							phone: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "City",
						value: form.city,
						onChange: (e) => setForm({
							...form,
							city: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Website URL",
						value: form.website,
						onChange: (e) => setForm({
							...form,
							website: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						placeholder: "Brief (for PR)",
						rows: 3,
						value: form.brief,
						onChange: (e) => setForm({
							...form,
							brief: e.target.value
						})
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-teal-800",
						children: msg
					}) : null
				]
			})
		]
	}) });
}
//#endregion
export { SeoServicesPage as component };

//# sourceMappingURL=seo-services-BXRKXX4z.js.map