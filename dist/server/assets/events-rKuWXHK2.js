import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { n as Outlet } from "./Match-CmTGu79Z.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { n as useChildMatches } from "./Matches-DgV7aSib.js";
import { o as inputClass } from "./ui-DouVoCoB.js";
import { p as listPublicEventsFn } from "./eventshub-function-BBKQIYZm.js";
import { t as Route } from "./events-BLnkuCPN.js";
import { n as SiteFrame } from "./site-frame-p84fnHUG.js";
import { t as PageAd } from "./page-ad-CHOT1_YA.js";
import { n as T, o as useCopy } from "./site-copy-7mKRmp0Z.js";
import { n as STYLES } from "./job-showcase-DnpLRhRd.js";
//#region src/components/event-showcase.tsx
var import_jsx_runtime = require_jsx_runtime();
var EXTRA = {
	poster: [
		"grid grid-cols-2 gap-3 sm:grid-cols-4",
		"overflow-hidden rounded-2xl bg-slate-900 pb-3 text-white [&_span]:px-3",
		""
	],
	spotlight: [
		"grid gap-4",
		"overflow-hidden rounded-3xl bg-white pb-4 shadow-2xl [&_span]:px-4",
		""
	],
	flyer: [
		"flex gap-4 overflow-x-auto pb-4",
		"w-56 shrink-0 -rotate-1 overflow-hidden rounded-xl border-4 border-white bg-amber-100 pb-3 shadow-xl even:rotate-1 [&_span]:px-3",
		""
	],
	film: [
		"flex gap-1 overflow-x-auto rounded-2xl bg-black p-2",
		"w-44 shrink-0 overflow-hidden bg-slate-800 pb-2 text-white [&_span]:px-2",
		""
	]
};
var ALL = {
	...STYLES,
	...EXTRA
};
function matches(e, rule) {
	const t = Date.parse(e.startsAt || "");
	const days = (t - Date.now()) / 864e5;
	const d = new Date(t);
	const paid = !e.isFree && e.priceCents > 0;
	if (rule === "today") return d.toDateString() === (/* @__PURE__ */ new Date()).toDateString();
	if (rule === "week") return days >= 0 && days <= 7;
	if (rule === "month") return days >= 0 && days <= 31;
	if (rule === "soon") return days >= 0;
	if (rule === "popular") return (e.registrationCount || 0) > 0;
	if (rule === "featured") return !!e.isFeatured;
	if (rule === "sponsored") return !!e.isSponsored;
	if (rule === "free") return !paid;
	if (rule === "paid") return paid;
	if (rule === "cheap") return paid && e.priceCents <= 1e5;
	if (rule === "premium") return e.priceCents > 1e5;
	if (rule === "online") return !!e.isOnline;
	if (rule === "inperson") return !e.isOnline;
	if (rule === "weekend") return days >= 0 && days <= 7 && [0, 6].includes(d.getDay());
	if (rule === "evening") return d.getHours() >= 17;
	return String(e.category || "").toLowerCase().includes(rule.toLowerCase());
}
/** Admin-managed event sections; a section appears only when it has events. */
function EventShowcase({ events }) {
	const copy = useCopy();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: copy.events_sections.split("\n").map((line, n) => {
		const [title, rule, kind = "cards"] = line.split(";").map((x) => x.trim());
		if (!title || !rule) return null;
		const found = events.filter((e) => matches(e, rule)).sort((a, b) => rule === "popular" ? (b.registrationCount || 0) - (a.registrationCount || 0) : Date.parse(a.startsAt || "") - Date.parse(b.startsAt || "")).slice(0, 6);
		if (!found.length) return null;
		const [list, item, first] = ALL[kind] || ALL.cards;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mb-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 text-2xl font-bold",
				children: title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: list,
				children: found.map((e, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: item + (i === 0 ? " " + first : ""),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/event/$slug",
						params: { slug: e.slug },
						className: "block no-underline",
						children: [
							kind in EXTRA && e.coverImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: e.coverImage,
								alt: "",
								loading: "lazy",
								className: "mb-2 aspect-[4/3] w-full object-cover"
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block font-bold",
								children: e.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "block text-sm opacity-75",
								children: [e.startsAt ? new Date(e.startsAt).toLocaleDateString("en-GB", {
									weekday: "short",
									day: "numeric",
									month: "short"
								}) : "", e.isOnline ? ", Online" : e.city ? ", " + e.city : ""]
							})
						]
					})
				}, e.id))
			})]
		}, n);
	}) });
}
//#endregion
//#region src/components/event-card.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Premium public event discovery card (Upcoming Events style).
*/
function formatWhen(iso) {
	if (!iso) return "";
	try {
		return new Date(iso).toLocaleString(void 0, {
			weekday: "short",
			month: "short",
			day: "numeric",
			hour: "numeric",
			minute: "2-digit"
		});
	} catch {
		return String(iso).slice(0, 16);
	}
}
function priceLabel(e) {
	if (e.isFree || !e.priceCents) return "Free";
	return `${e.currency || "KES"} ${(e.priceCents / 100).toLocaleString()}`;
}
function EventDiscoveryCard({ event }) {
	const place = event.isOnline ? "Online" : [event.locationName, event.city].filter(Boolean).join(", ") || event.city || "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
		className: "group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/event/$slug",
			params: { slug: event.slug },
			className: "flex h-full flex-col no-underline",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[16/10] bg-slate-100",
				children: [event.coverImage ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: event.coverImage,
					alt: "",
					className: "h-full w-full object-cover",
					loading: "lazy"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-full items-center justify-center bg-gradient-to-br from-indigo-500 to-violet-700 text-sm text-white/80",
					children: "Event"
				}), event.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute left-2 top-2 rounded-md bg-sky-500/95 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white",
					children: event.category
				}) : null]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-1 flex-col p-3.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "line-clamp-2 text-[15px] font-semibold leading-snug text-slate-900 group-hover:text-indigo-800",
						children: event.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 flex items-center gap-1.5 text-xs text-slate-500",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							children: "📅"
						}), formatWhen(event.startsAt) || "Date TBC"]
					}),
					place ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 flex items-center gap-1.5 text-xs text-slate-500",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": true,
							children: "📍"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "line-clamp-1",
							children: place
						})]
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-auto flex items-center justify-between gap-2 border-t border-slate-50 pt-3 mt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[11px] text-slate-400",
							children: event.registrationCount ? `${event.registrationCount.toLocaleString()} registered` : "Open"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm font-bold text-indigo-700",
							children: priceLabel(event)
						})]
					})
				]
			})]
		})
	});
}
//#endregion
//#region src/routes/events.tsx?tsr-split=component
/**
* Public Events discovery — Upcoming Events style (filters + grid).
* Organizer tools live under Me → EventsHub.
*/
/**
* `/events` is the parent of `/events/dashboard` (events.dashboard.tsx). Without an
* <Outlet /> the parent page swallowed the child, so signing in to EventsHub landed on
* this public listing instead of the organizer studio. Render the child when one matches.
*/
function EventsLayout() {
	if (useChildMatches().length > 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PublicEventsPage, {});
}
function PublicEventsPage() {
	const initial = Route.useLoaderData()?.events;
	const copy = useCopy();
	const CATEGORIES = [...new Set([...copy.events_categories.split("\n"), ...(Route.useLoaderData()?.events || []).map((e) => e.category)].map((c) => String(c || "").trim()).filter(Boolean))];
	const [items, setItems] = (0, import_react.useState)(Array.isArray(initial) ? initial : []);
	const [selectedCats, setSelectedCats] = (0, import_react.useState)([]);
	const [q, setQ] = (0, import_react.useState)("");
	const [dateFilter, setDateFilter] = (0, import_react.useState)("any");
	const [priceMode, setPriceMode] = (0, import_react.useState)("all");
	const [sort, setSort] = (0, import_react.useState)("relevance");
	const [loading, setLoading] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		async function load(silent = false) {
			if (!silent) setLoading(true);
			try {
				const list = await listPublicEventsFn({ data: { limit: 60 } });
				if (!cancelled) setItems(Array.isArray(list) ? list : []);
			} catch {
				if (!cancelled) setItems([]);
			} finally {
				if (!cancelled && !silent) setLoading(false);
			}
		}
		load(true);
		const id = window.setInterval(() => void load(true), 25e3);
		return () => {
			cancelled = true;
			window.clearInterval(id);
		};
	}, []);
	const filtered = (0, import_react.useMemo)(() => {
		let list = [...items];
		const ql = q.toLowerCase().trim();
		if (ql) list = list.filter((e) => e.title?.toLowerCase().includes(ql) || e.description?.toLowerCase().includes(ql) || e.city?.toLowerCase().includes(ql) || e.locationName?.toLowerCase().includes(ql));
		if (selectedCats.length) list = list.filter((e) => selectedCats.some((c) => (e.category || "").toLowerCase() === c.toLowerCase()));
		if (priceMode === "free") list = list.filter((e) => e.isFree || !e.priceCents);
		if (priceMode === "paid") list = list.filter((e) => !e.isFree && e.priceCents > 0);
		const now = Date.now();
		if (dateFilter === "today") list = list.filter((e) => {
			const t = Date.parse(e.startsAt || "");
			if (!t) return false;
			const d = new Date(t);
			const n = /* @__PURE__ */ new Date();
			return d.toDateString() === n.toDateString();
		});
		else if (dateFilter === "weekend") list = list.filter((e) => {
			const t = Date.parse(e.startsAt || "");
			if (!t || t < now) return false;
			return t <= now + 6048e5;
		});
		if (sort === "date") list.sort((a, b) => Date.parse(a.startsAt || "") - Date.parse(b.startsAt || ""));
		else if (sort === "price") list.sort((a, b) => (a.priceCents || 0) - (b.priceCents || 0));
		else list.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || Date.parse(a.startsAt || "") - Date.parse(b.startsAt || ""));
		return list;
	}, [
		items,
		q,
		selectedCats,
		priceMode,
		dateFilter,
		sort
	]);
	function toggleCat(c) {
		setSelectedCats((prev) => prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]);
	}
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "ItemList",
		name: "LedgerlinePress Upcoming Events",
		numberOfItems: filtered.length,
		itemListElement: filtered.slice(0, 20).map((e, i) => ({
			"@type": "ListItem",
			position: i + 1,
			url: `/event/${e.slug}`,
			name: e.title
		}))
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLd) }
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-b border-slate-100 bg-white",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-6xl px-4 py-6 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-slate-400",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_home" }),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-indigo-600",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_upcoming_events" })
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_upcoming_events" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 max-w-xl text-sm text-slate-500",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_discover_local_experiences_concerts_work" }), " "]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2",
						children: [CATEGORIES.map((c) => {
							const active = selectedCats.includes(c);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => toggleCat(c),
								className: "rounded-full border px-3.5 py-1.5 text-xs font-semibold transition " + (active ? "border-indigo-600 bg-indigo-600 text-white shadow-sm" : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50"),
								children: c
							}, c);
						}), selectedCats.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setSelectedCats([]),
							className: "rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_clear" }), " "]
						})]
					})
				]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl px-4 py-6 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
				pageKey: "events",
				className: "mb-6"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-6 lg:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					className: "w-full shrink-0 lg:w-64",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-slate-100 bg-white p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-3 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-sm font-bold text-slate-900",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_filters" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "text-xs font-semibold text-indigo-600",
									onClick: () => {
										setSelectedCats([]);
										setDateFilter("any");
										setPriceMode("all");
										setQ("");
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_clear_all" }), " "]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_categories_label" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 space-y-1.5",
								children: CATEGORIES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex cursor-pointer items-center gap-2 text-sm text-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										className: "rounded border-slate-300 text-indigo-600",
										checked: selectedCats.includes(c),
										onChange: () => toggleCat(c)
									}), c]
								}) }, c))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_date" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 space-y-1.5",
								children: [
									["any", "Any Date"],
									["today", "Today"],
									["weekend", "This Week"]
								].map(([id, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex cursor-pointer items-center gap-2 text-sm text-slate-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "radio",
										name: "dateFilter",
										className: "border-slate-300 text-indigo-600",
										checked: dateFilter === id,
										onChange: () => setDateFilter(id)
									}), label]
								}) }, id))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 text-[11px] font-bold uppercase tracking-wide text-slate-400",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_price" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-2 flex gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPriceMode(priceMode === "free" ? "all" : "free"),
									className: "rounded-lg border px-3 py-1.5 text-xs font-semibold " + (priceMode === "free" ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_free" }), " "]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setPriceMode(priceMode === "paid" ? "all" : "paid"),
									className: "rounded-lg border px-3 py-1.5 text-xs font-semibold " + (priceMode === "paid" ? "border-indigo-600 bg-indigo-50 text-indigo-700" : "border-slate-200 text-slate-600"),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_paid" }), " "]
								})]
							})
						]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4 flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative min-w-[200px] flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass + " w-full rounded-xl border-slate-200 pl-9",
									placeholder: "Search events by name or venue…",
									value: q,
									onChange: (e) => setQ(e.target.value)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400",
									children: "⌕"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: inputClass + " rounded-xl border-slate-200",
								value: sort,
								onChange: (e) => setSort(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "relevance",
										children: "Sort: Relevance"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "date",
										children: "Sort: Date"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "price",
										children: "Sort: Price"
									})
								]
							})]
						}),
						!q && !selectedCats.length && priceMode === "all" && dateFilter === "any" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventShowcase, { events: items }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mb-3 text-sm text-slate-500",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_showing" }),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "text-slate-800",
									children: filtered.length
								}),
								loading ? " · updating…" : null
							]
						}),
						filtered.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
							children: filtered.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventDiscoveryCard, { event: e }, e.id))
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-16 text-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-semibold text-slate-800",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_no_events_match_these_filters" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-slate-500",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_organizers_publish_through" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/eventshub",
										className: "font-semibold text-indigo-700",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "events_eventshub" }), " "]
									}),
									"."
								]
							})]
						})
					]
				})]
			})]
		})
	] });
}
//#endregion
export { EventsLayout as component };

//# sourceMappingURL=events-rKuWXHK2.js.map