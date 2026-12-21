import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { t as Route } from "./dashboard-CYVLysGI.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
//#region src/routes/staff/dashboard.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function StaffDash() {
	const { chrome, dash } = Route.useLoaderData();
	if (dash?.error) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-3 py-12 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-mute",
				children: dash.error
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "mt-4 inline-block text-claret underline",
				children: "Sign in"
			})]
		})
	});
	const m = dash?.metrics || {};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-3 py-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-serif text-2xl text-claret",
					children: "Staff dashboard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-mute",
					children: [
						dash?.profile?.display_name || "Staff",
						" · role ",
						dash?.profile?.role || "—"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-xs text-mute",
					children: ["Capabilities: ", (dash?.capabilities || []).join(", ") || "none assigned yet"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/desk",
					className: btnClass + " mt-4 inline-block",
					children: "Open full Desk"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
					children: [
						m.classifieds ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							title: "Classifieds",
							lines: [
								`Pending ${m.classifieds.pending}`,
								`Live ${m.classifieds.live}`,
								`Expired ${m.classifieds.expired}`
							],
							href: "/classifieds"
						}) : null,
						m.predictions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							title: "Predictions",
							lines: [
								`Live ${m.predictions.live}`,
								`Unlocks ${m.predictions.unlocks}`,
								`Views ${m.predictions.views}`
							],
							href: "/predictions"
						}) : null,
						m.courses ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							title: "Courses",
							lines: [`Published ${m.courses.published}`, `Enrollments ${m.enrollments?.c ?? 0}`],
							href: "/courses"
						}) : null,
						m.ads ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							title: "Ads",
							lines: [
								`Live ${m.ads.live}`,
								`Pending ${m.ads.pending}`,
								`Clicks ${m.ads.clicks}`
							],
							href: "/advertise"
						}) : null,
						m.subscribers ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							title: "Subscribers",
							lines: [`Count ${m.subscribers.c ?? m.subscribers}`],
							href: "/newsletter"
						}) : null,
						m.stk ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
							title: "M-Pesa STK",
							lines: [`Paid ${m.stk.paid}`, `Prompted ${m.stk.prompted}`],
							href: "/desk"
						}) : null
					]
				})
			]
		})
	});
}
function Card({ title, lines, href }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href,
		className: "rounded-xl border border-line bg-card p-4 hover:border-claret",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-semibold text-ink",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-2 space-y-1 text-sm text-mute",
			children: lines.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: l }, l))
		})]
	});
}
//#endregion
export { StaffDash as component };

//# sourceMappingURL=dashboard-BACJfUoa.js.map