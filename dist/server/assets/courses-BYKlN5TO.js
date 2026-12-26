import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./courses-DnFB0Q5c.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
import { t as PageAd } from "./page-ad-CtT_4hfD.js";
//#region src/components/service-hub-shell.tsx
var import_jsx_runtime = require_jsx_runtime();
function ServiceHubShell({ kicker, title, tagline, description, actions, children, tone = "claret" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-[70vh] bg-[#f5f8fa]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
			className: `bg-gradient-to-br ${tone === "teal" ? "from-teal-900 via-teal-800 to-teal-700" : tone === "navy" ? "from-slate-900 via-slate-800 to-indigo-900" : tone === "brass" ? "from-amber-900 via-amber-800 to-orange-800" : "from-[#3d0a18] via-[#7f1733] to-[#a61e42]"} text-white`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-10 sm:py-14",
				children: [
					kicker ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70",
						children: kicker
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-serif text-3xl font-semibold tracking-tight sm:text-4xl",
						children: title
					}),
					tagline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-lg text-white/90",
						children: tagline
					}) : null,
					description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 max-w-2xl text-sm leading-relaxed text-white/75",
						children: description
					}) : null,
					actions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6 flex flex-wrap gap-2",
						children: actions
					}) : null
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-6xl px-4 py-8",
			children
		})]
	});
}
function HubCard({ title, blurb, href, meta }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: href,
		className: "group flex flex-col rounded-2xl border border-[#eff2f5] bg-white p-5 shadow-sm transition hover:border-claret/40 hover:shadow-md",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-lg text-ink group-hover:text-claret",
				children: title
			}),
			blurb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 flex-1 text-sm text-mute",
				children: blurb
			}) : null,
			meta ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-[11px] font-semibold uppercase tracking-wide text-claret",
				children: meta
			}) : null
		]
	});
}
function HubStatRow({ items }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mb-8 grid gap-3 sm:grid-cols-3",
		children: items.map((it) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-xl border border-[#eff2f5] bg-white px-4 py-3 text-center shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] font-semibold uppercase tracking-widest text-[#a1a5b7]",
				children: it.label
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xl font-bold text-[#7f1733]",
				children: it.value
			})]
		}, it.label))
	});
}
//#endregion
//#region src/routes/courses/index.tsx?tsr-split=component
function CoursesPage() {
	const { chrome, courses, terms } = Route.useLoaderData();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ServiceHubShell, {
			kicker: "LedgerlinePress",
			title: "StudyHub",
			tagline: "Learning & career resources",
			description: "Practical skills courses, notes and certificates. Pay once, learn at your pace — M-Pesa STK and other methods supported.",
			tone: "claret",
			actions: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/services/cv-builder",
				className: btnClass + " bg-white text-claret no-underline",
				children: "CV builder"
			}),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "courses",
					className: "mb-6"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubStatRow, { items: [
					{
						label: "Format",
						value: "Self-paced"
					},
					{
						label: "Payments",
						value: "STK & card"
					},
					{
						label: "Catalogue",
						value: `${(courses || []).length || "—"} courses`
					}
				] }),
				terms?.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-4 rounded-lg border border-line bg-white px-3 py-2 text-sm text-mute",
					children: terms?.summary
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: [(courses || []).length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute col-span-full",
						children: "Courses will appear here when published by the desk."
					}) : null, (courses || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HubCard, {
						title: c.title || c.name,
						blurb: c.summary || c.description || "",
						href: `/courses/${c.slug}`,
						meta: c.priceLabel || (c.priceCents != null ? `${(c.priceCents / 100).toFixed(0)} KES` : "Enroll")
					}, c.id || c.slug))]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mt-10" })
			]
		})
	});
}
//#endregion
export { CoursesPage as component };

//# sourceMappingURL=courses-BYKlN5TO.js.map