import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { l as markNoteCompleteFn } from "./course-learning-function-cV-nNqPb.js";
import { t as Route } from "./_slug.note._noteId-DNYQ8Kyx.js";
import { n as SiteFrame } from "./site-frame-Dr3BNUpV.js";
//#region src/routes/courses/$slug.note.$noteId.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NotePage() {
	const { chrome, note, course, slug, error } = Route.useLoaderData();
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	if (error || !note) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-2xl px-3 py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-claret",
					children: error || "Note not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/courses/$slug/learn",
					params: { slug },
					className: "mt-4 inline-block text-sm text-claret underline",
					children: "← Back to learning path"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/join",
							className: "font-semibold text-claret",
							children: "Register"
						}),
						" or",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login",
							className: "font-semibold text-claret",
							children: "sign in"
						}),
						" if needed."
					]
				})
			]
		})
	});
	async function done() {
		setBusy(true);
		try {
			await markNoteCompleteFn({ data: { noteId: note.id } });
			setMsg("Marked complete.");
		} catch (e) {
			setMsg(String(e?.message || e));
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-2xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/courses/$slug/learn",
					params: { slug },
					className: "text-sm text-claret",
					children: ["← ", course?.title || "Course"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-serif text-2xl text-ink",
					children: note.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose mt-6 max-w-none whitespace-pre-wrap",
					children: note.body_md
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => void done(),
						children: "Mark as completed"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/courses/$slug/learn",
						params: { slug },
						className: "rounded-lg border border-line px-4 py-2 text-sm font-semibold",
						children: "Back to path"
					})]
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-green-800",
					children: msg
				}) : null
			]
		})
	});
}
//#endregion
export { NotePage as component };

//# sourceMappingURL=_slug.note._noteId-DAz9TgBj.js.map