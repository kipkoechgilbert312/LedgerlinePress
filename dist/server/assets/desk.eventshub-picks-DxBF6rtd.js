import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as setEditorPickFn, t as editorPickCandidatesFn } from "./events-discovery-function-BHHJZBRA.js";
//#region src/routes/desk.eventshub-picks.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EditorPicks() {
	const [events, setEvents] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const load = () => editorPickCandidatesFn().then((r) => setEvents(Array.isArray(r) ? r : [])).catch((e) => setMsg(e?.message || "Could not load events."));
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const save = (id, pick, order) => setEditorPickFn({ data: {
		eventId: id,
		pick,
		order
	} }).then(() => {
		setMsg(pick ? "Editor's pick saved." : "Removed from editor's picks.");
		return load();
	}).catch((e) => setMsg(e?.message || "Could not save."));
	const picks = (events || []).filter((e) => e.isEditorPick).sort((a, b) => a.editorOrder - b.editorOrder);
	const others = (events || []).filter((e) => !e.isEditorPick);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-5xl p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl font-bold",
				children: "EventsHub editor's picks"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-2xl text-sm text-neutral-600",
				children: "Only events chosen here are shown as editor's picks. The first pick is the homepage hero when it is set."
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-3 rounded-md bg-neutral-100 p-2 text-sm",
				children: msg
			}) : null,
			!events ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-sm text-neutral-500",
				children: "Loading…"
			}) : null,
			events ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "text-lg font-semibold",
					children: [
						"Current picks (",
						picks.length,
						")"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 divide-y",
					children: [picks.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium",
							children: e.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2 text-sm",
							children: [
								"Position",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "number",
									min: 0,
									max: 999,
									defaultValue: e.editorOrder,
									"aria-label": `Position of ${e.title}`,
									className: "w-20 rounded border px-2 py-1",
									id: `order-${e.id}`
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "underline",
									onClick: () => void save(e.id, true, Number(document.getElementById(`order-${e.id}`)?.value || 0)),
									children: "Save"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									className: "text-rose-700 underline",
									onClick: () => void save(e.id, false, 0),
									children: "Remove"
								})
							]
						})]
					}, e.id)), !picks.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "py-3 text-sm text-neutral-500",
						children: "No editor's picks yet."
					}) : null]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold",
					children: "Add a pick"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-2 divide-y",
					children: [others.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 py-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: e.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "underline",
							onClick: () => void save(e.id, true, picks.length),
							children: "Make editor's pick"
						})]
					}, e.id)), !others.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "py-3 text-sm text-neutral-500",
						children: "Every upcoming event is already a pick."
					}) : null]
				})]
			})] }) : null
		]
	});
}
//#endregion
export { EditorPicks as component };

//# sourceMappingURL=desk.eventshub-picks-DxBF6rtd.js.map