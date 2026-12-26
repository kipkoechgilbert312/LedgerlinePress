import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { a as adminSaveNavLinkFn, i as adminSaveChromeSettingsFn, n as adminListAllNavLinksFn, o as getChromeSettingsFn, r as adminReorderNavLinksFn, t as adminDeleteNavLinkFn } from "./nav-layout-function-Dd2t9JqR.js";
import { a as saveCopyFn, i as restoreTopNavFn, r as getCopyFn, t as COPY_DEFAULTS } from "./site-copy-CNeCvAUV.js";
//#region src/components/admin-nav-layout-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function AdminNavLayoutPanel() {
	const [chrome, setChrome] = (0, import_react.useState)(null);
	const [rows, setRows] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [newLabel, setNewLabel] = (0, import_react.useState)("");
	const [newHref, setNewHref] = (0, import_react.useState)("");
	const [newLoc, setNewLoc] = (0, import_react.useState)("top");
	async function load() {
		setChrome(await getChromeSettingsFn());
		setRows(await adminListAllNavLinksFn());
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	async function move(id, dir) {
		const idx = rows.findIndex((r) => r.id === id);
		if (idx < 0) return;
		const j = idx + dir;
		if (j < 0 || j >= rows.length) return;
		const next = [...rows];
		const a = next[idx];
		const b = next[j];
		const so = a.sort_order;
		a.sort_order = b.sort_order;
		b.sort_order = so;
		next[idx] = b;
		next[j] = a;
		setRows(next);
		await adminReorderNavLinksFn({ data: { items: next.map((r, i) => ({
			id: r.id,
			sortOrder: (i + 1) * 10,
			location: r.location,
			enabled: r.enabled
		})) } });
		await load();
		setMsg("Order saved");
	}
	async function setLocation(id, location) {
		const next = rows.map((r) => r.id === id ? {
			...r,
			location
		} : r);
		setRows(next);
		await adminReorderNavLinksFn({ data: { items: next.map((r, i) => ({
			id: r.id,
			sortOrder: r.sort_order || (i + 1) * 10,
			location: r.location,
			enabled: r.enabled
		})) } });
		setMsg(`Moved to ${location}`);
		await load();
	}
	async function toggleEnabled(id, enabled) {
		await adminReorderNavLinksFn({ data: { items: rows.map((r) => r.id === id ? {
			id: r.id,
			sortOrder: r.sort_order,
			location: r.location,
			enabled
		} : {
			id: r.id,
			sortOrder: r.sort_order,
			location: r.location,
			enabled: r.enabled
		}) } });
		await load();
	}
	function ChromeToggle({ label, checked, onChange }) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "flex items-center gap-2 text-xs border rounded-lg px-2 py-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "checkbox",
				checked,
				onChange: (e) => onChange(e.target.checked)
			}), label]
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Navbar & footer chrome"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute mt-1",
					children: "Sticky bars, show/hide entire top or footer nav."
				}),
				chrome ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeToggle, {
							label: "Top nav enabled",
							checked: chrome.top_nav_enabled !== false,
							onChange: (v) => void adminSaveChromeSettingsFn({ data: { topNavEnabled: v } }).then(load)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeToggle, {
							label: "Top nav sticky",
							checked: !!chrome.top_nav_sticky,
							onChange: (v) => void adminSaveChromeSettingsFn({ data: { topNavSticky: v } }).then(load)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeToggle, {
							label: "Footer nav enabled",
							checked: chrome.footer_nav_enabled !== false,
							onChange: (v) => void adminSaveChromeSettingsFn({ data: { footerNavEnabled: v } }).then(load)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeToggle, {
							label: "Footer nav sticky",
							checked: !!chrome.footer_nav_sticky,
							onChange: (v) => void adminSaveChromeSettingsFn({ data: { footerNavSticky: v } }).then(load)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeToggle, {
							label: "Topics bar enabled",
							checked: chrome.show_categories_in_top !== false,
							onChange: (v) => void adminSaveChromeSettingsFn({ data: { showCategoriesInTop: v } }).then(load)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeToggle, {
							label: "Services in top",
							checked: chrome.show_services_in_top !== false,
							onChange: (v) => void adminSaveChromeSettingsFn({ data: { showServicesInTop: v } }).then(load)
						})
					]
				}) : null
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Add page / service link"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "Label",
						value: newLabel,
						onChange: (e) => setNewLabel(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass,
						placeholder: "/path or https://",
						value: newHref,
						onChange: (e) => setNewHref(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						className: inputClass,
						value: newLoc,
						onChange: (e) => setNewLoc(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "top",
								children: "Top nav"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "footer",
								children: "Footer"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "both",
								children: "Both"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "none",
								children: "Hidden (disabled location)"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						onClick: () => void adminSaveNavLinkFn({ data: {
							label: newLabel,
							href: newHref,
							location: newLoc,
							enabled: newLoc !== "none",
							sortOrder: (rows.length + 1) * 10
						} }).then(() => {
							setNewLabel("");
							setNewHref("");
							setMsg("Link added");
							return load();
						}),
						children: "Add"
					})
				]
			})] }),
			[
				"top",
				"topics",
				"footer",
				"both",
				"none"
			].map((loc) => {
				const list = rows.filter((r) => r.location === loc).sort((a, b) => a.sort_order - b.sort_order);
				if (!list.length && loc === "none") return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					className: "text-sm font-semibold capitalize",
					children: [
						loc === "none" ? "Hidden" : loc === "topics" ? "Topics / categories bar" : loc === "top" ? "Top product nav (dark)" : `${loc} nav`,
						" (",
						list.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 space-y-1",
					children: [list.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center gap-2 text-xs border border-line rounded-lg px-2 py-1.5 bg-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: r.enabled !== false,
								title: "Enabled",
								onChange: (e) => void toggleEnabled(r.id, e.target.checked)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium min-w-[6rem]",
								children: r.label
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-mute truncate max-w-[10rem]",
								children: r.href
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "underline",
								onClick: () => void move(r.id, -1),
								children: "↑"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "underline",
								onClick: () => void move(r.id, 1),
								children: "↓"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass + " w-28",
								value: r.location,
								onChange: (e) => void setLocation(r.id, e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "top",
										children: "Top product"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "topics",
										children: "Topics bar"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "footer",
										children: "Footer"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "both",
										children: "Both"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "none",
										children: "Hidden"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-red-700 underline",
								onClick: () => void adminDeleteNavLinkFn({ data: { id: r.id } }).then(load),
								children: "Delete"
							})
						]
					}, r.id)), !list.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "text-mute text-xs",
						children: "No links here — add or move from another zone."
					}) : null]
				})] }, loc);
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-teal-800",
				children: msg
			}) : null
		]
	});
}
//#endregion
//#region src/routes/desk/site-copy.tsx?tsr-split=component
function Page() {
	const [copy, setCopy] = (0, import_react.useState)(COPY_DEFAULTS);
	const [price, setPrice] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [find, setFind] = (0, import_react.useState)("");
	const [changed, setChanged] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		getCopyFn().then(setCopy).catch(() => setMsg("Could not load saved text."));
	}, []);
	const run = (p, done) => p.then(() => setMsg(done)).catch((e) => setMsg(e.message));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-2xl space-y-4 p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/desk",
				className: "text-sm font-bold",
				children: "← Back to admin dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", { children: "Website text and CV price" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "Jobs sections: title ; rule or keywords separated by | ; cards, hero, ranked, list, chips, tiles, gradient, midnight, timeline, zigzag, magazine, ticket, snap, mosaic, bubbles, ribbon, outline, pastel, stack, banner."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "Events sections: title ; rule or category ; style (poster, spotlight, flyer, film, cards, hero, ranked, list, chips, tiles, gradient, midnight, timeline, zigzag, magazine, ticket, snap, mosaic, bubbles, ribbon, outline, pastel, stack, banner)."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mute",
				children: "Section styles: one line per category, written as slug | magazine, grid, spotlight or timeline | description."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "search",
				placeholder: "Search any text on the site",
				className: "w-full rounded border border-line bg-card p-2",
				value: find,
				onChange: (e) => setFind(e.target.value)
			}),
			Object.keys(COPY_DEFAULTS).filter((k) => (k + " " + copy[k]).toLowerCase().includes(find.toLowerCase())).map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm font-bold",
				children: [k.replaceAll("_", " "), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					rows: k.endsWith("sections") || k.endsWith("styles") ? 14 : k.endsWith("points") ? 5 : 2,
					className: "mt-1 w-full rounded border border-line bg-card p-2 font-normal",
					value: copy[k],
					onChange: (e) => {
						setCopy({
							...copy,
							[k]: e.target.value
						});
						setChanged((c) => ({
							...c,
							[k]: e.target.value
						}));
					}
				})]
			}, k)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm font-bold",
				children: ["New CV download price in KES (leave blank to keep)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					type: "number",
					min: "1",
					className: "mt-1 w-full rounded border border-line bg-card p-2",
					value: price,
					onChange: (e) => setPrice(e.target.value)
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "rounded-lg bg-navy px-4 py-2 font-bold text-white",
				onClick: () => run(saveCopyFn({ data: {
					copy: changed,
					price: Number(price) || void 0
				} }), "Saved."),
				children: "Save"
			}),
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: "rounded-lg border border-line px-4 py-2 font-bold",
				onClick: () => run(restoreTopNavFn(), "Top bar links restored."),
				children: "Restore top bar links"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: msg
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminNavLayoutPanel, {})
		]
	});
}
//#endregion
export { Page as component };

//# sourceMappingURL=site-copy-DLRpHNgy.js.map