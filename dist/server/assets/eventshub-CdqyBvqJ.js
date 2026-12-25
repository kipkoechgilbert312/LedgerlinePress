import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as SiteFrame } from "./site-frame-B5nxQ-na.js";
//#region src/routes/eventshub.tsx?tsr-split=component
/**
* EventsHub programme portal — under Me. Not the public /events feed.
*/
var import_jsx_runtime = require_jsx_runtime();
function EventsHubLanding() {
	const { user } = useCurrentUserState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-gradient-to-b from-[#12122b] to-[#1e1b4b] text-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-4xl px-4 py-14 sm:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.2em] text-indigo-200",
					children: "EventsHub"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl font-semibold sm:text-4xl",
					children: "Host events. Fill seats. Grow your community."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-2xl text-sm leading-relaxed text-indigo-100/90",
					children: "EventsHub is where organizers create listings, submit them for editorial review, track registrations and promote paid or free experiences. The public discovers approved events on the Events page — not here."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-8 flex flex-wrap gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/events",
						className: btnClass + " bg-orange-500 text-white no-underline hover:bg-orange-600",
						children: "Explore Events"
					}), user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/events/dashboard",
						className: btnClass + " bg-white text-indigo-900 no-underline",
						children: "Open organizer studio"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/register/events",
						className: btnClass + " bg-white text-indigo-900 no-underline",
						children: "Register as organizer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login/events",
						className: btnClass + " border border-white/40 text-white no-underline",
						children: "Organizer login"
					})] })]
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl space-y-8 px-4 py-12 sm:px-6",
		children: [[
			{
				t: "How publishing works",
				d: "Create a draft with title, poster, date, venue, category and pricing. Submit for review. Staff approve before the event appears on the public Events page."
			},
			{
				t: "Ticketing & registrations",
				d: "Mark events free or paid (KES by default). Visitors can register from the public event page. Organizers see counts in the studio."
			},
			{
				t: "Promotion",
				d: "Featured and sponsored placements can be enabled by administrators. Category chips on Events are managed in Desk → Hub categories."
			},
			{
				t: "Account isolation",
				d: "EventsHub access does not automatically unlock HeartBridge, CareerBridge or SokoHub studios. Each service uses its own account pathway."
			}
		].map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold text-slate-900",
				children: b.t
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm leading-relaxed text-slate-600",
				children: b.d
			})]
		}, b.t)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-center text-sm text-slate-500",
			children: "Full guide also available under Me · EventsHub and CMS page eventshub_guide."
		})]
	})] });
}
//#endregion
export { EventsHubLanding as component };

//# sourceMappingURL=eventshub-CdqyBvqJ.js.map