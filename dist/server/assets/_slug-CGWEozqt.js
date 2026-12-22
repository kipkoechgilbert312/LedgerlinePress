import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./_slug-BjtLhiIP.js";
import { n as SiteFrame } from "./site-frame-0HiG-PEz.js";
//#region src/routes/courses/$slug.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function CourseDetail() {
	const { chrome, course, methods, notesCount, examsCount, slug } = Route.useLoaderData();
	if (!course) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "py-12 text-center text-mute",
			children: "Course not found."
		})
	});
	const mode = course.access_mode || "pay_first";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "mx-auto max-w-3xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/courses",
					className: "text-sm text-claret",
					children: "← Courses"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-3 font-serif text-3xl text-ink",
					children: course.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-mute",
					children: course.summary
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 font-serif text-2xl text-claret",
					children: course.price_cents > 0 ? `KSh ${(course.price_cents / 100).toLocaleString()}` : "Free"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 space-y-1 text-sm text-mute",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["Access: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: mode === "study_first" ? "Study first (pay later for cert)" : "Pay first" })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							notesCount,
							" note(s) · ",
							examsCount,
							" exam(s) · Pass mark ",
							course.pass_percent || 70,
							"%"
						] }),
						course.certificate_enabled !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Certificate available after pass" }) : null
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/how-it-works/$key",
						params: { key: "courses" },
						className: "inline-flex items-center gap-1 rounded-lg border border-claret/40 bg-claret/5 px-3 py-1.5 text-sm font-semibold text-claret hover:bg-claret/10",
						children: "Click here to read how it works →"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "prose mt-6 whitespace-pre-wrap",
					children: course.body_md
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/courses/$slug/learn",
						params: { slug },
						className: btnClass + " inline-block no-underline",
						children: "Start learning"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "rounded-lg border border-line px-4 py-2 text-sm font-semibold",
						children: "Register to continue"
					})]
				}),
				course.price_cents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-4 text-xs text-mute",
					children: ["Payment methods: ", (methods || []).map((m) => m.method_code).join(", ") || "Set by LedgerlinePress"]
				}) : null
			]
		})
	});
}
//#endregion
export { CourseDetail as component };

//# sourceMappingURL=_slug-CGWEozqt.js.map