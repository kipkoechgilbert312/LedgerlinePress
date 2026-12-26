import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass } from "./ui-DouVoCoB.js";
import { r as serviceKeyFromAuthEmail, t as isServiceAuthEmail } from "./service-identity-Ckabe3pH.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as navigateToResolvedDashboard } from "./resolve-dashboard-CaThlPE0.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
//#region src/lib/greeting.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Time-of-day greeting for post-login dashboards.
* Uses the visitor's local clock (client) or optional Date override (tests).
*/
function timeOfDayGreeting(now = /* @__PURE__ */ new Date()) {
	const h = now.getHours();
	if (h < 12) return "Good morning";
	if (h < 17) return "Good afternoon";
	return "Good evening";
}
/** e.g. "Good morning, Gilbert" */
function personalGreeting(displayName, now = /* @__PURE__ */ new Date()) {
	const g = timeOfDayGreeting(now);
	const first = (displayName || "").trim().split(/\s+/)[0];
	if (first) return `${g}, ${first}`;
	return g;
}
//#endregion
//#region src/routes/my-dashboard.tsx?tsr-split=component
/**
* Smart post-login home: resolve role and hard-redirect to the correct dashboard.
* Never leaves a blank page — always shows progress + manual links.
*/
var import_jsx_runtime = require_jsx_runtime();
var ROLE_HOME = {
	subscriber: {
		href: "/earn",
		label: "Reader dashboard",
		blurb: "Saved stories, invites, and reader rewards."
	},
	author: {
		href: "/author/dashboard",
		label: "Author studio",
		blurb: "Stories, earnings, payouts."
	},
	columnist: {
		href: "/author/dashboard",
		label: "Author studio",
		blurb: "Stories and columns."
	},
	specialist: {
		href: "/author/dashboard",
		label: "Author studio",
		blurb: "Specialist publishing."
	},
	recipe_chef: {
		href: "/author/dashboard",
		label: "Author studio",
		blurb: "Recipes and stories."
	},
	community_reporter: {
		href: "/reporters/dashboard",
		label: "Reporter desk",
		blurb: "Tips and field updates."
	},
	reporter: {
		href: "/reporters/dashboard",
		label: "Reporter desk",
		blurb: "Tips and field updates."
	},
	hope_contributor: {
		href: "/hope/dashboard",
		label: "Hope desk",
		blurb: "Hope story workspace."
	},
	hope: {
		href: "/hope/dashboard",
		label: "Hope desk",
		blurb: "Hope story workspace."
	},
	heartbridge: {
		href: "/heartbridge/dashboard",
		label: "HeartBridge",
		blurb: "Care workspace."
	},
	soko_seller: {
		href: "/classifieds/dashboard",
		label: "SokoHub",
		blurb: "Listings and orders."
	},
	seller: {
		href: "/classifieds/dashboard",
		label: "SokoHub",
		blurb: "Listings and orders."
	},
	employer: {
		href: "/employer/dashboard",
		label: "Employer",
		blurb: "Jobs and applicants."
	},
	career_seeker: {
		href: "/seeker/dashboard",
		label: "Seeker",
		blurb: "Applications and CV."
	},
	seeker: {
		href: "/seeker/dashboard",
		label: "Seeker",
		blurb: "Applications and CV."
	},
	business_connect: {
		href: "/directory/dashboard",
		label: "BizConnect",
		blurb: "Business directory."
	},
	savings: {
		href: "/savings",
		label: "Money Lockers",
		blurb: "Savings workspace."
	},
	editor: {
		href: "/desk",
		label: "Newsroom desk",
		blurb: "Editorial control."
	},
	admin: {
		href: "/desk",
		label: "Newsroom desk",
		blurb: "Full control plane."
	},
	super_admin: {
		href: "/desk",
		label: "Newsroom desk",
		blurb: "Full control plane."
	},
	superadmin: {
		href: "/desk",
		label: "Newsroom desk",
		blurb: "Full control plane."
	},
	accountant: {
		href: "/desk",
		label: "Staff desk",
		blurb: "Payouts and ledger."
	},
	support: {
		href: "/desk",
		label: "Staff desk",
		blurb: "Support queue."
	},
	marketer: {
		href: "/desk",
		label: "Staff desk",
		blurb: "Growth and ads."
	},
	staff: {
		href: "/staff/dashboard",
		label: "Staff",
		blurb: "Staff tools."
	},
	technical: {
		href: "/desk",
		label: "Staff desk",
		blurb: "Technical tools."
	},
	event_organizer: {
		href: "/events/dashboard",
		label: "EventsHub studio",
		blurb: "Events, tickets, attendees and payouts."
	},
	organizer: {
		href: "/events/dashboard",
		label: "EventsHub studio",
		blurb: "Events, tickets, attendees and payouts."
	}
};
function MyDashboardRedirect() {
	const { user, isPending } = useCurrentUserState();
	const [role, setRole] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [tried, setTried] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user?.id) return;
		let cancelled = false;
		(async () => {
			try {
				let preferred = "";
				try {
					preferred = (sessionStorage.getItem("ll-preferred-role") || "").toLowerCase();
				} catch {}
				const em = String(user?.primaryEmail || "");
				if (isServiceAuthEmail(em) && serviceKeyFromAuthEmail(em) === "events") {
					preferred = "event_organizer";
					try {
						sessionStorage.setItem("ll-preferred-role", "event_organizer");
					} catch {}
				}
				const path = await navigateToResolvedDashboard({
					preferredRole: preferred || void 0,
					stayIfThere: true,
					fallbackPath: preferred === "event_organizer" || preferred === "events" || preferred === "organizer" ? "/events/dashboard" : "/my-dashboard"
				});
				if (cancelled) return;
				setRole(path.includes("/desk") ? "admin" : path);
				setTried(true);
			} catch (e) {
				if (!cancelled) {
					setErr(e instanceof Error ? e.message : "Could not resolve dashboard");
					setTried(true);
				}
			}
		})();
		return () => {
			cancelled = true;
		};
	}, [user?.id]);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "flex min-h-[70vh] items-center justify-center bg-[#f5f8fa] px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-sm rounded-2xl border border-[#eff2f5] bg-white p-6 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-widest text-claret",
					children: "LedgerlinePress"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-xl text-ink",
					children: "Your dashboard"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto mt-4 h-2 w-full overflow-hidden rounded-full bg-[#eff2f5]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-full w-1/2 animate-pulse rounded-full bg-claret" })
				})
			]
		})
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl",
				children: "Sign in for your dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Each role has its own home."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: btnClass + " mt-6 inline-block bg-claret text-white",
				children: "Sign in"
			})
		]
	}) });
	const info = ROLE_HOME[role];
	const greetLine = personalGreeting(user?.displayName);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-widest text-claret",
				children: "Welcome back"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-2xl sm:text-3xl",
				children: greetLine
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Your dashboard"
			}),
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-red-700",
				children: err
			}) : null,
			info ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm text-mute",
				children: [
					info.label,
					": ",
					info.blurb
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 text-sm text-mute",
				children: [
					"Role “",
					role || "member",
					"” — pick a home below if redirect does not fire."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-3 text-left",
				children: Object.entries(ROLE_HOME).filter(([k], i, arr) => arr.findIndex(([k2]) => ROLE_HOME[k2].href === ROLE_HOME[k].href) === i).map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: v.href,
					className: "rounded-xl border border-line bg-card px-4 py-3 hover:border-claret",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold text-ink",
						children: v.label
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: v.blurb
					})]
				}, k))
			}),
			info ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: info.href,
				className: btnClass + " mt-6 inline-block bg-claret text-white",
				children: ["Go to ", info.label]
			}) : null,
			tried && !info ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/desk",
				className: btnClass + " mt-6 inline-block bg-claret text-white",
				children: "Open desk"
			}) : null
		]
	}) });
}
//#endregion
export { MyDashboardRedirect as component };

//# sourceMappingURL=my-dashboard-DC0dyTaE.js.map