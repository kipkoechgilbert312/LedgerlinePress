import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { _t as registerForEventFn, ut as getPublicEventFn } from "./api-functions-CBM3cqiq.js";
import { t as Route } from "./_slug-DWv5SntO.js";
import { n as SiteFrame } from "./site-frame-D0QoDXXK.js";
import { t as usePageHref } from "./use-page-href-B0Q-uCTy.js";
import { f as startPaidBookingFn } from "./eventshub-completion-function-DusOtHTz.js";
//#region src/routes/event/$slug.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EventDetailPage() {
	const shareUrl = encodeURIComponent(usePageHref(""));
	const { slug } = Route.useParams();
	const [event, setEvent] = (0, import_react.useState)(null);
	const [err, setErr] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		getPublicEventFn({ data: { slug } }).then((e) => {
			if (!e) setErr("Event not found or not published.");
			else setEvent(e);
		}).catch(() => setErr("Could not load event."));
	}, [slug]);
	if (err) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-red-700",
			children: err
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/events",
			className: "mt-4 inline-block text-indigo-700 underline",
			children: "Back to Events"
		})]
	}) });
	if (!event) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-mute",
		children: "Loading…"
	}) });
	const when = event.startsAt ? new Date(event.startsAt).toLocaleString(void 0, {
		dateStyle: "full",
		timeStyle: "short"
	}) : "";
	const price = event.isFree || !event.priceCents ? "Free" : `${event.currency || "KES"} ${(event.priceCents / 100).toLocaleString()}`;
	const shareText = encodeURIComponent(`${event.title} — ${when}`);
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "Event",
		name: event.title,
		startDate: event.startsAt,
		endDate: event.endsAt || void 0,
		eventAttendanceMode: event.isOnline ? "https://schema.org/OnlineEventAttendanceMode" : "https://schema.org/OfflineEventAttendanceMode",
		location: event.isOnline ? {
			"@type": "VirtualLocation",
			url: event.onlineUrl || void 0
		} : {
			"@type": "Place",
			name: event.locationName,
			address: event.locationAddress || event.city
		},
		image: event.coverImage || void 0,
		offers: {
			"@type": "Offer",
			price: event.isFree ? 0 : (event.priceCents || 0) / 100,
			priceCurrency: event.currency || "KES",
			availability: "https://schema.org/InStock"
		}
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
		type: "application/ld+json",
		dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLd) }
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "mx-auto max-w-3xl px-4 py-8 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/events",
				className: "text-sm font-semibold text-indigo-700 no-underline",
				children: "← Events"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm",
				children: [event.coverImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: event.coverImage,
					alt: "",
					className: "aspect-[16/9] w-full object-cover"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "aspect-[16/9] bg-gradient-to-br from-indigo-500 to-violet-700" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-3 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-orange-600",
							children: [
								event.category,
								event.isFeatured ? " · Featured" : "",
								event.isSponsored ? " · Sponsored" : ""
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-serif text-3xl font-semibold text-slate-900",
							children: event.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "When:" }),
								" ",
								when || "Date to be confirmed"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Where:" }),
								" ",
								event.isOnline ? "Online" : [
									event.locationName,
									event.city,
									event.locationAddress
								].filter(Boolean).join(" · ")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Admission:" }),
								" ",
								price
							]
						}),
						event.organizerName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-slate-600",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Organizer:" }),
								" ",
								event.organizerName
							]
						}) : null,
						event.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm leading-relaxed text-slate-700",
							children: event.description
						}) : null,
						Array.isArray(event.chiefGuests) && event.chiefGuests.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl border border-slate-100 bg-slate-50 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs font-semibold uppercase tracking-wide text-indigo-700",
								children: [
									"Chief guest",
									event.chiefGuests.length > 1 ? "s" : "",
									" · portraits"
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-3 flex flex-wrap gap-4",
								children: event.chiefGuests.map((g, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex max-w-[10rem] flex-col items-center text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "h-20 w-20 overflow-hidden rounded-full bg-slate-200 ring-2 ring-white shadow",
											children: g.photoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: g.photoUrl,
												alt: g.name,
												className: "h-full w-full object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex h-full items-center justify-center text-lg font-bold text-slate-500",
												children: (g.name || "?").slice(0, 1)
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-sm font-semibold text-slate-900",
											children: g.name
										}),
										g.title ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-[11px] text-slate-500",
											children: g.title
										}) : null
									]
								}, i))
							})]
						}) : null,
						Array.isArray(event.gallery) && event.gallery.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
							children: "Event photos"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3",
							children: event.gallery.map((u, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: u,
								alt: `Event photo ${i + 1}`,
								className: "aspect-[4/3] w-full rounded-xl object-cover",
								loading: "lazy"
							}, i))
						})] }) : null,
						event.body ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "prose prose-sm max-w-none whitespace-pre-wrap text-slate-700",
							children: event.body
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2 pt-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "w-full text-xs font-semibold uppercase tracking-wide text-slate-500",
									children: "Share this event"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white no-underline",
									href: `https://wa.me/?text=${shareText}%20${shareUrl}`,
									target: "_blank",
									rel: "noopener noreferrer",
									children: "WhatsApp"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 no-underline",
									href: `https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`,
									target: "_blank",
									rel: "noopener noreferrer",
									children: "X / Twitter"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									className: "rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 no-underline",
									href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`,
									target: "_blank",
									rel: "noopener noreferrer",
									children: "Facebook"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700",
									onClick: () => {
										const url = typeof window !== "undefined" ? window.location.href : "";
										navigator.clipboard?.writeText(url).then(() => setMsg("Link copied."));
									},
									children: "Copy link"
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-slate-900",
						children: "Register"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-mute",
						children: "Reserve your place. Paid checkout follows desk payment settings when required."
					}),
					msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-green-800",
						children: msg
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "mt-4 space-y-2",
						onSubmit: (e) => {
							e.preventDefault();
							if (event.isFree === false && Number(event.priceCents) > 0) {
								startPaidBookingFn({ data: {
									eventId: event.id,
									name,
									email,
									phone
								} }).then((r) => setMsg(r?.message || "Check your phone to confirm the payment.")).catch((ex) => setMsg(ex?.message || "Booking failed"));
								return;
							}
							registerForEventFn({ data: {
								eventId: event.id,
								name,
								email,
								phone
							} }).then((r) => setMsg(r?.message || "Registration received.")).catch((ex) => setMsg(ex?.message || "Registration failed"));
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " w-full",
								required: true,
								placeholder: "Full name",
								value: name,
								onChange: (e) => setName(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " w-full",
								required: true,
								type: "email",
								placeholder: "Email",
								value: email,
								onChange: (e) => setEmail(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " w-full",
								placeholder: event.isFree === false && Number(event.priceCents) > 0 ? "M-Pesa number, for example 0712 345 678" : "Phone (optional)",
								required: event.isFree === false && Number(event.priceCents) > 0,
								value: phone,
								onChange: (e) => setPhone(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: btnClass + " bg-indigo-700 text-white",
								children: event.registrationLabel || "Register"
							})
						]
					}),
					event.registrationUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: event.registrationUrl,
						className: "mt-3 inline-block text-sm text-indigo-700 underline",
						target: "_blank",
						rel: "noreferrer",
						children: "External registration link"
					}) : null
				]
			})
		]
	})] });
}
//#endregion
export { EventDetailPage as component };

//# sourceMappingURL=_slug-B3pi_QK7.js.map