import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-BFhDUYAI.js";
import { t as authMiddleware } from "./middleware-DWfcLciA.js";
//#region src/lib/news/platform-core-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
createServerFn({ method: "GET" }).handler(createSsrRpc("888ca0a031c91fd8d7725fdcc758ef6c5e00289604fc88d4e69ad21981e412cb"));
createServerFn({ method: "GET" }).handler(createSsrRpc("2d0d99b1f7a86e5bf9d66d750566fbc99a1f46b7353092e1045920bb1a268933"));
createServerFn({ method: "GET" }).handler(createSsrRpc("883f2ff023e5c40541dfa80ce379e3eabded64743220d2e15f4f53285f164951"));
createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("44243a8bd14c846436a2c5a4d3f5502dd7ac41d3d730be292ef8e679a13f22ed"));
var adminListPlatformCoreFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("2a0d3cf0d04c47e6e6e5d4f99aefe42b0e354368f97a0ff869011317adf9a137"));
var adminSaveServiceFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("cbc192ec84546b2ec6e273e4313175516f566948cb54329b98031332f34e497b"));
var adminSaveHomepageModuleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("fa548c53f14c63398d9f54d29ab79c2add821cc44b4f8c2e635a7d7b17ee1f0f"));
var adminSaveEarningsProgrammeFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("f4d5457abcf43856d80b45b93754583068eb71ed39049dca93c59b908137a837"));
//#endregion
//#region src/routes/desk/platform-core.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function PlatformCoreAdmin() {
	const [tab, setTab] = (0, import_react.useState)("services");
	const [data, setData] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [svc, setSvc] = (0, import_react.useState)({
		slug: "",
		name: "",
		description: "",
		category: "general",
		href: "/",
		enabled: true,
		earningsEnabled: false,
		adsEnabled: true,
		sortOrder: 100,
		seoTitle: "",
		seoDescription: ""
	});
	const [mod, setMod] = (0, import_react.useState)({
		key: "",
		title: "",
		enabled: true,
		sortOrder: 100,
		itemLimit: 6
	});
	const [prog, setProg] = (0, import_react.useState)({
		code: "",
		name: "",
		description: "",
		eligibleRoles: "reader",
		eligibleServices: "",
		rewardCents: 0,
		minThresholdCents: 1e5,
		dailyLimitCents: 0,
		monthlyLimitCents: 0,
		requiresApproval: true,
		active: true,
		rulesMd: ""
	});
	async function load() {
		try {
			const d = await adminListPlatformCoreFn();
			setData(d);
			setErr("");
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Load failed");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	async function saveService() {
		setBusy(true);
		setMsg("");
		try {
			await adminSaveServiceFn({ data: svc });
			setMsg("Service saved.");
			await load();
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Save failed");
		} finally {
			setBusy(false);
		}
	}
	async function saveModule() {
		setBusy(true);
		setMsg("");
		try {
			await adminSaveHomepageModuleFn({ data: mod });
			setMsg("Homepage module saved.");
			await load();
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Save failed");
		} finally {
			setBusy(false);
		}
	}
	async function saveProgramme() {
		setBusy(true);
		setMsg("");
		try {
			await adminSaveEarningsProgrammeFn({ data: prog });
			setMsg("Earnings programme saved.");
			await load();
		} catch (e) {
			setErr(e instanceof Error ? e.message : "Save failed");
		} finally {
			setBusy(false);
		}
	}
	function editService(s) {
		setSvc({
			slug: s.slug,
			name: s.name,
			description: s.description,
			category: s.category,
			href: s.href,
			enabled: s.enabled,
			earningsEnabled: s.earningsEnabled,
			adsEnabled: s.adsEnabled,
			sortOrder: s.sortOrder,
			seoTitle: s.seoTitle,
			seoDescription: s.seoDescription
		});
		setTab("services");
	}
	function editModule(m) {
		setMod({
			key: m.key,
			title: m.title,
			enabled: m.enabled,
			sortOrder: m.sortOrder,
			itemLimit: m.itemLimit
		});
		setTab("modules");
	}
	function editProgramme(p) {
		setProg({
			code: p.code,
			name: p.name,
			description: p.description,
			eligibleRoles: p.eligibleRoles,
			eligibleServices: p.eligibleServices,
			rewardCents: p.rewardCents,
			minThresholdCents: p.minThresholdCents,
			dailyLimitCents: p.dailyLimitCents,
			monthlyLimitCents: p.monthlyLimitCents,
			requiresApproval: p.requiresApproval,
			active: p.active,
			rulesMd: p.rulesMd
		});
		setTab("programmes");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl space-y-6 p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500",
					children: "Administration"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-slate-900",
					children: "Platform core"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-slate-600",
					children: "Edit services, homepage modules and earnings programmes. Changes apply without code deploys."
				})
			] }),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800",
				children: err
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [[
					"services",
					"modules",
					"programmes"
				].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: tab === t ? btnClass : btnLine,
					onClick: () => setTab(t),
					children: t === "services" ? "Services" : t === "modules" ? "Homepage modules" : "Earnings programmes"
				}, t)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnLine,
					onClick: () => void load(),
					children: "Refresh"
				})]
			}),
			tab === "services" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3 rounded-2xl border bg-white p-4 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Create / edit service"
						}),
						[
							["slug", "Slug (unique)"],
							["name", "Name"],
							["href", "Public path"],
							["category", "Category"],
							["seoTitle", "SEO title"]
						].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								value: svc[k],
								onChange: (e) => setSvc({
									...svc,
									[k]: e.target.value
								})
							})]
						}, k)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["Description", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass + " mt-1 min-h-[72px]",
								value: svc.description,
								onChange: (e) => setSvc({
									...svc,
									description: e.target.value
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["SEO description", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass + " mt-1 min-h-[56px]",
								value: svc.seoDescription,
								onChange: (e) => setSvc({
									...svc,
									seoDescription: e.target.value
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["Sort order", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								className: inputClass + " mt-1",
								value: svc.sortOrder,
								onChange: (e) => setSvc({
									...svc,
									sortOrder: Number(e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: svc.enabled,
								onChange: (e) => setSvc({
									...svc,
									enabled: e.target.checked
								})
							}), "Enabled"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: svc.earningsEnabled,
								onChange: (e) => setSvc({
									...svc,
									earningsEnabled: e.target.checked
								})
							}), "Earnings enabled"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: svc.adsEnabled,
								onChange: (e) => setSvc({
									...svc,
									adsEnabled: e.target.checked
								})
							}), "Ads enabled"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							disabled: busy,
							onClick: () => void saveService(),
							children: "Save service"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border bg-white p-4 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold",
						children: [
							"Existing services (",
							data?.services?.length || 0,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 max-h-[32rem] space-y-2 overflow-auto text-sm",
						children: (data?.services || []).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start justify-between gap-2 border-b border-slate-100 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-medium",
								children: [
									s.name,
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-slate-500",
										children: [
											"/",
											s.slug,
											" ",
											s.enabled ? "" : "(off)"
										]
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500 line-clamp-2",
								children: s.description
							})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine + " shrink-0 text-xs",
								onClick: () => editService(s),
								children: "Edit"
							})]
						}, s.id))
					})]
				})]
			}) : null,
			tab === "modules" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3 rounded-2xl border bg-white p-4 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Create / edit homepage module"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["Key", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								value: mod.key,
								onChange: (e) => setMod({
									...mod,
									key: e.target.value
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["Title", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								value: mod.title,
								onChange: (e) => setMod({
									...mod,
									title: e.target.value
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["Sort order", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								className: inputClass + " mt-1",
								value: mod.sortOrder,
								onChange: (e) => setMod({
									...mod,
									sortOrder: Number(e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["Item limit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								className: inputClass + " mt-1",
								value: mod.itemLimit,
								onChange: (e) => setMod({
									...mod,
									itemLimit: Number(e.target.value)
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: mod.enabled,
								onChange: (e) => setMod({
									...mod,
									enabled: e.target.checked
								})
							}), "Enabled"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							disabled: busy,
							onClick: () => void saveModule(),
							children: "Save module"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border bg-white p-4 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold",
						children: [
							"Modules (",
							data?.modules?.length || 0,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-2 text-sm",
						children: (data?.modules || []).map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex justify-between gap-2 border-b border-slate-100 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
								m.sortOrder,
								". ",
								m.title,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-slate-500",
									children: [
										"(",
										m.key,
										") limit ",
										m.itemLimit,
										" ",
										m.enabled ? "" : "· off"
									]
								})
							] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnLine + " text-xs",
								onClick: () => editModule(m),
								children: "Edit"
							})]
						}, m.id))
					})]
				})]
			}) : null,
			tab === "programmes" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "space-y-3 rounded-2xl border bg-white p-4 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold",
							children: "Create / edit earnings programme"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Programmes never pay for visiting alone. Eligibility and approval rules are required."
						}),
						[
							["code", "Code"],
							["name", "Name"],
							["eligibleRoles", "Eligible roles (comma)"],
							["eligibleServices", "Eligible services (comma)"]
						].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1",
								value: prog[k],
								onChange: (e) => setProg({
									...prog,
									[k]: e.target.value
								})
							})]
						}, k)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["Description", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass + " mt-1 min-h-[64px]",
								value: prog.description,
								onChange: (e) => setProg({
									...prog,
									description: e.target.value
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-xs font-semibold",
							children: ["Rules (shown to users)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: areaClass + " mt-1 min-h-[88px]",
								value: prog.rulesMd,
								onChange: (e) => setProg({
									...prog,
									rulesMd: e.target.value
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2",
							children: [
								["rewardCents", "Reward (cents)"],
								["minThresholdCents", "Min payout (cents)"],
								["dailyLimitCents", "Daily limit (cents)"],
								["monthlyLimitCents", "Monthly limit (cents)"]
							].map(([k, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-semibold",
								children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									className: inputClass + " mt-1",
									value: prog[k],
									onChange: (e) => setProg({
										...prog,
										[k]: Number(e.target.value)
									})
								})]
							}, k))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: prog.requiresApproval,
								onChange: (e) => setProg({
									...prog,
									requiresApproval: e.target.checked
								})
							}), "Requires approval"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: prog.active,
								onChange: (e) => setProg({
									...prog,
									active: e.target.checked
								})
							}), "Active"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							disabled: busy,
							onClick: () => void saveProgramme(),
							children: "Save programme"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border bg-white p-4 shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-semibold",
						children: [
							"Programmes (",
							data?.programmes?.length || 0,
							")"
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 max-h-[36rem] space-y-3 overflow-auto text-sm",
						children: (data?.programmes || []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "border-b border-slate-100 pb-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "font-medium",
										children: [
											p.name,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-xs text-slate-500",
												children: [
													p.active ? "active" : "off",
													" · ",
													(p.rewardCents / 100).toFixed(2),
													" KES"
												]
											})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnLine + " text-xs",
										onClick: () => editProgramme(p),
										children: "Edit"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-slate-600",
									children: p.description
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-[11px] text-slate-500 line-clamp-2",
									children: p.rulesMd
								})
							]
						}, p.id))
					})]
				})]
			}) : null
		]
	});
}
//#endregion
export { PlatformCoreAdmin as component };

//# sourceMappingURL=platform-core-CtidN0O3.js.map