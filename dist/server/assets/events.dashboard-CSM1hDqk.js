import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { i as serviceKeyFromAuthEmail, t as isServiceAuthEmail } from "./service-identity-DhQDKQJF.js";
import { n as uploadImageFn } from "./image-upload-kqrIb1nK.js";
import { at as adminListPendingEventsFn, bt as saveTicketTypesFn, ct as confirmOrganizerActivationFn, dt as listOrganizerLedgerFn, ft as listOrganizerTicketsFn, gt as organizerSaveEventFn, ht as myEventsHubFn, it as activationQueueFn, lt as getOrganizerProfileFn, ot as adminModerateEventFn, pt as listOrganizerWithdrawalsFn, st as checkInTicketFn, vt as requestEventWithdrawalFn, yt as saveOrganizerPayoutFn } from "./api-functions-CBM3cqiq.js";
import { u as refundEligibility } from "./eventshub-rules-BiQ_WOuW.js";
import { t as createLucideIcon } from "./createLucideIcon-CO_tZf8e.js";
import { n as CircleCheck, t as Eye } from "./eye-DTiEi4i9.js";
import { a as Megaphone, i as Menu, n as Users, o as LayoutDashboard, r as Settings, t as Wallet } from "./wallet-C0mQbP_z.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { t as DashboardSignOutButton } from "./gates-Be_vb3vI.js";
import { c as organizerRegistrationsFn, u as requestRefundFn } from "./eventshub-completion-function-DusOtHTz.js";
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Banknote = createLucideIcon("banknote", [
	["rect", {
		width: "20",
		height: "12",
		x: "2",
		y: "6",
		rx: "2",
		key: "9lu3g6"
	}],
	["circle", {
		cx: "12",
		cy: "12",
		r: "2",
		key: "1c9p78"
	}],
	["path", {
		d: "M6 12h.01M18 12h.01",
		key: "113zkx"
	}]
]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CalendarDays = createLucideIcon("calendar-days", [
	["path", {
		d: "M8 2v4",
		key: "1cmpym"
	}],
	["path", {
		d: "M16 2v4",
		key: "4m81vk"
	}],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "4",
		rx: "2",
		key: "1hopcy"
	}],
	["path", {
		d: "M3 10h18",
		key: "8toen8"
	}],
	["path", {
		d: "M8 14h.01",
		key: "6423bh"
	}],
	["path", {
		d: "M12 14h.01",
		key: "1etili"
	}],
	["path", {
		d: "M16 14h.01",
		key: "1gbofw"
	}],
	["path", {
		d: "M8 18h.01",
		key: "lrp35t"
	}],
	["path", {
		d: "M12 18h.01",
		key: "mhygvu"
	}],
	["path", {
		d: "M16 18h.01",
		key: "kzsmim"
	}]
]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChartColumn = createLucideIcon("chart-column", [
	["path", {
		d: "M3 3v16a2 2 0 0 0 2 2h16",
		key: "c24i48"
	}],
	["path", {
		d: "M18 17V9",
		key: "2bz60n"
	}],
	["path", {
		d: "M13 17V5",
		key: "1frdt8"
	}],
	["path", {
		d: "M8 17v-3",
		key: "17ska0"
	}]
]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronLeft = createLucideIcon("chevron-left", [["path", {
	d: "m15 18-6-6 6-6",
	key: "1wnfg3"
}]]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChevronRight = createLucideIcon("chevron-right", [["path", {
	d: "m9 18 6-6-6-6",
	key: "mthhwq"
}]]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CirclePlus = createLucideIcon("circle-plus", [
	["circle", {
		cx: "12",
		cy: "12",
		r: "10",
		key: "1mglay"
	}],
	["path", {
		d: "M8 12h8",
		key: "1wcyev"
	}],
	["path", {
		d: "M12 8v8",
		key: "napkw2"
	}]
]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Clock = createLucideIcon("clock", [["circle", {
	cx: "12",
	cy: "12",
	r: "10",
	key: "1mglay"
}], ["polyline", {
	points: "12 6 12 12 16 14",
	key: "68esgv"
}]]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var CreditCard = createLucideIcon("credit-card", [["rect", {
	width: "20",
	height: "14",
	x: "2",
	y: "5",
	rx: "2",
	key: "ynyp8z"
}], ["line", {
	x1: "2",
	x2: "22",
	y1: "10",
	y2: "10",
	key: "1b3vmo"
}]]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var DollarSign = createLucideIcon("dollar-sign", [["line", {
	x1: "12",
	x2: "12",
	y1: "2",
	y2: "22",
	key: "7eqyqh"
}], ["path", {
	d: "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6",
	key: "1b0p4s"
}]]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Plus = createLucideIcon("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Ticket = createLucideIcon("ticket", [
	["path", {
		d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z",
		key: "qn84l0"
	}],
	["path", {
		d: "M13 5v2",
		key: "dyzc3o"
	}],
	["path", {
		d: "M13 17v2",
		key: "1ont0d"
	}],
	["path", {
		d: "M13 11v2",
		key: "1wjjxi"
	}]
]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var TrendingUp = createLucideIcon("trending-up", [["polyline", {
	points: "22 7 13.5 15.5 8.5 10.5 2 17",
	key: "126l90"
}], ["polyline", {
	points: "16 7 22 7 22 13",
	key: "kwv8wd"
}]]);
/**
* @license lucide-react v0.510.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var X = createLucideIcon("x", [["path", {
	d: "M18 6 6 18",
	key: "1bl5f8"
}], ["path", {
	d: "m6 6 12 12",
	key: "d8bk6v"
}]]);
//#endregion
//#region src/components/organizer-bookings-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function OrganizerBookingsPanel({ startsAtById }) {
	const [rows, setRows] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const load = () => organizerRegistrationsFn().then((r) => setRows(Array.isArray(r) ? r : [])).catch((e) => setMsg(e?.message || "Could not load bookings."));
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const request = (id) => {
		const reason = window.prompt("Reason for the refund (optional)") ?? "";
		requestRefundFn({ data: {
			registrationId: id,
			by: "organiser",
			reason
		} }).then(() => {
			setMsg("Refund requested. EventsHub will review it.");
			load();
		}).catch((e) => setMsg(e?.message || "Refund could not be requested."));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-slate-200 bg-white p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold text-slate-900",
				children: "Bookings and refunds"
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "mt-2 text-sm text-indigo-800",
				children: msg
			}) : null,
			rows === null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-slate-500",
				children: "Loading…"
			}) : null,
			rows && !rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-slate-600",
				children: "No bookings yet."
			}) : null,
			rows && rows.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-2 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full text-left text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "text-slate-500",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "py-1",
								children: "Attendee"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Event" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Tickets" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Amount (cents)" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Status" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Refund" })
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: rows.map((r) => {
						const startsAt = startsAtById?.[String(r.event_id)] || "";
						const eligible = refundEligibility({
							registrationStatus: String(r.status),
							refundStatus: String(r.refund_status || ""),
							eventStartsAt: startsAt ? Date.parse(startsAt) : null,
							now: Date.now(),
							ticketStatuses: []
						}).ok;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-slate-100",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "py-1",
									children: [
										r.attendee_name,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: r.attendee_email
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.event_title }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.tickets }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.amount_cents }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.status }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: r.refund_status ? r.refund_status : eligible ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnClass + " text-xs",
									onClick: () => request(String(r.id)),
									children: "Request refund"
								}) : "—" })
							]
						}, r.id);
					}) })]
				})
			}) : null
		]
	});
}
//#endregion
//#region src/components/eventshub-ops.tsx
/** Door check-in for organisers, plus review queues that load only for admins. */
function EventsHubOps() {
	const [code, setCode] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	const [queue, setQueue] = (0, import_react.useState)(null);
	const fail = (e) => setMsg(e?.message || "Request failed");
	const load = async () => setQueue({
		events: await adminListPendingEventsFn(),
		organisers: await activationQueueFn({ data: {} })
	});
	(0, import_react.useEffect)(() => {
		load().catch(() => {});
	}, []);
	const act = (p) => void p.then(load).catch(fail);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2 border-t pt-4 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-semibold",
				children: "Check in a ticket"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: inputClass,
				"aria-label": "Ticket code",
				placeholder: "Ticket code",
				value: code,
				onChange: (e) => setCode(e.target.value)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				className: btnClass,
				onClick: () => void checkInTicketFn({ data: { code } }).then((r) => {
					setMsg(r.message);
					setCode("");
				}).catch(fail),
				children: "Check in"
			}),
			msg && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: msg
			}),
			queue?.organisers.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Activation reference ",
				o.activation_ref,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "underline",
					onClick: () => act(activationQueueFn({ data: { approve: o.user_id } })),
					children: "Activate after checking payment"
				})
			] }, o.user_id)),
			queue?.events.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Pending: ",
				e.title,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "underline",
					onClick: () => act(adminModerateEventFn({ data: {
						id: e.id,
						action: "approve"
					} })),
					children: "Approve"
				}),
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: "text-claret",
					onClick: () => act(adminModerateEventFn({ data: {
						id: e.id,
						action: "reject"
					} })),
					children: "Reject"
				})
			] }, e.id))
		]
	});
}
//#endregion
//#region src/components/image-source-input.tsx
/**
* Image picker with two clear choices: pick a file already on the device (gallery,
* files, downloads), or take a new photo with the camera. Choosing a file never opens
* the camera. The camera is only used when the organiser asks for it.
*/
function ImageSourceInput({ label, disabled, onFile, allowMultiple = false }) {
	const base = "inline-flex cursor-pointer items-center rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50";
	const off = disabled ? " pointer-events-none opacity-50" : "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: base + off,
			children: ["Choose image from device", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "file",
				accept: "image/*",
				multiple: allowMultiple,
				className: "sr-only",
				"aria-label": `${label}: choose image from device`,
				disabled,
				onChange: (e) => {
					const files = Array.from(e.target.files || []);
					e.target.value = "";
					if (files.length) onFile(files);
				}
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: base + off,
			children: ["Take a photo", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				type: "file",
				accept: "image/*",
				capture: "environment",
				className: "sr-only",
				"aria-label": `${label}: take a photo with the camera`,
				disabled,
				onChange: (e) => {
					const files = Array.from(e.target.files || []);
					e.target.value = "";
					if (files.length) onFile(files);
				}
			})]
		})]
	});
}
//#endregion
//#region src/components/eventhub-studio-shell.tsx
/**
* EventsHub Organizer Studio — premium sidebar shell.
* Matches the requested sections: Overview, My Events, Tickets,
* Bookings & Attendees, Revenue & Payouts, Promotion, Analytics, Settings.
*/
var NAV = [
	{
		id: "overview",
		label: "Overview",
		icon: LayoutDashboard,
		section: "Main"
	},
	{
		id: "listings",
		label: "My Events",
		icon: CalendarDays,
		section: "Events"
	},
	{
		id: "create",
		label: "Create Event",
		icon: CirclePlus,
		section: "Events"
	},
	{
		id: "tickets",
		label: "Ticket Management",
		icon: Ticket,
		section: "Events"
	},
	{
		id: "attendees",
		label: "Bookings & Attendees",
		icon: Users,
		section: "Events"
	},
	{
		id: "earnings",
		label: "Revenue & Payouts",
		icon: Wallet,
		section: "Finance"
	},
	{
		id: "payments",
		label: "Payment History",
		icon: CreditCard,
		section: "Finance"
	},
	{
		id: "withdrawals",
		label: "Withdrawals",
		icon: Banknote,
		section: "Finance"
	},
	{
		id: "promotions",
		label: "Promotion",
		icon: Megaphone,
		section: "Growth"
	},
	{
		id: "analytics",
		label: "Analytics",
		icon: ChartColumn,
		section: "Growth"
	},
	{
		id: "profile",
		label: "Organizer Profile",
		icon: Users,
		section: "Account"
	},
	{
		id: "payout",
		label: "Settings",
		icon: Settings,
		section: "Account"
	}
];
var SECTIONS = [
	"Main",
	"Events",
	"Finance",
	"Growth",
	"Account"
];
function EventHubStudioShell({ active, onTab, children, welcomeName, activationBanner }) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const NavList = ({ mobile = false }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "flex-1 space-y-5 overflow-y-auto px-3 py-4",
		children: SECTIONS.map((section) => {
			const items = NAV.filter((n) => n.section === section);
			if (!items.length) return null;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [(!collapsed || mobile) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.12em] text-slate-500",
				children: section
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-0.5",
				children: items.map((item) => {
					const Icon = item.icon;
					const isActive = active === item.id;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						title: item.label,
						onClick: () => {
							onTab(item.id);
							setMobileOpen(false);
						},
						className: "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-medium transition-all " + (isActive ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/25" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-[18px] w-[18px] shrink-0 " + (isActive ? "text-white" : "text-slate-400 group-hover:text-indigo-600") }), (!collapsed || mobile) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "truncate",
							children: item.label
						})]
					}, item.id);
				})
			})] }, section);
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex min-h-screen bg-[#f4f6f9] text-slate-900",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-slate-200/80 bg-white transition-all duration-200 md:flex " + (collapsed ? "w-[72px]" : "w-[260px]"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3 border-b border-slate-100 px-4 py-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white shadow-lg shadow-indigo-500/30",
							children: "E"
						}), !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-bold tracking-tight text-slate-900",
								children: "EventsHub"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-[11px] text-slate-400",
								children: "Organizer Studio"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavList, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 border-t border-slate-100 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-red-600" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "flex w-full items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-medium text-slate-400 transition hover:text-slate-600",
							onClick: () => setCollapsed((c) => !c),
							children: [collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-3.5 w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-3.5 w-3.5" }), !collapsed && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Collapse" })]
						})]
					})
				]
			}),
			mobileOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden",
				"aria-label": "Close menu",
				onClick: () => setMobileOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "fixed bottom-0 left-0 top-0 z-50 flex w-[280px] flex-col bg-white shadow-2xl transition-transform duration-200 md:hidden " + (mobileOpen ? "translate-x-0" : "-translate-x-full"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between border-b border-slate-100 px-4 py-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-sm font-bold text-white",
								children: "E"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold text-slate-900",
								children: "EventsHub"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: "Organizer Studio"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-lg p-1.5 text-slate-400 hover:bg-slate-100",
							onClick: () => setMobileOpen(false),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavList, { mobile: true }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "border-t border-slate-100 p-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-w-0 flex-1 flex-col overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
						className: "sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 md:hidden",
								onClick: () => setMobileOpen(true),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] font-medium uppercase tracking-wider text-slate-400",
								children: ["EventsHub / ", NAV.find((n) => n.id === active)?.label || "Dashboard"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "text-lg font-bold tracking-tight text-slate-900",
								children: welcomeName || "Organizer"
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "hidden rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 sm:inline-flex" })
						})]
					}),
					activationBanner,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1.5 overflow-x-auto border-b border-slate-100 bg-white px-3 py-2 md:hidden",
						children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onTab(item.id),
							className: "shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-semibold transition " + (active === item.id ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"),
							children: item.label
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
						className: "flex-1 overflow-y-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8",
							children
						})
					})
				]
			})
		]
	});
}
//#endregion
//#region src/routes/events.dashboard.tsx?tsr-split=component
/**
* EventsHub organizer studio — activation, events, tickets, earnings, withdrawals.
*/
function kes(cents, currency = "KES") {
	return `${currency} ${(Number(cents) / 100).toLocaleString(void 0, { maximumFractionDigits: 0 })}`;
}
function Page() {
	const { user, isPending } = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		try {
			sessionStorage.removeItem("ll-events-redirecting");
		} catch {}
	}, []);
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [data, setData] = (0, import_react.useState)(null);
	const [profile, setProfile] = (0, import_react.useState)(null);
	const [tickets, setTickets] = (0, import_react.useState)([]);
	const [ledger, setLedger] = (0, import_react.useState)([]);
	const [withdrawals, setWithdrawals] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [err, setErr] = (0, import_react.useState)("");
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const [serverSession, setServerSession] = (0, import_react.useState)(null);
	const viewerReady = !!user || serverSession === true;
	const [ticketDraft, setTicketDraft] = (0, import_react.useState)([
		{
			name: "Early Bird",
			priceCents: 5e4,
			capacity: 100
		},
		{
			name: "Regular",
			priceCents: 1e5,
			capacity: 200
		},
		{
			name: "VIP",
			priceCents: 3e5,
			capacity: 50
		}
	]);
	const [ticketEventId, setTicketEventId] = (0, import_react.useState)("");
	const [wdAmount, setWdAmount] = (0, import_react.useState)("");
	const [form, setForm] = (0, import_react.useState)({
		title: "",
		description: "",
		category: "Community",
		city: "",
		locationName: "",
		locationAddress: "",
		startsAt: "",
		endsAt: "",
		coverImage: "",
		gallery: [],
		chiefGuests: [],
		isOnline: false,
		isFree: true,
		priceCents: 0,
		organizerName: "",
		organizerContact: "",
		payoutMpesa: "",
		payoutBank: ""
	});
	const [payoutForm, setPayoutForm] = (0, import_react.useState)({
		displayName: "",
		phone: "",
		payoutMpesa: "",
		payoutBankName: "",
		payoutBankAccount: "",
		payoutBankBranch: ""
	});
	const [activationRef, setActivationRef] = (0, import_react.useState)("");
	async function refresh() {
		try {
			const [stats, prof] = await Promise.all([myEventsHubFn(), getOrganizerProfileFn().catch(() => null)]);
			setServerSession(true);
			setData(stats);
			setProfile(prof);
			if (prof) setPayoutForm((f) => ({
				...f,
				displayName: prof.displayName || f.displayName,
				phone: prof.phone || f.phone,
				payoutMpesa: prof.payoutMpesa || f.payoutMpesa,
				payoutBankName: prof.payoutBankName || f.payoutBankName,
				payoutBankAccount: prof.payoutBankAccount || f.payoutBankAccount,
				payoutBankBranch: prof.payoutBankBranch || f.payoutBankBranch
			}));
		} catch (e) {
			const m = String(e?.message || "");
			if (/sign in|not signed|unauthori[sz]ed/i.test(m)) setServerSession(false);
			setErr(m || "Could not load studio");
		}
	}
	(0, import_react.useEffect)(() => {
		refresh();
	}, [user?.id]);
	(0, import_react.useEffect)(() => {
		if (!viewerReady) return;
		if (tab === "overview" || tab === "attendees" || tab === "tickets") listOrganizerTicketsFn().then((r) => setTickets(Array.isArray(r) ? r : [])).catch(() => setTickets([]));
		if (tab === "overview" || tab === "earnings" || tab === "payments") listOrganizerLedgerFn().then((r) => setLedger(Array.isArray(r) ? r : [])).catch(() => setLedger([]));
		if (tab === "withdrawals") listOrganizerWithdrawalsFn().then((r) => setWithdrawals(Array.isArray(r) ? r : [])).catch(() => setWithdrawals([]));
	}, [
		tab,
		user,
		serverSession
	]);
	async function onPickImage(file, target) {
		setUploading(true);
		setErr("");
		try {
			const buf = await file.arrayBuffer();
			const bytes = new Uint8Array(buf);
			let binary = "";
			for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
			const b64 = btoa(binary);
			const res = await uploadImageFn({ data: {
				contentType: file.type || "image/jpeg",
				fileName: file.name || "event.jpg",
				base64Data: b64
			} });
			const url = res?.url || res?.publicUrl || res?.path || "";
			if (!url) throw new Error("Upload did not return a URL.");
			if (target === "cover") setForm((f) => ({
				...f,
				coverImage: url
			}));
			else if (target === "gallery") setForm((f) => ({
				...f,
				gallery: [...f.gallery, url].slice(0, 8)
			}));
			else if (typeof target === "number") setForm((f) => {
				const next = [...f.chiefGuests];
				if (next[target]) next[target] = {
					...next[target],
					photoUrl: url
				};
				return {
					...f,
					chiefGuests: next
				};
			});
			setMsg("Photo uploaded.");
		} catch (e) {
			setErr(e?.message || "Upload failed");
		} finally {
			setUploading(false);
		}
	}
	if (isPending || !viewerReady && serverSession !== false) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-[#f4f6f9] text-sm text-slate-500",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Checking your EventsHub session…" }), err ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-red-600",
				children: err
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-2 rounded-lg border px-3 py-1 text-xs font-semibold text-slate-700",
				onClick: () => {
					setErr("");
					refresh();
				},
				children: "Try again"
			})] }) : null]
		})
	});
	if (!viewerReady) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen flex-col items-center justify-center gap-4 bg-[#f4f6f9] px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white",
					children: "E"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-bold text-slate-900",
					children: "EventsHub Organizer Studio"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-slate-500",
					children: "Sign in with your organizer account to manage events, tickets and payouts."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/login/events",
						className: "inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 hover:bg-indigo-700",
						children: "Organizer login"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/register/events",
						className: "inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50",
						children: "Create organizer account"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-[11px] text-slate-400",
					children: "Separate from author, reader and staff logins."
				})
			]
		})
	});
	const events = data?.events || [];
	const currency = profile?.currency || "KES";
	const needActivation = Boolean(profile?.activationRequired);
	async function save(submitForReview) {
		setMsg("");
		setErr("");
		try {
			if (needActivation && submitForReview) throw new Error("Activate your account first — fee is shown on the dashboard.");
			const res = await organizerSaveEventFn({ data: {
				title: form.title,
				description: form.description,
				body: form.body || "",
				category: form.category,
				city: form.city,
				locationName: form.locationName,
				locationAddress: form.locationAddress,
				startsAt: form.startsAt,
				endsAt: form.endsAt,
				coverImage: form.coverImage,
				isOnline: form.isOnline,
				isFree: form.isFree,
				priceCents: form.isFree ? 0 : Number(form.priceCents) || 0,
				organizerName: form.organizerName,
				organizerContact: form.organizerContact,
				chiefGuests: form.chiefGuests.filter((g) => g.name.trim()),
				gallery: form.gallery,
				submitForReview
			} });
			if (!form.isFree && res.id) await saveTicketTypesFn({ data: {
				eventId: res.id,
				types: ticketDraft.map((t) => ({
					name: t.name,
					priceCents: t.priceCents,
					capacity: t.capacity
				}))
			} }).catch(() => null);
			setMsg(submitForReview ? `Submitted for review (${res.status}).` : `Saved as ${res.status}.`);
			setTicketEventId(res.id);
			await refresh();
			setTab("listings");
		} catch (e) {
			setErr(e?.message || "Save failed");
		}
	}
	const authEmail = String(user?.primaryEmail || user?.email || "");
	if (user && authEmail && isServiceAuthEmail(authEmail)) {
		const key = serviceKeyFromAuthEmail(authEmail);
		if (key && key !== "events") console.info("[events.dashboard] service path differs; continuing with session");
	}
	const activationBanner = needActivation ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "border-b border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Account activation required." }),
			" Fee:",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: kes(profile?.activationFeeCents, currency) }),
			" (set by admin — visible only in this dashboard). Pay via desk-configured methods, then enter your payment reference below and confirm.",
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-2 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: inputClass + " max-w-xs",
					placeholder: "M-Pesa / bank reference",
					value: activationRef,
					onChange: (e) => setActivationRef(e.target.value)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass + " bg-amber-700 text-white",
					onClick: () => void confirmOrganizerActivationFn({ data: { ref: activationRef || `ref-${Date.now()}` } }).then(() => {
						setMsg("Payment reference sent. An admin will verify it and activate your account.");
						return refresh();
					}).catch((e) => setErr(e?.message || "Activation failed")),
					children: "Confirm activation payment"
				})]
			})
		]
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EventHubStudioShell, {
		active: tab,
		onTab: setTab,
		welcomeName: user?.displayName || user?.primaryEmail || user?.name || user?.email || "Organizer",
		activationBanner,
		children: [
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-green-800",
				children: msg
			}) : null,
			err ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-sm text-red-700",
				children: err
			}) : null,
			tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-bold tracking-tight text-slate-900",
							children: "Overview"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-0.5 text-sm text-slate-500",
							children: "Track events, ticket sales, revenue and upcoming activity"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700",
							onClick: () => setTab("create"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), "Create event"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-4 lg:grid-cols-4",
						children: [
							{
								label: "Total events",
								value: data?.total ?? 0,
								icon: CalendarDays,
								color: "bg-violet-50 text-violet-600"
							},
							{
								label: "Tickets sold",
								value: data?.registrations ?? tickets.length ?? 0,
								icon: Ticket,
								color: "bg-sky-50 text-sky-600"
							},
							{
								label: "Gross revenue",
								value: profile ? kes(profile?.lifetimeGrossCents, currency) : "—",
								icon: DollarSign,
								color: "bg-emerald-50 text-emerald-600"
							},
							{
								label: "Available balance",
								value: profile ? kes(profile?.balanceCents, currency) : "—",
								icon: TrendingUp,
								color: "bg-indigo-50 text-indigo-600"
							}
						].map((c) => {
							const Icon = c.icon;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-sm transition hover:shadow-md",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-start justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-[11px] font-semibold uppercase tracking-wider text-slate-400",
										children: c.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-2xl font-bold tracking-tight text-slate-900",
										children: c.value
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "flex h-10 w-10 items-center justify-center rounded-xl " + c.color,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-5 w-5" })
									})]
								})
							}, c.label);
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 lg:grid-cols-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-slate-100 bg-white p-5 shadow-sm lg:col-span-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-4 flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-semibold text-slate-900",
										children: "Ticket sales"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-slate-400",
										children: "Recent ledger volume"
									})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-xs font-semibold text-indigo-600 hover:underline",
										onClick: () => setTab("analytics"),
										children: "Full analytics →"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-44 items-end gap-2",
									children: (ledger.length ? ledger.slice(0, 12).map((row) => Math.max(8, Math.min(100, (row.gross_cents || 0) / 5e3))) : [
										28,
										52,
										38,
										70,
										48,
										82,
										55,
										42,
										65,
										35,
										50,
										40
									]).map((h, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "group relative flex-1 rounded-t-lg bg-gradient-to-t from-indigo-600 to-indigo-400 transition hover:from-indigo-700 hover:to-indigo-500",
										style: { height: h + "%" },
										title: "Sales",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "absolute -top-6 left-1/2 hidden -translate-x-1/2 rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-white group-hover:block",
											children: [h, "%"]
										})
									}, i))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-xs text-slate-400",
									children: "Bars reflect recent ticket sales volume. Empty state shows a neutral demo pattern."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-slate-100 bg-white p-5 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold text-slate-900",
								children: "Event pipeline"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-4 space-y-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-2 text-emerald-800",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "h-4 w-4" }), " Published"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-emerald-900",
											children: data?.published ?? 0
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between rounded-xl bg-amber-50 px-3 py-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-2 text-amber-800",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "h-4 w-4" }), " Pending"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
											className: "text-amber-900",
											children: data?.pending ?? 0
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-2 text-slate-600",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }), " Drafts"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: data?.drafts ?? 0 })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between px-3 pt-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-slate-500",
											children: "Platform fee"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", { children: [profile?.settings?.commissionPct ?? 10, "%"] })]
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-100 bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "mb-3 font-semibold text-slate-900",
							children: "Recent activity"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "overflow-x-auto",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
								className: "min-w-full text-left text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
									className: "text-xs uppercase text-slate-400",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "pb-2 pr-3",
											children: "Type"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "pb-2 pr-3",
											children: "Gross"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "pb-2 pr-3",
											children: "Net"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
											className: "pb-2",
											children: "Ref"
										})
									] })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [ledger.slice(0, 6).map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "border-t border-slate-50",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-3",
											children: row.kind
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-3",
											children: kes(row.gross_cents, currency)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 pr-3",
											children: kes(row.net_cents, currency)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "py-2 font-mono text-xs text-slate-400",
											children: (row.provider_ref || row.id || "").slice(0, 12)
										})
									]
								}, row.id)), !ledger.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 4,
									className: "py-6 text-slate-400",
									children: "No sales yet — published events and ticket purchases will appear here."
								}) }) : null] })]
							})
						})]
					}),
					needActivation ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm",
						children: [
							"Activation fee (admin-set): ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: kes(profile?.activationFeeCents, currency) }),
							". Draft freely; submit for approval after activation."
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-emerald-700",
						children: "Account active — you can submit events for approval."
					})
				]
			}) : null,
			tab === "listings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-2xl font-bold tracking-tight text-slate-900",
							children: "My Events"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-slate-500",
							children: "Create, edit, publish and manage all your events"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700",
							onClick: () => setTab("create"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), "New event"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
						children: events.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "group overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative h-36 w-full overflow-hidden bg-slate-100",
								children: [e.coverImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: e.coverImage,
									alt: "",
									className: "h-full w-full object-cover transition group-hover:scale-105"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex h-full items-center justify-center text-slate-300",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-12 w-12" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "absolute left-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white " + (e.status === "published" ? "bg-emerald-500" : e.status === "pending" ? "bg-amber-500" : "bg-slate-500"),
									children: e.status || "draft"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "line-clamp-1 font-semibold text-slate-900",
										children: e.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-xs text-slate-500",
										children: [
											e.startsAt?.slice?.(0, 16) || "Date TBD",
											" · ",
											e.isFree ? "Free" : "Paid",
											" · ",
											e.registrationCount || 0,
											" reg."
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 flex flex-wrap gap-2",
										children: [
											e.status === "published" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
												to: "/event/$slug",
												params: { slug: e.slug },
												className: "rounded-lg bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-100",
												children: "Public page"
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100",
												onClick: () => {
													setTicketEventId(e.id);
													setTab("tickets");
												},
												children: "Manage tickets"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: "rounded-lg bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-100",
												onClick: () => setTab("attendees"),
												children: "Attendees"
											})
										]
									})
								]
							})]
						}, e.id))
					}),
					!events.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-dashed border-slate-200 bg-white py-16 text-center",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "mx-auto h-10 w-10 text-slate-300" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm font-medium text-slate-600",
								children: "No events yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-xs text-slate-400",
								children: "Create your first event to start selling tickets"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white",
								onClick: () => setTab("create"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Create event"]
							})
						]
					}) : null
				]
			}) : null,
			tab === "create" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 rounded-2xl border border-indigo-100 bg-white p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: "Create event"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Title",
						value: form.title,
						onChange: (e) => setForm({
							...form,
							title: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 3,
						placeholder: "Short description (shown on cards)",
						value: form.description,
						onChange: (e) => setForm({
							...form,
							description: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 5,
						placeholder: "Full event details — what happens, who should attend, schedule notes",
						value: form.body || "",
						onChange: (e) => setForm({
							...form,
							body: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-slate-600",
						children: "Where is this event?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Category",
								value: form.category,
								onChange: (e) => setForm({
									...form,
									category: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Town / city",
								value: form.city,
								onChange: (e) => setForm({
									...form,
									city: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Venue name (e.g. KICC, Sarit Centre)",
								value: form.locationName,
								onChange: (e) => setForm({
									...form,
									locationName: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Street address / directions",
								value: form.locationAddress || "",
								onChange: (e) => setForm({
									...form,
									locationAddress: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "datetime-local",
								value: form.startsAt,
								onChange: (e) => setForm({
									...form,
									startsAt: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "datetime-local",
								value: form.endsAt,
								onChange: (e) => setForm({
									...form,
									endsAt: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Organizer name",
								value: form.organizerName,
								onChange: (e) => setForm({
									...form,
									organizerName: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Contact",
								value: form.organizerContact,
								onChange: (e) => setForm({
									...form,
									organizerContact: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Event M-Pesa (paid events)",
								value: form.payoutMpesa,
								onChange: (e) => setForm({
									...form,
									payoutMpesa: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Bank details (paid events)",
								value: form.payoutBank,
								onChange: (e) => setForm({
									...form,
									payoutBank: e.target.value
								})
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-3 rounded-xl border border-dashed border-indigo-200 bg-white p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-slate-800",
								children: "1. Event images"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-mute",
								children: "Poster and photos of the venue, stage, or activity — not guest portraits."
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-slate-600",
									children: "Main poster / cover"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageSourceInput, {
										label: "Main poster",
										disabled: uploading,
										onFile: (files) => void onPickImage(files[0], "cover")
									})
								}),
								form.coverImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: form.coverImage,
									alt: "Event poster",
									className: "mt-2 h-28 rounded-lg object-cover"
								}) : null
							] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[11px] font-semibold text-slate-600",
									children: "More event photos (gallery)"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-1",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageSourceInput, {
										label: "Gallery photo",
										disabled: uploading,
										allowMultiple: true,
										onFile: (files) => {
											(async () => {
												for (const f of files.slice(0, 8)) await onPickImage(f, "gallery");
											})();
										}
									})
								}),
								form.gallery.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-2 flex flex-wrap gap-2",
									children: form.gallery.map((u) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: u,
										alt: "Event",
										className: "h-16 w-16 rounded object-cover"
									}, u))
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-[11px] text-mute",
									children: "Optional images of the venue or event setup."
								})
							] }),
							uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: "Uploading…"
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-xl border border-indigo-100 bg-slate-50 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-semibold text-slate-700",
									children: "2. Chief guest portraits"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "text-xs font-semibold text-indigo-700 underline",
									onClick: () => setForm((f) => ({
										...f,
										chiefGuests: [...f.chiefGuests, {
											name: "",
											title: "",
											photoUrl: ""
										}].slice(0, 12)
									})),
									children: "+ Add guest"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-mute",
								children: "Guest name and portrait only. Use section 1 above for event/venue photos — not the same as guest portraits."
							}),
							form.chiefGuests.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start gap-2 rounded-lg border border-white bg-white p-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "h-16 w-16 shrink-0 overflow-hidden rounded-full bg-slate-100",
										children: g.photoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: g.photoUrl,
											alt: "",
											className: "h-full w-full object-cover"
										}) : null
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-[12rem] flex-1 space-y-1",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass + " w-full",
												placeholder: "Guest full name",
												value: g.name,
												onChange: (e) => {
													const next = [...form.chiefGuests];
													next[i] = {
														...next[i],
														name: e.target.value
													};
													setForm({
														...form,
														chiefGuests: next
													});
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass + " w-full",
												placeholder: "Title / role (optional)",
												value: g.title,
												onChange: (e) => {
													const next = [...form.chiefGuests];
													next[i] = {
														...next[i],
														title: e.target.value
													};
													setForm({
														...form,
														chiefGuests: next
													});
												}
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageSourceInput, {
												label: "Guest photo",
												disabled: uploading,
												onFile: (files) => void onPickImage(files[0], i)
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-xs text-red-600 underline",
										onClick: () => setForm((f) => ({
											...f,
											chiefGuests: f.chiefGuests.filter((_, j) => j !== i)
										})),
										children: "Remove"
									})
								]
							}, i)),
							!form.chiefGuests.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute",
								children: "No chief guests added yet."
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: form.isOnline,
							onChange: (e) => setForm({
								...form,
								isOnline: e.target.checked
							})
						}), " Online event"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: form.isFree,
							onChange: (e) => setForm({
								...form,
								isFree: e.target.checked
							})
						}), " Free event (no ticket payment)"]
					}),
					!form.isFree ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-xl bg-slate-50 p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold",
								children: "Ticket types (KES cents: 50000 = KES 500)"
							}),
							ticketDraft.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-3 gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										value: t.name,
										onChange: (e) => {
											const next = [...ticketDraft];
											next[i] = {
												...next[i],
												name: e.target.value
											};
											setTicketDraft(next);
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										type: "number",
										value: t.priceCents,
										onChange: (e) => {
											const next = [...ticketDraft];
											next[i] = {
												...next[i],
												priceCents: Number(e.target.value)
											};
											setTicketDraft(next);
										}
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										type: "number",
										value: t.capacity,
										onChange: (e) => {
											const next = [...ticketDraft];
											next[i] = {
												...next[i],
												capacity: Number(e.target.value)
											};
											setTicketDraft(next);
										}
									})
								]
							}, i)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-mute",
								children: "After attendees pay (M-Pesa STK / bank as configured), a unique ticket code is issued and sent to their email or phone when delivery is configured."
							})
						]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass,
							onClick: () => void save(false),
							children: "Save draft"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " bg-indigo-700 text-white",
							disabled: needActivation,
							onClick: () => void save(true),
							children: "Submit for approval"
						})]
					}),
					needActivation ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-amber-800",
						children: "Activate your account to submit events for approval."
					}) : null
				]
			}) : null,
			tab === "tickets" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "Select an event from My Events → Tickets, or paste event id."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Event ID",
						value: ticketEventId,
						onChange: (e) => setTicketEventId(e.target.value)
					}),
					ticketDraft.map((t, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-3 gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								value: t.name,
								onChange: (e) => {
									const next = [...ticketDraft];
									next[i] = {
										...next[i],
										name: e.target.value
									};
									setTicketDraft(next);
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "number",
								value: t.priceCents,
								onChange: (e) => {
									const next = [...ticketDraft];
									next[i] = {
										...next[i],
										priceCents: Number(e.target.value)
									};
									setTicketDraft(next);
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								type: "number",
								value: t.capacity,
								onChange: (e) => {
									const next = [...ticketDraft];
									next[i] = {
										...next[i],
										capacity: Number(e.target.value)
									};
									setTicketDraft(next);
								}
							})
						]
					}, i)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " bg-indigo-700 text-white",
						disabled: !ticketEventId,
						onClick: () => void saveTicketTypesFn({ data: {
							eventId: ticketEventId,
							types: ticketDraft.map((t) => ({
								name: t.name,
								priceCents: t.priceCents,
								capacity: t.capacity
							}))
						} }).then(() => setMsg("Ticket types saved.")).catch((e) => setErr(e?.message || "Failed")),
						children: "Save ticket types"
					})
				]
			}) : null,
			tab === "attendees" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrganizerBookingsPanel, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-2xl border border-indigo-100 bg-white",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "min-w-full text-left text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-slate-50 text-xs uppercase text-mute",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2",
								children: "Code"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2",
								children: "Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2",
								children: "Event"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2",
								children: "Amount"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", { children: [tickets.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-line",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2 font-mono text-xs",
								children: t.code
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-2",
								children: [t.attendee_name, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "text-[11px] text-mute",
									children: t.attendee_email
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: t.event_title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: kes(t.amount_cents, currency)
							})
						]
					}, t.id)), !tickets.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
						colSpan: 4,
						className: "px-3 py-6 text-mute",
						children: "No tickets issued yet."
					}) }) : null] })]
				})
			})] }) : null,
			tab === "payments" || tab === "earnings" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border bg-white p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] uppercase text-mute",
								children: "Available"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xl font-bold",
								children: profile ? kes(profile?.balanceCents, currency) : "—"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border bg-white p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] uppercase text-mute",
								children: "Pending"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xl font-bold",
								children: profile ? kes(profile.pendingCents, currency) : "—"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border bg-white p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] uppercase text-mute",
								children: "Commission rate"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xl font-bold",
								children: [profile?.settings?.commissionPct ?? 10, "%"]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "divide-y rounded-2xl border bg-white",
					children: [ledger.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex justify-between px-3 py-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							row.kind,
							" · ",
							row.provider_ref || row.id.slice(0, 8)
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
							"gross ",
							kes(row.gross_cents, currency),
							" · net ",
							kes(row.net_cents, currency)
						] })]
					}, row.id)), !ledger.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "px-3 py-6 text-mute",
						children: "No ledger entries yet."
					}) : null]
				})]
			}) : null,
			tab === "withdrawals" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: [
							"Available: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: profile ? kes(profile?.balanceCents, currency) : "—" }),
							profile?.settings ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · Min ", kes(profile.settings.minWithdrawalCents, currency)] }) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							type: "number",
							placeholder: "Amount in cents",
							value: wdAmount,
							onChange: (e) => setWdAmount(e.target.value)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " bg-indigo-700 text-white",
							onClick: () => void requestEventWithdrawalFn({ data: {
								amountCents: Number(wdAmount),
								method: "mpesa"
							} }).then(() => {
								setMsg("Withdrawal requested.");
								setWdAmount("");
								return refresh();
							}).catch((e) => setErr(e?.message || "Failed")),
							children: "Request M-Pesa withdrawal"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "divide-y rounded-2xl border bg-white",
						children: [withdrawals.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "px-3 py-2 text-sm",
							children: [
								kes(w.amount_cents, currency),
								" · ",
								w.status,
								" · ",
								w.destination
							]
						}, w.id)), !withdrawals.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "px-3 py-6 text-mute",
							children: "No withdrawals yet."
						}) : null]
					})
				]
			}) : null,
			tab === "promotions" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-2xl border bg-white p-5 text-sm text-mute",
				children: "Featured and sponsored placements are priced by administrators. Purchase options appear here when desk packages are enabled."
			}) : null,
			tab === "analytics" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border bg-white p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase text-mute",
							children: "Events"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: data?.total ?? 0
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border bg-white p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase text-mute",
							children: "Registrations"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: data?.registrations ?? 0
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border bg-white p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] uppercase text-mute",
							children: "Tickets"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: tickets.length
						})]
					})
				]
			}) : null,
			tab === "profile" || tab === "payout" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 rounded-2xl border bg-white p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold",
						children: tab === "payout" ? "Payment settings" : "Organizer profile"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Display name",
						value: payoutForm.displayName,
						onChange: (e) => setPayoutForm({
							...payoutForm,
							displayName: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Phone",
						value: payoutForm.phone,
						onChange: (e) => setPayoutForm({
							...payoutForm,
							phone: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "M-Pesa payout number",
						value: payoutForm.payoutMpesa,
						onChange: (e) => setPayoutForm({
							...payoutForm,
							payoutMpesa: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Bank name",
						value: payoutForm.payoutBankName,
						onChange: (e) => setPayoutForm({
							...payoutForm,
							payoutBankName: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Bank account",
						value: payoutForm.payoutBankAccount,
						onChange: (e) => setPayoutForm({
							...payoutForm,
							payoutBankAccount: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Branch",
						value: payoutForm.payoutBankBranch,
						onChange: (e) => setPayoutForm({
							...payoutForm,
							payoutBankBranch: e.target.value
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " bg-indigo-700 text-white",
						onClick: () => void saveOrganizerPayoutFn({ data: payoutForm }).then(() => {
							setMsg("Saved.");
							return refresh();
						}).catch((e) => setErr(e?.message || "Failed")),
						children: "Save"
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventsHubOps, {})
		]
	});
}
//#endregion
export { Page as component };

//# sourceMappingURL=events.dashboard-CSM1hDqk.js.map