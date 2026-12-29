import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { s as listEventAuditFn, t as addModerationNoteFn } from "./eventshub-completion-function-DvpmC88A.js";
//#region src/routes/desk.eventshub-audit.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EventsHubAudit() {
	const [eventId, setEventId] = (0, import_react.useState)("");
	const [rows, setRows] = (0, import_react.useState)(null);
	const [note, setNote] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const load = (id) => listEventAuditFn({ data: { eventId: id } }).then((r) => setRows(Array.isArray(r) ? r : [])).catch((e) => setMsg(e?.message || "Could not load the audit trail."));
	(0, import_react.useEffect)(() => {
		load("");
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-6xl p-4 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl font-bold",
				children: "EventsHub audit trail"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-neutral-600",
				children: "Every moderation, payment, refund and payout action, newest first. Filter by event id, and add notes to an event."
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-3 rounded-md bg-neutral-100 p-2 text-sm",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-wrap items-end gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					load(eventId);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["Event id", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "ml-2 rounded border px-2 py-1",
						value: eventId,
						onChange: (e) => setEventId(e.target.value)
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "rounded-md border px-3 py-1 text-sm",
					children: "Filter"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "mt-4 flex flex-wrap items-end gap-2",
				onSubmit: (e) => {
					e.preventDefault();
					if (!eventId) {
						setMsg("Enter an event id to add a note.");
						return;
					}
					addModerationNoteFn({ data: {
						eventId,
						note
					} }).then(() => {
						setNote("");
						setMsg("Note added.");
						return load(eventId);
					}).catch((err) => setMsg(err?.message || "Note could not be saved."));
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: ["Moderation note", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "ml-2 w-96 rounded border px-2 py-1",
						value: note,
						onChange: (e) => setNote(e.target.value),
						maxLength: 500
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "submit",
					className: "rounded-md bg-neutral-900 px-3 py-1 text-sm font-bold text-white",
					children: "Add note"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[800px] text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-neutral-500",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1",
								children: "When"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Actor" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Action" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Entity" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Event" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Detail" })
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [(rows || []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "py-1 whitespace-nowrap",
								children: new Date(r.created_at).toLocaleString()
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.actor_name || r.actor_id }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.action }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", { children: [
								r.entity,
								" ",
								r.entity_id
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.event_id || "—" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "max-w-md break-words",
								children: typeof r.detail === "string" ? r.detail : JSON.stringify(r.detail)
							})
						]
					}, r.id)), rows && !rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 6,
						className: "py-4 text-neutral-500",
						children: "Nothing recorded yet."
					}) }) : null] })]
				})
			})
		]
	});
}
//#endregion
export { EventsHubAudit as component };

//# sourceMappingURL=desk.eventshub-audit-DH18dNDH.js.map