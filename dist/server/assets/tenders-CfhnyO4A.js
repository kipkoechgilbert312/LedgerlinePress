import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { c as tenderSettingsFn, i as listTendersFn } from "./tenders-function-DVQgcgYc.js";
//#region src/routes/tenders/index.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function TendersPage() {
	const [settings, setSettings] = (0, import_react.useState)(null);
	const [tenders, setTenders] = (0, import_react.useState)([]);
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [orgType, setOrgType] = (0, import_react.useState)("");
	const [loading, setLoading] = (0, import_react.useState)(true);
	async function load() {
		setLoading(true);
		try {
			const [s, list] = await Promise.all([tenderSettingsFn(), listTendersFn({ data: {
				q: q || void 0,
				category: category || void 0,
				orgType: orgType || void 0
			} })]);
			setSettings(s);
			setTenders(list.tenders || []);
			setCategories(list.categories || []);
		} finally {
			setLoading(false);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, [category, orgType]);
	if (settings && !settings.enabled) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-2xl",
			children: "Tenders"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-mute",
			children: "This board is currently unavailable."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-4xl px-4 py-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-3xl font-semibold",
					children: settings?.pageTitle || "Tenders & RFPs"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-mute",
					children: settings?.pageSubtitle || "Government and corporate tenders."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/tenders/subscribe",
						className: "rounded-full bg-claret px-4 py-2 text-sm font-semibold text-white",
						children: "Bidder subscription"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/tenders/new",
						className: "rounded-full border border-line px-4 py-2 text-sm font-semibold",
						children: "Post a tender"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-6 flex flex-wrap gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					load();
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "min-w-[180px] flex-1 rounded-lg border border-line px-3 py-2 text-sm",
						placeholder: "Search title, org, reference…",
						value: q,
						onChange: (e) => setQ(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "rounded-lg border border-line px-3 py-2 text-sm",
						value: category,
						onChange: (e) => setCategory(e.target.value),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "All categories"
						}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: c.slug,
							children: c.name
						}, c.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: "rounded-lg border border-line px-3 py-2 text-sm",
						value: orgType,
						onChange: (e) => setOrgType(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "All issuers"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "government",
								children: "Government"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "corporate",
								children: "Corporate"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "ngo",
								children: "NGO"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "other",
								children: "Other"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						className: "rounded-lg bg-ink px-4 py-2 text-sm font-semibold text-paper",
						children: "Search"
					})
				]
			}),
			loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-mute",
				children: "Loading…"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "mt-8 space-y-4",
				children: [tenders.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 text-xs text-mute",
							children: [
								t.isFeatured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-claret/10 px-2 py-0.5 font-semibold text-claret",
									children: "Featured"
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "capitalize",
									children: t.organizationType
								}),
								t.categoryName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", t.categoryName] }) : null,
								t.referenceCode ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· Ref ", t.referenceCode] }) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-display text-lg font-semibold",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/tenders/$slug",
								params: { slug: t.slug },
								className: "hover:text-claret",
								children: t.title
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm font-medium",
							children: t.organization
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 line-clamp-2 text-sm text-mute",
							children: t.summary
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-3 text-xs text-mute",
							children: [
								t.closingAt ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["Closes ", String(t.closingAt).slice(0, 10)] }) : null,
								t.locationName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· ", t.locationName] }) : null,
								t.budgetText ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["· Budget ", t.budgetText] }) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									"· ",
									t.bidsCount,
									" bids"
								] })
							]
						})
					]
				}, t.id)), !loading && !tenders.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-12 text-center text-mute",
					children: "No open tenders match your filters."
				}) : null]
			})
		]
	});
}
//#endregion
export { TendersPage as component };

//# sourceMappingURL=tenders-CfhnyO4A.js.map