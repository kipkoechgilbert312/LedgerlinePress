import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { ct as getHomepageEditorialSectionsFn } from "./api-functions-CFSt0ucL.js";
import { t as FAMILIES } from "./section-families-iHHKel4D.js";
import { n as restoreDefaultHomepageFn, r as saveHomepageRuleFn, t as getHomepageRulesFn } from "./homepage-rules-function-DVzM5VR8.js";
//#region src/routes/desk.homepage-rules.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function HomepageRules() {
	const [rows, setRows] = (0, import_react.useState)([]);
	const [error, setError] = (0, import_react.useState)("");
	const [note, setNote] = (0, import_react.useState)("");
	async function load() {
		try {
			const [sections, rules] = await Promise.all([getHomepageEditorialSectionsFn({ data: { limitSections: 40 } }), getHomepageRulesFn()]);
			const list = (Array.isArray(sections) ? sections : []).map((s) => ({
				key: String(s.slug),
				title: String(s.title || s.slug),
				rule: {
					family: "",
					locked: false,
					hideable: true,
					personalise: null,
					minItems: 2,
					maxItems: 0,
					protected: false,
					position: null,
					...rules?.[s.slug] || {}
				}
			}));
			setRows(list);
			setError("");
		} catch (e) {
			setError(e.message || "Could not load sections.");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	function update(key, patch) {
		setRows((rs) => rs.map((r) => r.key === key ? {
			...r,
			rule: {
				...r.rule,
				...patch
			}
		} : r));
	}
	async function save(r) {
		setError("");
		try {
			await saveHomepageRuleFn({ data: {
				sectionKey: r.key,
				family: r.rule.family || "",
				locked: !!r.rule.locked,
				hideable: r.rule.hideable !== false,
				personalise: r.rule.personalise ?? null,
				minItems: r.rule.minItems ?? 2,
				maxItems: r.rule.maxItems ?? 0,
				protected: !!r.rule.protected,
				position: r.rule.position ?? null
			} });
			setNote(`Saved: ${r.title}`);
		} catch (e) {
			setError(e.message || "Could not save that rule.");
		}
	}
	async function restore() {
		if (!window.confirm("Restore the default homepage? Every section rule will be removed.")) return;
		try {
			await restoreDefaultHomepageFn();
			setNote("Default homepage restored.");
			await load();
		} catch (e) {
			setError(e.message || "Could not restore the default.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl font-bold",
					children: "Homepage section rules"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 max-w-2xl text-sm text-neutral-600",
					children: "Set how each admin section behaves for every visitor. Breaking news and the page-wide rule against repeated stories always apply."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: restore,
					className: "rounded-md border border-rose-300 px-3 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-50",
					children: "Restore default homepage"
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "mt-4 rounded-md bg-rose-50 p-3 text-sm text-rose-800",
				children: error
			}) : null,
			note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-4 rounded-md bg-emerald-50 p-3 text-sm text-emerald-900",
				children: note
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[900px] border-collapse text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-neutral-300 text-xs uppercase tracking-wide text-neutral-600",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Section"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Family"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Locked"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Reader can hide"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Personalise"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Min stories"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Max stories"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Protected"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-2 pr-2",
								children: "Position"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "py-2" })
						]
					}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-b border-neutral-200 align-top",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "py-2 pr-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-semibold",
										children: r.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs text-neutral-500",
										children: r.key
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": `Family for ${r.title}`,
									value: r.rule.family || "",
									onChange: (e) => update(r.key, { family: e.target.value }),
									className: "rounded border border-neutral-300 px-1 py-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "",
										children: "Automatic"
									}), FAMILIES.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: f,
										children: f
									}, f))]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": `Locked ${r.title}`,
									type: "checkbox",
									checked: !!r.rule.locked,
									onChange: (e) => update(r.key, { locked: e.target.checked })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": `Reader can hide ${r.title}`,
									type: "checkbox",
									checked: r.rule.hideable !== false,
									onChange: (e) => update(r.key, { hideable: e.target.checked })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
									"aria-label": `Personalise ${r.title}`,
									value: r.rule.personalise === null || r.rule.personalise === void 0 ? "" : r.rule.personalise ? "yes" : "no",
									onChange: (e) => update(r.key, { personalise: e.target.value === "" ? null : e.target.value === "yes" }),
									className: "rounded border border-neutral-300 px-1 py-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Family default"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "yes",
											children: "Yes"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "no",
											children: "No"
										})
									]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": `Minimum stories ${r.title}`,
									type: "number",
									min: 1,
									max: 12,
									value: r.rule.minItems ?? 2,
									onChange: (e) => update(r.key, { minItems: Number(e.target.value) }),
									className: "w-16 rounded border border-neutral-300 px-1 py-1"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": `Maximum stories ${r.title}`,
									type: "number",
									min: 0,
									max: 40,
									value: r.rule.maxItems ?? 0,
									onChange: (e) => update(r.key, { maxItems: Number(e.target.value) }),
									className: "w-16 rounded border border-neutral-300 px-1 py-1"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": `Protected ${r.title}`,
									type: "checkbox",
									checked: !!r.rule.protected,
									onChange: (e) => update(r.key, { protected: e.target.checked })
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2 pr-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": `Position ${r.title}`,
									type: "number",
									min: 0,
									max: 39,
									placeholder: "auto",
									value: r.rule.position ?? "",
									onChange: (e) => update(r.key, { position: e.target.value === "" ? null : Number(e.target.value) }),
									className: "w-16 rounded border border-neutral-300 px-1 py-1"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => save(r),
									className: "rounded bg-neutral-900 px-3 py-1 text-xs font-bold text-white",
									children: "Save"
								})
							})
						]
					}, r.key)), !rows.length && !error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 10,
						className: "py-6 text-neutral-500",
						children: "No admin sections are configured yet."
					}) }) : null] })]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-xs text-neutral-500",
				children: "Preview any change with Homepage persona preview before relying on it."
			})
		]
	});
}
//#endregion
export { HomepageRules as component };

//# sourceMappingURL=desk.homepage-rules-DGGJkepP.js.map