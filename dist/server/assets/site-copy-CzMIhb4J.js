import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as saveCopyFn, i as restoreTopNavFn, r as getCopyFn, t as COPY_DEFAULTS } from "./site-copy-B5w_LaWY.js";
import { t as AdminNavLayoutPanel } from "./admin-nav-layout-panel-DRdntwZX.js";
//#region src/routes/desk/site-copy.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
					rows: k.endsWith("categories") || k.endsWith("sections") || k.endsWith("styles") ? 14 : k.endsWith("points") ? 5 : 2,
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

//# sourceMappingURL=site-copy-CzMIhb4J.js.map