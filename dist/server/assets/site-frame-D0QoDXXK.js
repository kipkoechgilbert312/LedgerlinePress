import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { r as useRouterState } from "./account-pathways-function-BkFN3CRd.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as btnLine, i as btnClass } from "./ui-DouVoCoB.js";
import { o as signOut } from "./client-C9Q3fRqW.js";
import { t as createSsrRpc } from "./createSsrRpc-DS-gcuwu.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
import { _r as markNotificationReadFn, er as getSiteAuthGatesFn, mr as listMyNotificationsFn } from "./api-functions-CBM3cqiq.js";
import { n as publicSeoFn, t as organizationJsonLd } from "./seo-public-sbWQiS9t.js";
import { t as claimReaderEarnFn } from "./reader-earn-Db9Y7f1V.js";
import { a as mergeChrome } from "./safe-chrome-X28uz3jZ.js";
import { a as locationSlug, t as KENYA_COUNTIES } from "./locations-BclvZbZU.js";
import { t as INTEREST_CATALOGUE } from "./interests-D4tff-WT.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { t as dashboardPathForRole } from "./resolve-dashboard-CfMOAne5.js";
import { n as AuthModalTrigger } from "./auth-modal-C_zfeqj1.js";
import { o as getChromeSettingsFn, s as listPublicNavFn } from "./nav-layout-function-D_gmegZz.js";
import { o as SignedIn, s as SignedOut } from "./gates-Be_vb3vI.js";
import { n as organizationSchema, r as websiteSchema } from "./seo-schema-zWzH76PF.js";
//#region src/components/chrome-nav.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* Top navigation (For you, Community Reporters, Open Feed, …) and the topics strip
* (Home, Politics, …). Both come only from the admin nav list: no hardcoded fallback,
* so a link that is disabled or deleted never appears.
*/
function isActive(path, href) {
	return href === "/" ? path === "/" : path === href || path.startsWith(href + "/");
}
function iconGlyph(icon) {
	const s = String(icon || "").trim();
	return s ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "mr-1.5 text-[13px] leading-none opacity-90",
		children: s
	}) : null;
}
var FALLBACK = [
	["For you", "/"],
	["Discover", "/discover"],
	["Community Reporters", "/reporters"],
	["BizConnect", "/directory"],
	["CV Builder", "/services/cv-builder"],
	["Career Advice", "/career-resources"],
	["Recipes", "/recipes"]
].map(([label, href]) => ({
	id: href,
	label,
	href,
	icon: "",
	open_new_tab: false
}));
var EDGES = [
	"border-amber-400",
	"border-sky-400",
	"border-emerald-400",
	"border-fuchsia-400",
	"border-orange-400"
];
function ChromeTopNav() {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const [chrome, setChrome] = (0, import_react.useState)(null);
	const [links, setLinks] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		getChromeSettingsFn().then(setChrome).catch(() => null);
		const load = (retries) => {
			listPublicNavFn({ data: { location: "top" } }).then((r) => {
				const raw = Array.isArray(r) ? r : r?.links || [];
				setLinks(raw);
			}).catch(() => {
				if (retries > 0) setTimeout(() => load(retries - 1), 2e3);
				else setLinks([]);
			});
		};
		load(2);
	}, []);
	const topics = useTopics();
	const stem = (v) => String(v || "").trim().toLowerCase().replace(/s$/, "");
	const taken = new Set(topics.flatMap((t) => [stem(t.label), stem(t.slug)]));
	const visible = (links?.length ? links : FALLBACK).filter((l) => !taken.has(stem(l.label)) && l.href !== "/more" && stem(l.label) !== "more");
	if (chrome && chrome.top_nav_enabled === false) return null;
	const sticky = chrome?.top_nav_sticky !== false;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: (sticky ? "sm:sticky sm:top-0 sm:z-[45] " : "") + "relative border-b border-white/5 bg-[#0b1020] bg-gradient-to-r from-[#0b1020] via-[#111a33] to-[#0b1020] text-white shadow-[0_8px_24px_-12px_rgba(2,6,23,0.6)]",
		"aria-label": "Product navigation",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-[1400px] flex-wrap items-center gap-2 px-3 py-3 sm:px-5",
			children: [visible.map((l, i) => {
				const href = String(l.href || "/");
				const active = isActive(path, href);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: href,
					target: l.open_new_tab ? "_blank" : void 0,
					className: "shrink-0 whitespace-nowrap rounded-xl border-b-4 px-3.5 py-1.5 text-[12px] font-extrabold no-underline transition hover:-translate-y-0.5 " + (active ? "border-rose-500 bg-white text-slate-950" : "bg-white/10 text-white hover:bg-white/20 " + EDGES[i % EDGES.length]),
					children: [iconGlyph(l.icon), l.label]
				}, l.id);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/explore-services",
				className: "shrink-0 whitespace-nowrap rounded-xl border-b-4 border-amber-400 bg-amber-400 px-3.5 py-1.5 text-[12px] font-extrabold text-slate-950 no-underline transition hover:-translate-y-0.5",
				children: "All services"
			})]
		})
	});
}
var topicCache = [
	"News",
	"Business",
	"Sports",
	"Politics",
	"World",
	"Entertainment",
	"Health",
	"Technology"
].map((label) => ({
	slug: label.toLowerCase(),
	label
}));
function useTopics() {
	const [cats, setCats] = (0, import_react.useState)(topicCache);
	(0, import_react.useEffect)(() => {
		const keep = (rows) => {
			if (!Array.isArray(rows) || !rows.length) return;
			topicCache = rows;
			setCats(rows);
			try {
				localStorage.setItem("ll-topics", JSON.stringify(rows));
			} catch {}
		};
		try {
			keep(JSON.parse(localStorage.getItem("ll-topics") || "[]"));
		} catch {}
		import("./topic-bar-function-D3s8wBjc.js").then((n) => n.n).then((m) => m.listTopicBarFn()).then(keep).catch(() => null);
	}, []);
	return cats;
}
var HEADER_TOPICS = 6;
function ChromeTopicsNav({ className = "" }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const [chrome, setChrome] = (0, import_react.useState)(null);
	const cats = useTopics();
	(0, import_react.useEffect)(() => {
		getChromeSettingsFn().then(setChrome).catch(() => null);
	}, []);
	if (chrome && chrome.show_categories_in_top === false) return null;
	const items = [{
		slug: "home",
		label: "Home",
		href: "/"
	}, ...(path === "/" ? cats.slice(0, HEADER_TOPICS) : cats).map((c) => ({
		...c,
		href: `/section/${c.slug}`
	}))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "bg-gradient-to-r from-rose-700 via-red-600 to-orange-600 " + className,
		"aria-label": "Topics",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto flex max-w-[1400px] items-center gap-2 overflow-x-auto px-3 py-2.5 scrollbar-none sm:px-5",
			children: items.map((l) => {
				const active = l.href === "/" ? path === "/" : path === l.href;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: l.href,
					className: "shrink-0 whitespace-nowrap rounded-full px-4 py-1.5 text-[13px] font-extrabold no-underline " + (active ? "bg-white text-rose-700 shadow-lg" : "border border-white/40 bg-black/15 text-white hover:bg-black/30"),
					children: l.label
				}, l.slug);
			})
		})
	});
}
/** Homepage ribbon: only the categories that the header strip does not show. */
function TopicsRibbon({ followed = [] } = {}) {
	const all = useTopics().slice(HEADER_TOPICS);
	const rest = [...all.filter((c) => followed.includes(c.slug)), ...all.filter((c) => !followed.includes(c.slug))];
	if (!rest.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "bg-gradient-to-r from-emerald-950 via-teal-900 to-cyan-950",
		"aria-label": "More sections",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto flex max-w-[1400px] items-stretch gap-1 overflow-x-auto px-3 py-2 scrollbar-none sm:px-5",
			children: rest.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/section/$category",
				params: { category: c.slug },
				className: "shrink-0 whitespace-nowrap border-r border-white/15 px-4 py-2 font-serif text-[15px] font-bold text-white no-underline last:border-r-0 hover:text-amber-300",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mr-1.5 text-amber-300",
					"aria-hidden": "true",
					children: "◆"
				}), c.label]
			}, c.slug))
		})
	});
}
//#endregion
//#region src/lib/news/engagement-payments-rewards-function.ts
var validateAndSavePayoutDetailsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("0f73f16892dcf14f7f4a043b1c8b2f6abb17d0e5df13b65a059812dca96e2ed1"));
var requestAutoWithdrawFn = createServerFn({ method: "POST" }).validator((d) => d || {}).handler(createSsrRpc("c86f41a30da47c082fa3ec9bb862beef40e3c7c92ea216a21fea402ac376c08b"));
var heartbeatPresenceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("544f32653ff1dc3bb43999f4401994396dc66849f5c0538247eb588658bdd70d"));
createServerFn({ method: "GET" }).handler(createSsrRpc("06956cc7a405c3dd9852f89b1ff27f5ee4e21ec02e9fdbcd45574c1721aff247"));
var getEngagementOfferFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("39c88dd624208d3e8aa5761739e4bffa80e25bbfa8a66d538b4dcc6cb9647f42"));
var claimReturnVisitFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("783d6f9a6d10a86bf91bb386039e7f5ff11b1cf6b1291375aaf91566c5847e8f"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("0c522c82c9fc65022a364186cec2c33f78e153c67883ecac3e39ad29e644503c"));
//#endregion
//#region src/components/keep-reading-engine.tsx
/**
* Detect presence, exit-intent, end-of-article, return visits.
* Always surfaces related reads / jobs / CTAs so visitors rarely hit a dead end.
*/
function sessionId() {
	if (typeof window === "undefined") return "";
	const k = "ll_sid";
	let s = localStorage.getItem(k);
	if (!s) {
		s = crypto.randomUUID();
		localStorage.setItem(k, s);
	}
	return s;
}
function PresenceBeacon() {
	const { user } = useCurrentUserState();
	(0, import_react.useEffect)(() => {
		const sid = sessionId();
		const tick = () => {
			heartbeatPresenceFn({ data: {
				sessionId: sid,
				path: window.location.pathname,
				userId: user?.id
			} }).catch(() => null);
		};
		tick();
		const t = setInterval(tick, 45e3);
		return () => clearInterval(t);
	}, [user?.id]);
	return null;
}
function ReturnVisitGoodie() {
	const { user } = useCurrentUserState();
	const [msg, setMsg] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const k = "ll_last_visit";
		const prev = localStorage.getItem(k);
		localStorage.setItem(k, String(Date.now()));
		if (!prev) return;
		if (Date.now() - Number(prev) > 144e5) claimReturnVisitFn({ data: { sessionId: sessionId() } }).then((r) => {
			if (r.rewarded) setMsg(`Welcome back! +${(r.amountCents || 0) / 100} credited.`);
		}).catch(() => null);
	}, [user?.id]);
	if (!msg) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "rounded-xl border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-teal-900",
		children: msg
	});
}
function KeepReadingRail({ category, articleId }) {
	const [related, setRelated] = (0, import_react.useState)([]);
	const [jobs, setJobs] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		getEngagementOfferFn({ data: {
			trigger: "end_of_article",
			category,
			articleId
		} }).then((r) => {
			setRelated(r.related || []);
			setJobs(r.jobs || []);
		});
	}, [category, articleId]);
	if (!related.length && !jobs.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
		className: "mt-8 rounded-2xl border border-line bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-semibold",
				children: "Worth reading next"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-2",
				children: related.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: `/story/${a.slug}`,
					className: "text-sm hover:underline font-medium",
					children: a.title
				}), a.dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute line-clamp-2",
					children: a.dek
				}) : null] }, a.id))
			}),
			jobs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase text-mute",
					children: "Hiring related"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-1 space-y-1",
					children: jobs.map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/jobs/${j.slug || j.id}`,
						className: "text-sm underline",
						children: j.title
					}) }, j.id))
				})]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2 text-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/premium",
						className: "underline",
						children: "Go Premium"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/courses",
						className: "underline",
						children: "Courses"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/join",
						className: "underline",
						children: "Join & earn"
					})
				]
			})
		]
	});
}
function ExitIntentModal({ category, articleId }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [items, setItems] = (0, import_react.useState)([]);
	const shown = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const onLeave = (e) => {
			if (shown.current) return;
			if (e.clientY < 12) {
				shown.current = true;
				setOpen(true);
				getEngagementOfferFn({ data: {
					trigger: "exit_intent",
					category,
					articleId
				} }).then((r) => setItems(r.related || []));
			}
		};
		document.addEventListener("mouseout", onLeave);
		return () => document.removeEventListener("mouseout", onLeave);
	}, [category, articleId]);
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "w-full max-w-md rounded-2xl bg-card border border-line p-5 shadow-xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-semibold",
					children: "Before you go"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-mute mt-1",
					children: "Readers who viewed this also opened:"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 space-y-2",
					children: items.slice(0, 4).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: `/story/${a.slug}`,
						className: "text-sm font-medium hover:underline",
						onClick: () => setOpen(false),
						children: a.title
					}) }, a.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " flex-1",
						onClick: () => setOpen(false),
						children: "Keep browsing"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-xs underline px-2",
						onClick: () => setOpen(false),
						children: "Close"
					})]
				})
			]
		})
	});
}
/** Call on article pages: presence + return goodie + end rail + exit intent + read reward */
function ArticleEngagementShell({ category, articleId }) {
	const { user } = useCurrentUserState();
	const creditedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		if (!user || !articleId) return;
		creditedRef.current = false;
		const started = Date.now();
		const credit = () => {
			if (creditedRef.current) return;
			creditedRef.current = true;
			const dwellSeconds = Math.round((Date.now() - started) / 1e3);
			claimReaderEarnFn({ data: {
				articleId,
				kind: "read",
				dwellSeconds
			} }).catch(() => null);
		};
		const onScroll = () => {
			const scrollable = document.documentElement.scrollHeight - window.innerHeight;
			if ((scrollable <= 0 ? 1 : window.scrollY / scrollable) >= .8 && Date.now() - started >= 2e4) credit();
		};
		const fallback = window.setTimeout(credit, 9e4);
		window.addEventListener("scroll", onScroll, { passive: true });
		onScroll();
		return () => {
			window.clearTimeout(fallback);
			window.removeEventListener("scroll", onScroll);
		};
	}, [user?.id, articleId]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceBeacon, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReturnVisitGoodie, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(KeepReadingRail, {
			category,
			articleId
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExitIntentModal, {
			category,
			articleId
		})
	] });
}
//#endregion
//#region src/components/idle-logout.tsx
/** Auto sign-out after idle. Duration from site_settings (default 30 minutes). */
function IdleLogoutWatcher() {
	const { user } = useCurrentUserState();
	const timer = (0, import_react.useRef)(null);
	const secondsRef = (0, import_react.useRef)(1800);
	const enabledRef = (0, import_react.useRef)(true);
	(0, import_react.useEffect)(() => {
		getSiteAuthGatesFn().then((g) => {
			secondsRef.current = g.idleLogoutSeconds || 1800;
			enabledRef.current = g.idleLogoutEnabled;
		}).catch(() => {});
	}, []);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		const reset = () => {
			if (!enabledRef.current) return;
			if (timer.current) clearTimeout(timer.current);
			timer.current = setTimeout(() => {
				signOut("/login?idle=1").catch(() => {
					window.location.href = "/login?idle=1";
				});
			}, secondsRef.current * 1e3);
		};
		const events = [
			"mousemove",
			"keydown",
			"click",
			"scroll",
			"touchstart"
		];
		events.forEach((e) => window.addEventListener(e, reset, { passive: true }));
		reset();
		return () => {
			if (timer.current) clearTimeout(timer.current);
			events.forEach((e) => window.removeEventListener(e, reset));
		};
	}, [user?.id]);
	return null;
}
//#endregion
//#region src/lib/news/listing-ranked-function.ts
/**
* Server functions for the ranked job and event bands and the Next Step card. Listings
* are POST (no shared cache stores a reader's selection). The career card and roles
* are authenticated and owner-only.
*/
var COUNTY_SLUGS = new Set(KENYA_COUNTIES.map(locationSlug));
var clean = (v, max, allow) => Array.isArray(v) ? v.filter((x) => typeof x === "string" && x.length <= 80 && (!allow || allow(x))).slice(0, max) : [];
var CAREER_VALUES = new Set(INTEREST_CATALOGUE.career.map((c) => c.value));
/** Visitor's own selections, validated. Used only to order listings, never stored. */
function listingInput(d) {
	const o = d && typeof d === "object" ? d : {};
	return {
		careerInterests: clean(o.careerInterests, 10, (s) => CAREER_VALUES.has(s)),
		skills: clean(o.skills, 20).map((x) => x.slice(0, 60)),
		employment: clean(o.employment, 4, (s) => [
			"full_time",
			"part_time",
			"contract",
			"volunteer"
		].includes(s)),
		experience: clean(o.experience, 3, (s) => [
			"entry",
			"mid",
			"senior"
		].includes(s)),
		counties: clean(o.counties, 3, (s) => COUNTY_SLUGS.has(s)),
		interestWords: clean(o.interestWords, 20).map((w) => w.slice(0, 60)),
		limit: Math.min(12, Math.max(1, Math.round(Number(o.limit) || 6)))
	};
}
var listRankedJobsFn = createServerFn({ method: "POST" }).validator((d) => listingInput(d)).handler(createSsrRpc("b96035514ccd20870d3330b8dfd184889cbac095f5e676f2d296c197cf90ccb5"));
var listRankedEventsFn = createServerFn({ method: "POST" }).validator((d) => listingInput(d)).handler(createSsrRpc("e833d323cf8901c6c79b4bacce88884540f3dd290b2fa26acb337543e7e80138"));
var getCareerNextStepFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("8b8e48a33d9796cac7ce532cfb541c433cfe3ec5cd60f4865813a63c61025316"));
/** The signed-in reader's own job signals, used only to order the jobs band for them. */
var getMyJobSignalsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("3c0c7640d13857fe1ae189a7dd63349747406b2e4be61c7cf6c11d0d630d0f4e"));
var getMySpaceRolesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("eef8cf2d5c719fd3e612d24e5e4c41f4a01a2df1b2c9b937906686d24b8995d5"));
//#endregion
//#region src/lib/news/my-space.ts
var SPACE_DESTINATIONS = {
	reader: {
		role: "reader",
		label: "Saved items and activity",
		href: "/bookmarks"
	},
	author: {
		role: "author",
		label: "Your stories and earnings",
		href: "/author/dashboard"
	},
	reporter: {
		role: "reporter",
		label: "Your reporting",
		href: "/reporters/dashboard"
	},
	employer: {
		role: "employer",
		label: "Your job listings and applications",
		href: "/employer/dashboard"
	},
	organiser: {
		role: "organiser",
		label: "Your events and bookings",
		href: "/events/dashboard"
	}
};
/** Where the My Space tab goes for these roles. */
function mySpaceTarget(roles) {
	const known = roles.filter((r) => SPACE_DESTINATIONS[r]);
	if (known.length === 0) return "/my-space";
	if (known.length === 1) return SPACE_DESTINATIONS[known[0]].href;
	return "/my-space";
}
/** Every destination the reader can open, for the My Space page. Reader is always first. */
function mySpaceList(roles) {
	return [
		"reader",
		"author",
		"reporter",
		"employer",
		"organiser"
	].filter((r) => roles.includes(r)).map((r) => SPACE_DESTINATIONS[r]);
}
//#endregion
//#region src/components/cookie-bar.tsx
/**
* GDPR-style + Kenya Data Protection Act–aware consent bar.
* Stores choice in localStorage for Consent Mode / analytics gating.
*/
function CookieBar({ text }) {
	const [visible, setVisible] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (typeof localStorage === "undefined") return;
		const v = localStorage.getItem("ll-cookie-consent");
		if (v === "all" || v === "essential") return;
		if (localStorage.getItem("ll-cookie-ok") === "1") {
			localStorage.setItem("ll-cookie-consent", "all");
			return;
		}
		setVisible(true);
	}, []);
	if (!visible) return null;
	function choose(level) {
		localStorage.setItem("ll-cookie-consent", level);
		localStorage.setItem("ll-cookie-ok", level === "all" ? "1" : "0");
		try {
			window.dispatchEvent(new CustomEvent("ll-cookie-consent", { detail: { level } }));
		} catch {}
		setVisible(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-x-0 z-50 border-t border-line bg-card/95 p-4 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-card/90 bottom-16 sm:bottom-0",
		role: "dialog",
		"aria-label": "Cookie consent",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm leading-relaxed text-mute",
				children: [
					text || "We use essential cookies to run the site. With your consent we also use analytics and advertising cookies, in line with the Kenya Data Protection Act and GDPR-style practices.",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/privacy",
						className: "font-semibold text-claret underline",
						children: "Privacy"
					}),
					" · ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/terms",
						className: "font-semibold text-claret underline",
						children: "Terms"
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnLine,
					onClick: () => choose("essential"),
					children: "Essential only"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: btnClass,
					onClick: () => choose("all"),
					children: "Accept all"
				})]
			})]
		})
	});
}
//#endregion
//#region src/components/theme-toggle.tsx
function applyTheme(mode) {
	const root = document.documentElement;
	const preferDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
	const dark = mode === "dark" || mode === "system" && preferDark;
	root.classList.toggle("dark", dark);
	root.dataset.theme = dark ? "dark" : "light";
}
function ThemeToggle() {
	const [mode, setMode] = (0, import_react.useState)("system");
	(0, import_react.useEffect)(() => {
		try {
			const saved = localStorage.getItem("ll-theme") || "system";
			setMode(saved);
			applyTheme(saved);
		} catch {
			applyTheme("system");
		}
	}, []);
	function cycle() {
		const next = mode === "system" ? "light" : mode === "light" ? "dark" : "system";
		setMode(next);
		try {
			localStorage.setItem("ll-theme", next);
		} catch {}
		applyTheme(next);
	}
	const label = mode === "dark" ? "🌙" : mode === "light" ? "☀️" : "💻";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		onClick: cycle,
		className: "shrink-0 rounded-full border border-line bg-card px-2 py-1 text-sm",
		title: `Theme: ${mode}`,
		"aria-label": `Theme mode ${mode}`,
		children: label
	});
}
//#endregion
//#region src/components/seo-head.tsx
function SeoHead() {
	const [seo, setSeo] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		publicSeoFn().then(setSeo).catch(() => setSeo(null));
	}, []);
	(0, import_react.useEffect)(() => {
		if (typeof document === "undefined") return;
		const origin = window.location.origin;
		const ensureMeta = (attr, key, content) => {
			if (!content) return;
			let el = document.querySelector(`meta[${attr}="${key}"]`);
			if (!el) {
				el = document.createElement("meta");
				el.setAttribute(attr, key);
				document.head.appendChild(el);
			}
			el.content = content;
		};
		if (seo) {
			ensureMeta("name", "google-site-verification", seo.googleSiteVerification || "");
			ensureMeta("name", "msvalidate.01", seo.bingSiteVerification || "");
			ensureMeta("name", "yandex-verification", seo.yandexVerification || "");
			if (seo.seoKeywords) ensureMeta("name", "keywords", seo.seoKeywords);
		}
		ensureMeta("name", "robots", "index,follow,max-image-preview:large,max-snippet:-1,max-video-preview:-1");
		const org = organizationSchema(origin, {
			siteName: seo?.siteName || "LedgerlinePress",
			tagline: seo?.tagline || seo?.organizationDescription,
			logoUrl: seo?.logoUrl
		}, seo?.organizationSameAs || []);
		const website = websiteSchema(origin, {
			siteName: seo?.siteName || "LedgerlinePress",
			tagline: seo?.tagline,
			logoUrl: seo?.logoUrl
		});
		const orgPayload = seo ? organizationJsonLd(seo, origin) : org;
		const setLd = (id, data) => {
			let script = document.getElementById(id);
			if (!script) {
				script = document.createElement("script");
				script.id = id;
				script.type = "application/ld+json";
				document.head.appendChild(script);
			}
			script.textContent = JSON.stringify(data);
		};
		setLd("ll-org-jsonld", orgPayload);
		setLd("ll-website-jsonld", website);
	}, [seo]);
	return null;
}
//#endregion
//#region src/components/cwv-beacon.tsx
/**
* Best-effort Core Web Vitals beacon.
* Uses the browser PerformanceObserver when available; never blocks rendering.
* Desk can ingest samples via recordCwvSampleFn when wired.
*/
function CwvBeacon() {
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined" || typeof PerformanceObserver === "undefined") return;
		try {
			const po = new PerformanceObserver((list) => {
				for (const entry of list.getEntries()) {
					entry.name || entry.entryType;
					"value" in entry && typeof entry.value === "number" ? entry.value : entry.duration;
				}
			});
			po.observe({
				type: "largest-contentful-paint",
				buffered: true
			});
			po.observe({
				type: "layout-shift",
				buffered: true
			});
			po.observe({
				type: "event",
				buffered: true,
				durationThreshold: 16
			});
			return () => po.disconnect();
		} catch {}
	}, []);
	return null;
}
//#endregion
//#region src/components/user-notifications.tsx
function UserNotificationsBanner() {
	const { user } = useCurrentUserState();
	const [items, setItems] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		listMyNotificationsFn().then((r) => setItems((r.notifications || []).filter((n) => !n.read).slice(0, 5))).catch(() => {});
	}, [user]);
	if (!user || !items.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border-b border-line bg-card/80",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-3xl space-y-1 px-3 py-2",
			children: items.map((n) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `flex flex-wrap items-start justify-between gap-2 rounded-lg px-3 py-2 text-sm ${n.kind === "fail" ? "bg-red-50 text-red-900" : n.kind === "success" ? "bg-green-50 text-green-900" : "bg-paper text-ink"}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-semibold",
						children: n.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs opacity-90",
						children: n.body
					}),
					n.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: n.href,
						className: "text-xs font-semibold underline",
						children: "Open →"
					}) : null
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "text-xs underline",
					onClick: () => {
						markNotificationReadFn({ data: { id: n.id } });
						setItems((prev) => prev.filter((x) => x.id !== n.id));
					},
					children: "Dismiss"
				})]
			}, n.id))
		})
	});
}
//#endregion
//#region src/components/site-frame.tsx
function SiteFrame({ chrome: chromeProp, today, children }) {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const { user } = useCurrentUserState();
	const [profileRole, setProfileRole] = (0, import_react.useState)("");
	const [chrome, setChrome] = (0, import_react.useState)(() => mergeChrome(chromeProp));
	const isAppShellPath = path.startsWith("/author") || path.startsWith("/desk") || path.includes("/dashboard") || path.startsWith("/employer") || path.startsWith("/seeker") || path.startsWith("/staff");
	(0, import_react.useEffect)(() => {
		if (!user?.id) {
			setProfileRole("");
			return;
		}
		try {
			const cached = sessionStorage.getItem("ll-role:" + user.id);
			if (cached) setProfileRole(cached);
		} catch {}
		import("./api-functions-CBM3cqiq.js").then((n) => n.r).then(({ ensureProfileFn }) => ensureProfileFn({ data: {
			referralCode: "",
			inviteCode: ""
		} })).then((s) => {
			const role = String(s?.role || "");
			setProfileRole(role);
			try {
				sessionStorage.setItem("ll-role:" + user.id, role);
			} catch {}
		}).catch(() => setProfileRole(""));
	}, [user?.id]);
	const [dashHref, setDashHref] = (0, import_react.useState)("/my-dashboard");
	(0, import_react.useEffect)(() => {
		let next = "/my-dashboard";
		try {
			const pref = (sessionStorage.getItem("ll-preferred-role") || "").toLowerCase();
			const cachedRole = user?.id ? sessionStorage.getItem("ll-role:" + user.id) || "" : "";
			const source = (profileRole || cachedRole || "").toLowerCase() || pref;
			if (source) {
				const path = dashboardPathForRole(source);
				next = path === "/earn" ? "/my-dashboard" : path;
			}
		} catch {}
		setDashHref(next);
	}, [profileRole, user?.id]);
	(0, import_react.useEffect)(() => {
		if (chromeProp) setChrome((prev) => mergeChrome({
			...prev,
			...chromeProp
		}));
	}, [chromeProp]);
	(0, import_react.useEffect)(() => {
		if (chromeProp) return;
		getChromeSettingsFn().then((settings) => {
			if (!settings) return;
			setChrome((prev) => ({
				...prev,
				siteName: settings.site_name || settings.siteName || prev.siteName,
				tagline: settings.tagline || prev.tagline,
				logoUrl: settings.logo_url || settings.logoUrl || prev.logoUrl,
				contactEmail: settings.contact_email || settings.contactEmail || prev.contactEmail,
				contactPhone: settings.contact_phone || settings.contactPhone || prev.contactPhone,
				showLogo: settings.show_logo !== false,
				showSiteName: settings.show_site_name !== false,
				showTagline: settings.show_tagline !== false
			}));
		}).catch(() => {});
	}, [chromeProp]);
	chrome.categories?.length && chrome.categories;
	if (isAppShellPath) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeoHead, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CwvBeacon, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresenceBeacon, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReturnVisitGoodie, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(IdleLogoutWatcher, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen bg-paper text-ink pb-16 sm:pb-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeTopNav, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-line bg-card/80 text-[11px] text-mute",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 py-1.5 sm:px-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "flex items-center gap-2 truncate" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex items-center gap-3 shrink-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ThemeToggle, {})
						})]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-40 border-b border-slate-200/90 bg-white/95 shadow-sm shadow-slate-900/5 backdrop-blur supports-[backdrop-filter]:bg-white/90",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto flex max-w-7xl items-center gap-3 px-3 py-2.5 sm:gap-4 sm:px-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
								to: "/",
								className: "flex shrink-0 items-center gap-2.5 min-w-0",
								"aria-label": chrome.siteName,
								children: [chrome.showLogo !== false && chrome.logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: chrome.logoUrl,
									alt: "",
									className: "h-10 w-10 rounded-xl object-contain shadow-sm ring-1 ring-black/5 sm:h-11 sm:w-11",
									width: 44,
									height: 44
								}) : chrome.showLogo !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-rose-700 to-rose-950 text-sm font-bold text-white shadow-sm sm:h-11 sm:w-11",
									children: "L"
								}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 hidden xs:block sm:block",
									children: [chrome.showSiteName !== false ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-serif text-base font-bold leading-tight tracking-tight text-slate-900 sm:text-lg truncate",
										children: chrome.siteName || "Ledgerline"
									}) : null, chrome.showTagline !== false && chrome.tagline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-[10px] leading-tight text-mute truncate max-w-[140px] sm:max-w-[180px]",
										children: chrome.tagline
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-[10px] leading-tight text-mute",
										children: "Press. Community. Progress."
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								action: "/search",
								method: "get",
								className: "min-w-0 flex-1",
								role: "search",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
									className: "sr-only",
									htmlFor: "site-search",
									children: "Search articles and stories"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute text-sm",
										"aria-hidden": true,
										children: "⌕"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "site-search",
										name: "q",
										type: "search",
										enterKeyHint: "search",
										autoComplete: "off",
										placeholder: "Search articles & stories…",
										className: "h-10 w-full rounded-full border border-line bg-card py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-900/20"
									})]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex shrink-0 items-center gap-2 sm:gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SignedOut, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
									mode: "login",
									kind: "author",
									className: "rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:text-sm",
									children: "Sign in"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
									mode: "register",
									kind: "author",
									className: "hidden rounded-full border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-900 sm:inline-flex sm:px-4 sm:text-sm",
									children: "Register"
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: dashHref,
									className: "rounded-full bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white sm:px-4 sm:text-sm",
									children: "Dashboard"
								}) })]
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChromeTopicsNav, {})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserNotificationsBanner, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "mx-auto w-full max-w-7xl px-3 sm:px-4",
					children
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CookieBar, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileBottomNav, {})
			]
		})
	] });
}
function MobileBottomNav() {
	const path = useRouterState({ select: (s) => s.location.pathname });
	const { user, isPending } = useCurrentUserState();
	const [spaceRoles, setSpaceRoles] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) {
			setSpaceRoles([]);
			return;
		}
		let cancelled = false;
		getMySpaceRolesFn().then((r) => {
			if (!cancelled && Array.isArray(r)) setSpaceRoles(r.filter((x) => typeof x === "string"));
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [user?.id, isPending]);
	if (path.startsWith("/author") || path.startsWith("/desk") || path.includes("/dashboard") || path.startsWith("/employer") || path.startsWith("/seeker")) return null;
	const item = (to, label, icon, match) => {
		const active = match ? path.startsWith(match) : path === to;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to,
			className: "flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-semibold transition-colors " + (active ? "text-claret" : "text-mute"),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-lg leading-none",
				"aria-hidden": true,
				children: icon
			}), label]
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "fixed bottom-0 left-0 right-0 z-50 border-t border-line bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/90 sm:hidden",
		"aria-label": "Primary",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-lg items-stretch justify-between px-1 pb-[env(safe-area-inset-bottom)]",
			children: [
				item("/", "Home", "⌂"),
				item("/explore-services", "Explore", "☰", "/explore-services"),
				item("/search", "Search", "⌕", "/search"),
				item(mySpaceTarget(spaceRoles), "My Space", "◉", "/my-space")
			]
		})
	});
}
function Byline({ author, handle, minutes, date, avatarUrl, authorAvatar, profileImage, showFollow, authorId }) {
	const label = author || handle || "Author";
	const h = (handle || "").replace(/^@/, "");
	const profileHref = h ? `/writer/${encodeURIComponent(h)}` : "";
	const pic = avatarUrl || authorAvatar || profileImage || "";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 text-xs text-mute",
		children: [
			profileHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: profileHref,
				className: "flex items-center gap-2 hover:opacity-90",
				title: `About ${label}`,
				children: [pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: pic,
					alt: "",
					className: "h-8 w-8 rounded-full object-cover ring-1 ring-line"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "flex h-8 w-8 items-center justify-center rounded-full bg-line text-[11px] font-bold text-ink",
					children: (label || "?").slice(0, 1).toUpperCase()
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-semibold text-ink underline-offset-2 hover:underline",
					children: label
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [pic ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: pic,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "flex h-8 w-8 items-center justify-center rounded-full bg-line text-[11px] font-bold text-ink",
				children: (label || "?").slice(0, 1).toUpperCase()
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "font-semibold text-ink",
				children: label
			})] }),
			h ? profileHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: profileHref,
				className: "text-mute hover:text-claret",
				children: ["@", h]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: ["@", h] }) : null,
			profileHref ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: profileHref,
				className: "text-[11px] font-semibold text-claret hover:underline",
				children: "View author"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [minutes, " min"] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "·" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("time", {
				dateTime: date,
				children: date
			})
		]
	});
}
//#endregion
export { getCareerNextStepFn as a, listRankedEventsFn as c, requestAutoWithdrawFn as d, validateAndSavePayoutDetailsFn as f, mySpaceList as i, listRankedJobsFn as l, SiteFrame as n, getMyJobSignalsFn as o, TopicsRibbon as p, UserNotificationsBanner as r, getMySpaceRolesFn as s, Byline as t, ArticleEngagementShell as u };

//# sourceMappingURL=site-frame-D0QoDXXK.js.map