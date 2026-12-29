import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-BdfuYYEV.js";
import { t as authMiddleware } from "./middleware-BEb-VegT.js";
import { ct as getHomepageEditorialSectionsFn } from "./api-functions-CFSt0ucL.js";
import { s as publicBreakingFn } from "./engagement-extra-BMz8YT0d.js";
import { t as DistributionPlacement } from "./distribution-placement-CULD5di3.js";
import { i as relativeTime, r as money, t as categoryLabel } from "./format-Bq3uCf-h.js";
import { i as locationName, n as detectLocation } from "./locations-BclvZbZU.js";
import { r as formatPrice, t as availabilityLabel } from "./event-discovery-DSuqHB0o.js";
import { t as getHome } from "./home-function-CtjFP5yB.js";
import { a as rankItems, i as pickForBlock, o as reasonFor, r as excludeHidden } from "./home-rank-V9J-SyxU.js";
import { i as interestLabel } from "./interests-D4tff-WT.js";
import { i as dedupeSections, o as orderSections, r as applyPositions } from "./section-families-iHHKel4D.js";
import { r as matchPrompt, t as CAREER_PROMPTS } from "./career-state-udAKe1RR.js";
import { a as THEMED_BANDS, i as freshFirst, o as bandStories, r as scoreStory } from "./page-selection-BEjJaPur.js";
import { n as hasContributions } from "./my-contributions-Cp1FlTXh.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { t as Route } from "./routes-CwYSLC_P.js";
import { i as franchiseHomeFn } from "./franchise-43OPKQ78.js";
import { a as getCareerNextStepFn, c as listRankedJobsFn, f as TopicsRibbon, n as SiteFrame, o as getMyJobSignalsFn } from "./site-frame-p84fnHUG.js";
import { n as stripMarkdownPlain } from "./markdown-safe-Bmdp2yE1.js";
import { s as listRecipeCategoriesFn } from "./recipe-admin-function-CgzSuE6S.js";
import { t as PageAd } from "./page-ad-CHOT1_YA.js";
import { n as T, o as useCopy } from "./site-copy-7mKRmp0Z.js";
import { n as getEventDiscoveryFn } from "./events-discovery-function-BHHJZBRA.js";
import { t as getHomepageRulesFn } from "./homepage-rules-function-DVzM5VR8.js";
import { t as CrossDiscoveryRail } from "./cross-discovery-rail-DaSr9J24.js";
import { n as useHomePrefs, r as getMyContextFn, t as PersonalizePanel } from "./personalize-panel-DMD49fJC.js";
import { t as hubVisible } from "./nav-hubs-3jZhKx7q.js";
import { t as LiveScoresStrip } from "./football-widgets-DE1FBplH.js";
import { t as OptimizedImage } from "./optimized-image-BnzAVL2t.js";
import { t as personalGreeting } from "./greeting-CRfg9VMF.js";
import { n as StoryFeedCard, t as FairHomeFeed } from "./fair-home-feed-Dh4CFMAz.js";
import { t as getHomeRecipesFn } from "./recipes-function-Bk6D78y4.js";
import { t as listPublicJobsBrandedFn } from "./cv-seeker-employer-earn-function-D1dR3_mM.js";
//#region src/components/franchise-rail.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/**
* The single franchise rail on the homepage (strategy section 5.2). Followed
* franchises come first; the rest keep their admin order. A "View all" link
* always goes to the full list.
*/
function FranchiseRail({ followed = [] }) {
	const [list, setList] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		franchiseHomeFn().then((r) => setList(Array.isArray(r?.franchises) ? r.franchises : [])).catch(() => setList([]));
	}, []);
	if (!list.length) return null;
	const ordered = [...list].sort((a, b) => Number(followed.includes(b.slug)) - Number(followed.includes(a.slug)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "my-6",
		"aria-label": "Explore our franchises",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex items-end justify-between gap-2 px-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-2xl font-bold",
				children: "Explore Our Franchises"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/franchises/",
				className: "text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline",
				children: "View all franchises"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex snap-x gap-3 overflow-x-auto pb-2",
			children: ordered.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/franchises/$slug",
				params: { slug: f.slug },
				className: "relative flex h-40 w-40 shrink-0 snap-start flex-col justify-end overflow-hidden rounded-3xl p-3 text-white no-underline shadow-lg sm:h-44 sm:w-44",
				style: { background: f.accent },
				children: [
					f.cover ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: f.cover,
						alt: "",
						loading: "lazy",
						width: 176,
						height: 176,
						className: "absolute inset-0 h-full w-full object-cover"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-0 bg-gradient-to-t from-black/85 to-transparent" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-3 top-3 text-3xl",
						children: f.icon
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative font-serif text-base font-bold leading-tight",
						children: f.name
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative mt-1 line-clamp-2 text-[11px] text-white/85",
						children: f.description
					})
				]
			}, f.slug))
		})]
	});
}
//#endregion
//#region src/components/personal-home-bar.tsx
/**
* Welcome line and personalisation entry point at the top of the homepage (strategy
* sections 2, 6, 7 and 9). Everyone can personalise: signed-out visitors keep their
* choices on the device, signed-in readers keep them on their account. "Why am I
* seeing this?" explains, in plain words, what is shaping this page.
*/
/** Anyone can open the panel from anywhere on the page with this event (for example the local board). */
var OPEN_PERSONALIZE_EVENT = "ll-open-personalize";
function PersonalHomeBar() {
	const { user, isPending } = useCurrentUserState();
	const home = useHomePrefs();
	const [open, setOpen] = (0, import_react.useState)(false);
	const [why, setWhy] = (0, import_react.useState)(false);
	const signedIn = !!user && !isPending;
	const ready = home.status === "ready" || home.status === "anon";
	(0, import_react.useEffect)(() => {
		const handler = () => setOpen(true);
		window.addEventListener(OPEN_PERSONALIZE_EVENT, handler);
		return () => window.removeEventListener(OPEN_PERSONALIZE_EVENT, handler);
	}, []);
	const p = home.prefs;
	const signals = [
		p.topics.length ? `${p.topics.length} followed topic${p.topics.length === 1 ? "" : "s"}` : null,
		p.interests.length ? `${p.interests.length} interest${p.interests.length === 1 ? "" : "s"}` : null,
		p.locations.length ? `local news for ${p.locations.map((l) => locationName(l) || l).join(", ")}` : null,
		p.franchises.length ? "followed franchises" : null,
		home.recentCategories.length ? `recent reading in ${home.recentCategories.join(", ")}` : null,
		p.mutedTopics.length ? `${p.mutedTopics.length} muted topic${p.mutedTopics.length === 1 ? "" : "s"}` : null,
		p.lessLike.length || p.moreLike.length ? "your more and less like this choices" : null,
		p.hiddenStories.length ? `${p.hiddenStories.length} hidden stor${p.hiddenStories.length === 1 ? "y" : "ies"}` : null
	].filter(Boolean);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Your homepage",
		className: "mx-auto flex min-h-[44px] max-w-[1400px] flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0 flex-1",
				children: [
					signedIn && home.status === "ready" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm font-semibold text-neutral-800",
						children: [personalGreeting(user?.displayName), ". Here is your front page."]
					}) : home.status === "error" && signedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-neutral-600",
						children: "Your personal choices are unavailable right now. The full front page is shown below."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-neutral-700",
						children: [
							"Welcome to LedgerlinePress.",
							" ",
							ready && home.isAnonymous ? "Your choices stay on this device. " : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login",
								className: "font-semibold text-rose-700 underline",
								children: "Sign in"
							}),
							" to keep them with your account."
						]
					}),
					ready && p.topics.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 flex flex-wrap gap-1.5",
						"aria-label": "Topics you follow",
						children: p.topics.slice(0, 8).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/section/$category",
							params: { category: t },
							className: "rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] font-bold text-white no-underline hover:bg-rose-700",
							children: t
						}, t))
					}) : null,
					why ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						role: "dialog",
						"aria-label": "Why am I seeing this?",
						className: "mt-2 rounded-xl border border-neutral-200 bg-white p-3 text-xs text-neutral-800 shadow-md",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-bold",
								children: "Why am I seeing this?"
							}),
							signals.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1",
								children: [
									"This page is shaped by: ",
									signals.join("; "),
									"."
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1",
								children: "Nothing personal has been chosen yet, so you see editor picks, popular stories and every service. Choose topics or counties to tailor it."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1",
								children: "Breaking news and editor picks are never removed by your choices. Change any of this in Personalize homepage."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => setWhy(false),
								className: "mt-2 font-semibold text-rose-700 underline",
								children: "Close"
							})
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setWhy((v) => !v),
						"aria-expanded": why,
						className: "rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-900 hover:border-rose-500",
						children: "Why am I seeing this?"
					}) : null,
					ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setOpen(true),
						className: "rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-900 hover:border-rose-500",
						children: "Personalize homepage"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/explore-services",
						className: "rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white no-underline hover:bg-rose-800",
						children: "Explore all services"
					})
				]
			}),
			ready ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonalizePanel, {
				open,
				prefs: p,
				signedIn,
				onClose: () => setOpen(false),
				onSave: home.save,
				onReset: home.reset
			}) : null
		]
	});
}
//#endregion
//#region src/lib/news/my-contributions-function.ts
/** The signed-in caller's own contribution summary. Owner-only by construction. */
var myContributionsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("053f13bd37ed5d2f6c04d8308d62d7e57e389d5f7590b1437f41117de2a24c7a"));
//#endregion
//#region src/components/contributions-module.tsx
/**
* "Your contributions" (strategy section 5/7). Visible only to the signed-in owner,
* loaded only for that owner, and hidden entirely when there is nothing to show
* (empty personal sections are never rendered).
*/
function ContributionsModule() {
	const { user, isPending } = useCurrentUserState();
	const [data, setData] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) {
			setData(null);
			return;
		}
		let cancelled = false;
		myContributionsFn().then((c) => {
			if (!cancelled && c && typeof c === "object") setData(c);
		}).catch(() => {
			if (!cancelled) setData(null);
		});
		return () => {
			cancelled = true;
		};
	}, [user?.id, isPending]);
	if (!data || !hasContributions(data)) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-labelledby": "contrib-heading",
		className: "mx-auto mt-3 max-w-[1400px] px-3 sm:px-5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-end justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "contrib-heading",
						className: "font-serif text-lg font-bold text-neutral-900",
						children: "Your contributions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-neutral-500",
						children: "Only you can see this summary."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/author/dashboard",
						className: "text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline",
						children: "Open your dashboard"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					className: "mt-3 grid grid-cols-2 gap-3 sm:grid-cols-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Published",
							value: data.published
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Pending review",
							value: data.pending
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Drafts",
							value: data.drafts
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Earnings",
							value: money(data.earningsCents)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
							label: "Last 30 days",
							value: money(data.last30Cents)
						})
					]
				}),
				data.recent.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-3 divide-y divide-neutral-100 text-sm",
					children: data.recent.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center justify-between gap-3 py-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "min-w-0 truncate text-neutral-800",
							children: r.title || "Untitled"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "shrink-0 text-[11px] font-bold uppercase tracking-wide text-neutral-500",
							children: r.status
						})]
					}, r.slug + r.status))
				}) : null
			]
		})
	});
}
function Stat({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-xl bg-neutral-50 p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-[11px] font-semibold uppercase tracking-wide text-neutral-500",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "mt-1 font-serif text-lg font-bold text-neutral-900",
			children: value
		})]
	});
}
//#endregion
//#region src/lib/news/job-saves-function.ts
/** Save or unsave a job for the signed-in reader. */
var toggleJobSaveFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => {
	const o = d && typeof d === "object" ? d : {};
	return {
		jobId: o.jobId,
		saved: o.saved === true
	};
}).handler(createSsrRpc("a427ca67c88039beb71e9d4b6e69bcd6c217734e261b2da2c2dc8fabd1b76d6f"));
/** The signed-in reader's own saved jobs. Owner only; POST so no shared cache stores it. */
var getSavedJobsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("bde21e6d6ea107ce4aa082c1aeb57a09bec453aff56784ce4dd30037766ffcbd"));
//#endregion
//#region src/components/career-next-step.tsx
/**
* "Your Career – Next Step" (decision 3): one small prompt, chosen from the reader's
* real records. Signed-in readers see their own state; anonymous visitors see the
* general prompt and no claim that a profile exists.
*/
function CareerNextStep() {
	const { user, isPending } = useCurrentUserState();
	const [facts, setFacts] = (0, import_react.useState)(null);
	const [saved, setSaved] = (0, import_react.useState)({
		count: 0,
		recent: []
	});
	(0, import_react.useEffect)(() => {
		if (isPending || !user) {
			setFacts(null);
			return;
		}
		let cancelled = false;
		getCareerNextStepFn().then((f) => {
			if (!cancelled && f && typeof f.state === "string") setFacts({
				state: f.state,
				cvCount: Number(f.cvCount) || 0,
				matchCount: Number(f.matchCount) || 0
			});
		}).catch(() => {
			if (!cancelled) setFacts(null);
		});
		getSavedJobsFn().then((r) => {
			if (!cancelled && r) setSaved({
				count: Number(r.count) || 0,
				recent: Array.isArray(r.recent) ? r.recent.slice(0, 2) : []
			});
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [user?.id, isPending]);
	const state = facts ? facts.state : "anonymous";
	const prompt = CAREER_PROMPTS[state];
	const text = state === "matches" && facts ? matchPrompt(facts.matchCount) : prompt.text;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-labelledby": "career-next-heading",
		className: "mx-auto mt-3 max-w-[1400px] px-3 sm:px-5",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "career-next-heading",
						className: "font-serif text-base font-bold text-neutral-900",
						children: "Your Career – Next Step"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-neutral-700",
						children: text
					}),
					user && saved.count > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-neutral-600",
						children: [
							"You have ",
							saved.count,
							" saved job",
							saved.count === 1 ? "" : "s",
							saved.recent.length ? ": " : ".",
							saved.recent.map((j, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [i > 0 ? ", " : "", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/jobs/$slug",
								params: { slug: j.slug },
								className: "font-semibold text-rose-700 underline",
								children: j.title
							})] }, j.id)),
							saved.recent.length ? "." : null
						]
					}) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/career-resources",
					className: "rounded-lg border border-neutral-300 px-3 py-1.5 text-xs font-bold text-neutral-900 no-underline hover:border-rose-500",
					children: "Career guide"
				}), state === "no_career_prefs" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => window.dispatchEvent(new Event(OPEN_PERSONALIZE_EVENT)),
					className: "shrink-0 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-rose-800",
					children: prompt.cta
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: prompt.href,
					className: "shrink-0 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white no-underline hover:bg-rose-800",
					children: prompt.cta
				})]
			})]
		})
	});
}
//#endregion
//#region src/lib/news/platform-order.ts
/**
* Order of the four platform promo cards (strategy 5.5 and 7). A reader's role may
* change the order, but never removes a card: every destination stays reachable.
*/
var PLATFORM_CARDS = [
	"career",
	"biz",
	"tech"
];
var BY_ROLE = {
	employer: [
		"biz",
		"career",
		"tech"
	],
	business_connect: [
		"biz",
		"career",
		"tech"
	],
	career_seeker: [
		"career",
		"tech",
		"biz"
	],
	community_reporter: [
		"tech",
		"biz",
		"career"
	],
	author: [
		"tech",
		"career",
		"biz"
	]
};
function platformOrder(role) {
	const preferred = BY_ROLE[String(role || "")] ?? PLATFORM_CARDS;
	return [...preferred, ...PLATFORM_CARDS.filter((c) => !preferred.includes(c))];
}
//#endregion
//#region src/components/home-cards.tsx
/**
* Homepage design system: section frames, story cards and promo tiles.
* Shared by every homepage section so the whole front page looks consistent.
*/
function storyImage(story) {
	if (!story) return "";
	const s = story;
	const photos = Array.isArray(s.photos) ? s.photos : [];
	const images = Array.isArray(s.images) ? s.images : Array.isArray(s.imageUrls) ? s.imageUrls : [];
	const firstPhoto = typeof photos[0] === "string" ? photos[0] : photos[0]?.url || photos[0]?.src || "";
	const firstImage = typeof images[0] === "string" ? images[0] : images[0]?.url || images[0]?.src || "";
	const direct = s.imageUrl || s.image_url || s.heroUrl || s.hero_url || s.coverImage || s.cover_url || s.featuredImage || s.featured_image || s.thumbnail || s.thumbnail_url || s.mediaUrl || s.ogImage || firstPhoto || firstImage || "";
	if (direct && typeof direct === "string" && (direct.startsWith("http") || direct.startsWith("/"))) return String(direct);
	const body = String(s.body || s.content || s.excerpt || s.summary || "");
	const md = body.match(/!\[[^\]]*\]\(([^)\s]+)[^)]*\)/);
	if (md?.[1]) return md[1];
	const html = body.match(/<img[^>]+src=["']([^"']+)["']/i);
	if (html?.[1]) return html[1];
	return direct ? String(direct) : "";
}
function dekOf(story) {
	if (!story) return "";
	const raw = story.dek || story.summary || story.excerpt || story.seoDescription || "";
	return String(raw).replace(/\s+/g, " ").trim();
}
/** Author avatar, or initials when no picture is set. Never breaks the layout. */
function AuthorAvatar({ name, src, size = 28 }) {
	const initials = (name || "LP").split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase() || "").join("");
	const style = {
		width: size,
		height: size
	};
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt: "",
		loading: "lazy",
		width: size,
		height: size,
		style,
		className: "shrink-0 rounded-full object-cover ring-2 ring-white"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		style,
		className: "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-orange-400 text-[10px] font-bold text-white ring-2 ring-white",
		"aria-hidden": "true",
		children: initials
	});
}
function Byline({ story, size = 24, light }) {
	const s = story;
	const when = s.publishedOn || (s.publishedAt ? relativeTime(s.publishedAt) : "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: `flex min-w-0 items-center gap-2 text-[11px] ${light ? "text-white/80" : "text-neutral-500"}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthorAvatar, {
				name: s.authorName,
				src: s.authorAvatar,
				size
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: `truncate font-semibold ${light ? "text-white" : "text-neutral-700"}`,
				children: s.authorName || "LedgerlinePress"
			}),
			when ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: `shrink-0 ${light ? "text-white/70" : "text-neutral-400"}`,
				children: ["· ", when]
			}) : null
		]
	});
}
function CategoryPill({ category, tone = "rose" }) {
	if (!category) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: `inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${tone === "white" ? "bg-white/95 text-neutral-900" : "bg-rose-50 text-rose-700 ring-1 ring-rose-100"}`,
		children: categoryLabel(category)
	});
}
function Band({ children, soft }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: soft ? "bg-gradient-to-b from-[#f7f4ef] to-[#fbfaf8]" : "bg-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto max-w-[1400px] px-3 py-8 sm:px-5 lg:px-8 lg:py-14 xl:py-20",
			children
		})
	});
}
function SectionHeader({ title, href, linkLabel = "View all", params, eyebrow }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-5 flex flex-wrap items-end justify-between gap-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [eyebrow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[10px] font-extrabold uppercase tracking-[0.22em] text-rose-600",
				children: eyebrow
			}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "mt-0.5 font-serif text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl lg:text-4xl",
				children: [title, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-2 block h-1 w-12 rounded-full bg-gradient-to-r from-rose-500 to-orange-400",
					"aria-hidden": "true"
				})]
			})]
		}), href ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: href,
			params,
			className: "inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-xs font-bold text-neutral-800 no-underline shadow-sm transition hover:border-rose-300 hover:text-rose-700",
			children: [
				linkLabel,
				" ",
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					"aria-hidden": "true",
					children: "→"
				})
			]
		}) : null]
	});
}
function SectionBlock({ title, href, linkLabel = "View all", params, children, dark, eyebrow }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "group relative overflow-hidden rounded-3xl border shadow-[0_1px_2px_rgba(0,0,0,0.04),0_8px_24px_-12px_rgba(0,0,0,0.12)] " + (dark ? "border-neutral-800 bg-[#0b1220] text-white" : "border-neutral-200/80 bg-white"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1 w-full bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2 px-5 pb-3 pt-4 " + (dark ? "" : "border-b border-neutral-100"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [eyebrow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[10px] font-extrabold uppercase tracking-[0.2em] " + (dark ? "text-amber-300" : "text-rose-600"),
						children: eyebrow
					}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-lg font-bold tracking-tight sm:text-xl lg:text-2xl " + (dark ? "text-white" : "text-neutral-950"),
						children: title
					})]
				}), href ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: href,
					params,
					className: "shrink-0 rounded-full px-3 py-1 text-[11px] font-bold no-underline transition " + (dark ? "bg-white/10 text-white hover:bg-white/20" : "bg-rose-50 text-rose-700 hover:bg-rose-100"),
					children: [linkLabel, " →"]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "p-4 sm:p-5",
				children
			})
		]
	});
}
function ModulePromo({ title, body, href, cta, tone, params }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: href,
		params,
		className: `group relative block overflow-hidden rounded-3xl bg-gradient-to-br ${{
			slate: "from-slate-900 via-slate-800 to-slate-700",
			indigo: "from-indigo-950 via-indigo-800 to-indigo-600",
			emerald: "from-emerald-950 via-emerald-800 to-emerald-600",
			sky: "from-sky-950 via-sky-800 to-sky-600",
			violet: "from-violet-950 via-violet-800 to-violet-600"
		}[tone]} p-5 text-white no-underline shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10 blur-xl",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "relative text-[10px] font-extrabold uppercase tracking-[0.2em] text-white/70",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "relative mt-2 font-serif text-lg font-semibold leading-snug",
				children: body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "relative mt-4 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-xs font-extrabold text-neutral-900 transition group-hover:gap-3",
				children: [
					cta,
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						"aria-hidden": "true",
						children: "→"
					})
				]
			})
		]
	});
}
function Thumb({ src, alt, className, priority }) {
	if (!src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex items-center justify-center bg-gradient-to-br from-rose-100 via-orange-50 to-amber-100 font-serif text-4xl font-bold text-rose-300 " + className,
		children: (alt || "L").slice(0, 1)
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
		src,
		alt,
		width: 960,
		height: 600,
		priority,
		className: "transition duration-700 ease-out group-hover:scale-[1.04] " + className
	});
}
function LeadHero({ story }) {
	const img = storyImage(story);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/story/$slug",
		params: { slug: story.slug },
		className: "group relative block overflow-hidden rounded-3xl bg-neutral-900 text-white no-underline shadow-xl",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-[4/3] sm:aspect-[16/9] lg:aspect-[16/10] xl:aspect-[21/10]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: img,
					alt: story.title,
					priority: true,
					className: "absolute inset-0 h-full w-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "absolute inset-x-0 bottom-0 p-5 sm:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, {
								category: story.category,
								tone: "white"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-neutral-900",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homecards_top_story" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 font-serif text-2xl font-bold leading-tight sm:text-4xl lg:text-[2.6rem] xl:text-6xl",
							children: story.title
						}),
						dekOf(story) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 line-clamp-2 max-w-2xl text-sm text-white/85 sm:text-base",
							children: dekOf(story)
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
								story,
								size: 30,
								light: true
							})
						})
					]
				})
			]
		})
	});
}
//#endregion
//#region src/components/home-layouts.tsx
/**
* Homepage section layouts. There are 30 in total. Each has its own structure
* (scoreboard, podium, timeline, bento, reel, carousel, diagonal split, broadsheet,
* diary, table, card deck, and so on), so no two sections on the front page look alike.
* The exports keep their names and props, so every caller keeps working.
*/
var FRAMES = {
	ticker: {
		wrap: "ll-dark bg-[#0b1220] text-white border-[#1e293b]",
		eyebrowTone: "text-amber-300",
		titleTone: "text-white",
		linkTone: "bg-white/10 text-white hover:bg-white/20",
		accent: "from-rose-500 via-orange-400 to-amber-300"
	},
	podium: {
		wrap: "bg-gradient-to-br from-amber-50 via-white to-orange-50 border-amber-100",
		eyebrowTone: "text-amber-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-amber-100 text-amber-900 hover:bg-amber-200",
		accent: "from-amber-400 via-yellow-300 to-orange-400"
	},
	timeline: {
		wrap: "bg-white border-neutral-200",
		eyebrowTone: "text-emerald-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-emerald-50 text-emerald-800 hover:bg-emerald-100",
		accent: "from-emerald-500 via-teal-400 to-cyan-300"
	},
	bento: {
		wrap: "bg-white border-neutral-200",
		eyebrowTone: "text-rose-600",
		titleTone: "text-neutral-950",
		linkTone: "bg-rose-50 text-rose-700 hover:bg-rose-100",
		accent: "from-rose-500 to-pink-400"
	},
	spotlight: {
		wrap: "ll-dark bg-neutral-950 text-white border-neutral-900",
		eyebrowTone: "text-rose-300",
		titleTone: "text-white",
		linkTone: "bg-white/10 text-white hover:bg-white/20",
		accent: "from-rose-500 to-fuchsia-500"
	},
	reel: {
		wrap: "bg-gradient-to-br from-violet-950 via-fuchsia-900 to-rose-900 text-white border-fuchsia-900",
		eyebrowTone: "text-fuchsia-200",
		titleTone: "text-white",
		linkTone: "bg-white/15 text-white hover:bg-white/25",
		accent: "from-fuchsia-400 to-pink-300"
	},
	carousel: {
		wrap: "bg-gradient-to-b from-sky-50 to-white border-sky-100",
		eyebrowTone: "text-sky-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-sky-100 text-sky-900 hover:bg-sky-200",
		accent: "from-sky-500 to-cyan-400"
	},
	stacked: {
		wrap: "bg-white border-neutral-200",
		eyebrowTone: "text-indigo-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-indigo-50 text-indigo-800 hover:bg-indigo-100",
		accent: "from-indigo-600 to-blue-400"
	},
	opinion: {
		wrap: "bg-[#f8f4ec] border-[#eadfcb]",
		eyebrowTone: "text-stone-600",
		titleTone: "text-stone-900",
		linkTone: "bg-stone-900 text-white hover:bg-stone-700",
		accent: "from-stone-700 to-stone-400"
	},
	cards: {
		wrap: "bg-white border-neutral-200",
		eyebrowTone: "text-rose-600",
		titleTone: "text-neutral-950",
		linkTone: "bg-neutral-900 text-white hover:bg-neutral-700",
		accent: "from-rose-500 via-orange-400 to-amber-300"
	},
	chips: {
		wrap: "bg-gradient-to-br from-slate-50 to-white border-slate-200",
		eyebrowTone: "text-slate-600",
		titleTone: "text-slate-900",
		linkTone: "bg-slate-900 text-white hover:bg-slate-700",
		accent: "from-slate-700 to-slate-400"
	},
	versus: {
		wrap: "bg-gradient-to-r from-blue-950 via-slate-900 to-red-950 text-white border-slate-800",
		eyebrowTone: "text-amber-300",
		titleTone: "text-white",
		linkTone: "bg-white/10 text-white hover:bg-white/20",
		accent: "from-blue-400 via-white to-red-400"
	},
	hope: {
		wrap: "bg-gradient-to-br from-rose-50 via-orange-50 to-amber-50 border-orange-100",
		eyebrowTone: "text-rose-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-rose-600 text-white hover:bg-rose-700",
		accent: "from-rose-400 to-amber-300"
	},
	jobs: {
		wrap: "bg-gradient-to-br from-teal-950 via-slate-900 to-slate-950 text-white border-teal-900",
		eyebrowTone: "text-teal-300",
		titleTone: "text-white",
		linkTone: "bg-teal-400 text-teal-950 hover:bg-teal-300",
		accent: "from-teal-400 to-emerald-300"
	},
	events: {
		wrap: "bg-gradient-to-br from-indigo-50 via-white to-violet-50 border-indigo-100",
		eyebrowTone: "text-indigo-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-indigo-600 text-white hover:bg-indigo-700",
		accent: "from-indigo-500 to-violet-400"
	},
	filmstrip: {
		wrap: "bg-[#14110f] text-white border-neutral-900",
		eyebrowTone: "text-amber-400",
		titleTone: "text-white",
		linkTone: "bg-amber-400 text-neutral-900 hover:bg-amber-300",
		accent: "from-amber-500 to-red-500"
	},
	newspaper: {
		wrap: "bg-[#fbf8f1] border-[#e6dccb]",
		eyebrowTone: "text-stone-700",
		titleTone: "text-stone-950",
		linkTone: "bg-stone-900 text-white hover:bg-stone-700",
		accent: "from-stone-900 to-stone-500"
	},
	masonry: {
		wrap: "bg-white border-neutral-200",
		eyebrowTone: "text-violet-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-violet-50 text-violet-800 hover:bg-violet-100",
		accent: "from-violet-500 to-fuchsia-400"
	},
	split: {
		wrap: "bg-white border-neutral-200",
		eyebrowTone: "text-cyan-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-cyan-50 text-cyan-800 hover:bg-cyan-100",
		accent: "from-cyan-500 to-blue-500"
	},
	agenda: {
		wrap: "bg-gradient-to-b from-blue-50/60 to-white border-blue-100",
		eyebrowTone: "text-blue-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-blue-600 text-white hover:bg-blue-700",
		accent: "from-blue-600 to-sky-400"
	},
	ranking: {
		wrap: "bg-white border-neutral-200",
		eyebrowTone: "text-rose-600",
		titleTone: "text-neutral-950",
		linkTone: "bg-rose-600 text-white hover:bg-rose-700",
		accent: "from-rose-600 to-red-400"
	},
	deck: {
		wrap: "bg-neutral-100 border-neutral-200",
		eyebrowTone: "text-neutral-600",
		titleTone: "text-neutral-950",
		linkTone: "bg-neutral-900 text-white hover:bg-neutral-700",
		accent: "from-neutral-800 to-neutral-500"
	},
	quotes: {
		wrap: "bg-gradient-to-br from-fuchsia-50 via-white to-amber-50 border-fuchsia-100",
		eyebrowTone: "text-fuchsia-700",
		titleTone: "text-neutral-950",
		linkTone: "bg-fuchsia-600 text-white hover:bg-fuchsia-700",
		accent: "from-fuchsia-500 to-amber-400"
	},
	local: {
		wrap: "bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-100",
		eyebrowTone: "text-emerald-800",
		titleTone: "text-emerald-950",
		linkTone: "bg-emerald-700 text-white hover:bg-emerald-800",
		accent: "from-emerald-600 to-teal-400"
	},
	stats: {
		wrap: "bg-black text-white border-zinc-900",
		eyebrowTone: "text-lime-300",
		titleTone: "text-white",
		linkTone: "bg-lime-300 text-black hover:bg-lime-200",
		accent: "from-lime-300 to-emerald-400"
	},
	polaroid: {
		wrap: "bg-[#f6efe4] border-[#e8dcc6]",
		eyebrowTone: "text-amber-800",
		titleTone: "text-stone-900",
		linkTone: "bg-amber-800 text-white hover:bg-amber-900",
		accent: "from-amber-600 to-orange-300"
	},
	marquee: {
		wrap: "bg-rose-700 text-white border-rose-800",
		eyebrowTone: "text-rose-100",
		titleTone: "text-white",
		linkTone: "bg-white text-rose-800 hover:bg-rose-50",
		accent: "from-white to-rose-300"
	},
	feed: {
		wrap: "bg-white border-neutral-200",
		eyebrowTone: "text-rose-600",
		titleTone: "text-neutral-950",
		linkTone: "bg-rose-600 text-white hover:bg-rose-700",
		accent: "from-rose-500 to-orange-400"
	},
	gallery: {
		wrap: "ll-dark bg-neutral-950 text-white border-neutral-900",
		eyebrowTone: "text-cyan-300",
		titleTone: "text-white",
		linkTone: "bg-white/10 text-white hover:bg-white/20",
		accent: "from-cyan-400 to-blue-500"
	}
};
function SectionFrame({ variant, eyebrow, title, description, href, linkLabel = "View all", params, children, flush }) {
	const f = FRAMES[variant];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "relative overflow-hidden rounded-3xl border shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] " + f.wrap,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1.5 w-full bg-gradient-to-r " + f.accent,
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-3 px-5 pb-3 pt-5 sm:px-7 lg:px-9 lg:pt-7",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						eyebrow ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[10px] font-extrabold uppercase tracking-[0.22em] " + f.eyebrowTone,
							children: eyebrow
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-1 font-serif text-2xl font-bold leading-tight tracking-tight sm:text-3xl lg:text-4xl " + f.titleTone,
							children: title
						}),
						description ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 max-w-2xl text-xs opacity-70 line-clamp-2",
							children: description
						}) : null
					]
				}), href ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: href,
					params,
					className: "inline-flex shrink-0 items-center gap-1 rounded-full px-4 py-1.5 text-xs font-extrabold no-underline transition " + f.linkTone,
					children: [
						linkLabel,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							"aria-hidden": "true",
							children: "→"
						})
					]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: flush ? "" : "px-5 pb-6 sm:px-7 sm:pb-7 lg:px-9 lg:pb-9",
				children
			})
		]
	});
}
function TickerBoard({ stories }) {
	const max = Math.max(1, ...stories.slice(0, 6).map((s) => Number(s.views || 0)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "divide-y divide-white/10 overflow-hidden rounded-2xl bg-[#0b1220] ring-1 ring-white/10",
		children: stories.slice(0, 6).map((st, i) => {
			const views = Number(st.views || 0);
			const pct = Math.max(6, Math.round(views / max * 100));
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group grid grid-cols-[auto_56px_1fr] items-center gap-4 px-4 py-3 no-underline transition hover:bg-white/5 sm:px-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-10 text-center font-mono text-3xl font-black tabular-nums " + (i === 0 ? "text-amber-300" : "text-white/40"),
						children: String(i + 1).padStart(2, "0")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative h-14 w-14 overflow-hidden rounded-lg bg-white/5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block line-clamp-2 text-[15px] font-semibold leading-snug text-white group-hover:text-amber-200",
							children: st.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-2 flex items-center gap-3 text-[10px] uppercase tracking-widest text-white/50",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: categoryLabel(st.category) }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "h-1 flex-1 overflow-hidden rounded-full bg-white/10",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block h-full rounded-full bg-gradient-to-r from-rose-500 to-amber-300",
										style: { width: pct + "%" }
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "font-mono tabular-nums text-white/70",
									children: [
										views.toLocaleString(),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_reads" })
									]
								})
							]
						})]
					})
				]
			}) }, st.id);
		})
	});
}
function PodiumLeaderboard({ stories }) {
	const [first, second, third] = stories;
	const rest = stories.slice(3, 9);
	const step = (st, rank) => {
		const h = rank === 1 ? "h-52 sm:h-64" : rank === 2 ? "h-44 sm:h-52" : "h-40 sm:h-44";
		const medal = rank === 1 ? "from-amber-300 to-yellow-500" : rank === 2 ? "from-slate-200 to-slate-400" : "from-orange-300 to-amber-700";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: `group relative flex flex-col justify-end overflow-hidden rounded-2xl bg-neutral-900 p-2 text-white no-underline shadow-lg transition hover:-translate-y-1 ${h}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: storyImage(st),
					alt: "",
					className: "absolute inset-0 h-full w-full object-cover opacity-70 transition group-hover:opacity-90"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `absolute left-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br font-black text-neutral-900 shadow-lg ${medal}`,
					children: rank
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "relative line-clamp-4 font-serif text-[12px] font-bold leading-snug sm:text-[16px]",
					children: st.title
				})
			]
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-3 items-end gap-3",
		children: [
			second ? step(second, 2) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}),
			first ? step(first, 1) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}),
			third ? step(third, 3) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {})
		]
	}), rest.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "mt-6 grid gap-x-8 gap-y-1 sm:grid-cols-2",
		children: rest.map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "border-b border-amber-200/70 py-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group flex items-center gap-3 no-underline",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "w-7 shrink-0 font-serif text-2xl font-black text-amber-500",
						children: i + 4
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-amber-100",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-2 text-sm font-semibold group-hover:text-amber-500",
						children: st.title
					})
				]
			})
		}, st.id))
	}) : null] });
}
function TimelineFeed({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		className: "relative ml-2 border-l-2 border-dashed border-emerald-300 sm:ml-4",
		children: stories.slice(0, 6).map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "relative pb-7 pl-7 last:pb-0 sm:pl-9",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute -left-[11px] top-1 flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white " + (i === 0 ? "bg-emerald-500" : "bg-emerald-200"),
				"aria-hidden": "true",
				children: i === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 animate-ping rounded-full bg-white" }) : null
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group grid gap-3 rounded-2xl bg-white p-3 no-underline shadow-sm ring-1 ring-emerald-100 transition hover:shadow-md sm:grid-cols-[1fr_120px] sm:p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800",
							children: st.publishedAt || st.publishedOn ? relativeTime(st.publishedAt || st.publishedOn) : categoryLabel(st.category)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-2 block font-serif text-[18px] font-bold leading-snug text-neutral-950 group-hover:text-emerald-700",
							children: st.title
						}),
						dekOf(st) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block line-clamp-2 text-[13px] text-neutral-600",
							children: dekOf(st)
						}) : null
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "relative hidden aspect-[4/3] overflow-hidden rounded-xl bg-emerald-50 sm:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(st),
						alt: "",
						className: "absolute inset-0 h-full w-full object-cover"
					})
				})]
			})]
		}, st.id))
	});
}
function MagazineBento({ stories, actions }) {
	const cell = [
		"sm:col-span-2 sm:row-span-2 min-h-[320px]",
		"min-h-[150px]",
		"min-h-[150px]",
		"sm:col-span-2 min-h-[150px]",
		"min-h-[150px]",
		"min-h-[150px]"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4",
		children: stories.slice(0, 6).map((st, i) => {
			const big = i === 0;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative " + cell[i % cell.length],
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/story/$slug",
					params: { slug: st.slug },
					className: "group relative block h-full overflow-hidden rounded-2xl bg-neutral-900 text-white no-underline shadow-md",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700 group-hover:opacity-100"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "absolute inset-x-0 bottom-0 p-4 sm:p-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, {
								category: st.category,
								tone: "white"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-2 block font-serif font-bold leading-tight " + (big ? "text-2xl sm:text-3xl" : "text-[15px] line-clamp-3"),
								children: st.title
							})]
						})
					]
				}), actions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute left-3 top-3 z-20",
					children: actions(st)
				}) : null]
			}, st.id);
		})
	});
}
function SpotlightMosaic({ stories }) {
	const [lead, ...rest] = stories;
	if (!lead) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 rounded-3xl bg-neutral-950 p-3 sm:p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/story/$slug",
			params: { slug: lead.slug },
			className: "group relative block overflow-hidden rounded-2xl no-underline",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[4/3] sm:aspect-[21/9]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(lead),
						alt: "",
						priority: true,
						className: "absolute inset-0 h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-0 bg-gradient-to-r from-black/90 via-black/50 to-transparent",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute inset-y-0 left-0 flex max-w-2xl flex-col justify-end p-6 sm:p-10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, {
								category: lead.category,
								tone: "white"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-3 block font-serif text-3xl font-bold leading-[1.1] text-white sm:text-5xl group-hover:underline decoration-white/40 underline-offset-4",
								children: lead.title
							}),
							dekOf(lead) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-3 line-clamp-2 block text-sm text-white/85 sm:text-base",
								children: dekOf(lead)
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-4 block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
									story: lead,
									size: 26,
									light: true
								})
							})
						]
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-4 sm:grid-cols-3",
			children: rest.slice(0, 3).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-3 no-underline transition hover:bg-white/10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "relative h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-800",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(st),
						alt: "",
						className: "absolute inset-0 h-full w-full object-cover"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, {
						category: st.category,
						tone: "white"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1.5 line-clamp-2 block font-serif text-[15px] font-bold leading-snug text-white group-hover:text-rose-200",
						children: st.title
					})]
				})]
			}, st.id))
		})]
	});
}
function CarouselRail({ stories }) {
	const rail = (0, import_react.useRef)(null);
	const scrollBy = (dir) => {
		const el = rail.current;
		if (!el) return;
		el.scrollBy({
			left: dir * Math.round(el.clientWidth * .8),
			behavior: "smooth"
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-4 flex items-center justify-end gap-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-label": "Previous stories",
			onClick: () => scrollBy(-1),
			className: "flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-bold text-sky-900 shadow ring-1 ring-sky-200 transition hover:bg-sky-100",
			children: "‹"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			"aria-label": "Next stories",
			onClick: () => scrollBy(1),
			className: "flex h-9 w-9 items-center justify-center rounded-full bg-sky-600 text-lg font-bold text-white shadow transition hover:bg-sky-700",
			children: "›"
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref: rail,
		className: "-mx-2 flex snap-x snap-mandatory gap-4 overflow-x-auto px-2 pb-3 scroll-smooth [scrollbar-width:none]",
		children: stories.slice(0, 10).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: "group relative w-[80%] shrink-0 snap-start overflow-hidden rounded-3xl bg-neutral-900 text-white no-underline shadow-xl sm:w-[46%] lg:w-[31%]",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[4/5]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(st),
						alt: "",
						className: "absolute inset-0 h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute inset-x-0 bottom-0 p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, {
								category: st.category,
								tone: "white"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-3 line-clamp-3 block font-serif text-2xl font-bold leading-snug",
								children: st.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-3 flex items-center gap-2 text-xs text-white/75",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "h-1 w-8 rounded-full bg-sky-300",
									"aria-hidden": "true"
								}), st.authorName || "LedgerlinePress"]
							})
						]
					})
				]
			})
		}, st.id))
	})] });
}
function ReelStrip({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5",
		children: stories.slice(0, 10).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: "group relative aspect-[9/14] overflow-hidden rounded-2xl bg-black no-underline shadow-xl ring-1 ring-white/10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: storyImage(st),
					alt: "",
					className: "absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/30",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute left-1/2 top-[42%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-fuchsia-700 shadow-2xl ring-8 ring-white/20 transition duration-300 group-hover:scale-110",
					"aria-hidden": "true",
					children: "▶"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "absolute inset-x-0 bottom-0 p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mb-1.5 inline-flex rounded bg-fuchsia-500 px-1.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-white",
						children: categoryLabel(st.category)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-3 block text-[13px] font-bold leading-snug text-white",
						children: st.title
					})]
				})
			]
		}, st.id))
	});
}
function StackedFeature({ stories }) {
	const [lead, ...rest] = stories;
	if (!lead) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6 lg:grid-cols-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: lead.slug },
			className: "group flex flex-col overflow-hidden rounded-2xl border border-indigo-100 bg-white no-underline shadow-sm transition hover:shadow-lg lg:col-span-3 lg:flex-row",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "relative aspect-[16/10] overflow-hidden bg-indigo-50 lg:aspect-auto lg:w-1/2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: storyImage(lead),
					alt: "",
					className: "absolute inset-0 h-full w-full object-cover"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex flex-1 flex-col justify-center p-6 sm:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, { category: lead.category }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-3 font-serif text-2xl font-bold leading-tight text-neutral-950 group-hover:text-indigo-700 sm:text-3xl",
						children: lead.title
					}),
					dekOf(lead) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-3 line-clamp-3 text-sm text-neutral-600",
						children: dekOf(lead)
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
							story: lead,
							size: 24
						})
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-3 lg:col-span-2",
			children: rest.slice(0, 5).map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group flex items-center gap-3 rounded-xl border border-neutral-100 bg-white p-2.5 no-underline transition hover:border-indigo-200 hover:bg-indigo-50/40",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-serif text-2xl font-black text-indigo-300",
						children: i + 2
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative h-14 w-16 shrink-0 overflow-hidden rounded-lg bg-indigo-50",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "line-clamp-2 min-w-0 flex-1 text-sm font-semibold leading-snug text-neutral-900 group-hover:text-indigo-700",
						children: st.title
					})
				]
			}) }, st.id))
		})]
	});
}
function QuoteOpinion({ stories }) {
	const [lead, ...rest] = stories;
	if (!lead) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-8 lg:grid-cols-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: lead.slug },
			className: "group relative overflow-hidden rounded-2xl bg-white p-7 no-underline shadow-sm ring-1 ring-stone-200 lg:col-span-2 sm:p-9",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute -right-2 -top-6 font-serif text-[160px] leading-none text-stone-100",
					"aria-hidden": "true",
					children: "“"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "relative block font-serif text-2xl font-semibold italic leading-snug text-stone-900 group-hover:text-stone-600 sm:text-3xl",
					children: lead.title
				}),
				dekOf(lead) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "relative mt-5 block text-sm leading-relaxed text-stone-600 line-clamp-4",
					children: dekOf(lead)
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "relative mt-7 block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
						story: lead,
						size: 34
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-x-6 gap-y-6 sm:grid-cols-2 lg:col-span-3",
			children: rest.slice(0, 4).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group border-t-2 border-stone-800 pt-4 no-underline",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-serif text-lg font-bold leading-snug text-stone-900 group-hover:text-stone-600 line-clamp-3",
					children: st.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-3 block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
						story: st,
						size: 24
					})
				})]
			}, st.id))
		})]
	});
}
function CardGrid3({ stories, actions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
		children: stories.slice(0, 6).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group relative overflow-hidden rounded-2xl border border-neutral-200 bg-white no-underline shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-rose-500 via-orange-400 to-amber-300",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative block aspect-[16/9] overflow-hidden bg-neutral-100",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, { category: st.category }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-2 block font-serif text-[18px] font-bold leading-snug text-neutral-950 group-hover:text-rose-700 line-clamp-2",
								children: st.title
							}),
							dekOf(st) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-2 block text-[13px] leading-relaxed text-neutral-600 line-clamp-2",
								children: dekOf(st)
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-3 block",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
									story: st,
									size: 24
								})
							})
						]
					})
				]
			}), actions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute left-3 top-3 z-20",
				children: actions(st)
			}) : null]
		}, st.id))
	});
}
function ChipIndex({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid gap-x-6 gap-y-3 sm:grid-cols-2",
		children: stories.slice(0, 6).map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "border-b border-slate-200 pb-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group flex items-start gap-4 no-underline",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-sm font-bold text-slate-400",
						children: String(i + 1).padStart(2, "0")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-block rounded-full bg-slate-900 px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-wider text-white",
							children: categoryLabel(st.category)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1.5 block line-clamp-2 text-[14px] font-semibold leading-snug text-slate-900 group-hover:text-slate-600",
							children: st.title
						})]
					})
				]
			})
		}, st.id))
	});
}
function VersusBoard({ stories }) {
	const pairs = [];
	for (let i = 0; i < Math.min(stories.length, 4); i += 2) pairs.push([stories[i], stories[i + 1]]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 md:grid-cols-2",
		children: pairs.map(([a, b], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative grid grid-cols-2 gap-1 overflow-hidden rounded-2xl bg-white/10 p-1",
			children: [[a, b].map((st, j) => st ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group relative block aspect-[3/4] overflow-hidden rounded-xl no-underline",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(st),
						alt: "",
						className: "absolute inset-0 h-full w-full object-cover opacity-85 transition group-hover:opacity-100"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-x-0 top-0 h-1 " + (j === 0 ? "bg-blue-400" : "bg-red-400"),
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute inset-x-0 bottom-0 p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black uppercase tracking-widest " + (j === 0 ? "text-blue-300" : "text-red-300"),
							children: j === 0 ? "Side A" : "Side B"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 line-clamp-3 block font-serif text-[15px] font-bold leading-snug text-white",
							children: st.title
						})]
					})
				]
			}, st.id) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}, j)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pointer-events-none absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-amber-400 text-xs font-black text-neutral-900 shadow-xl ring-4 ring-slate-900",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_vs" })
			})]
		}, idx))
	});
}
function HopeWarm({ stories }) {
	const [lead, ...rest] = stories;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
		children: [lead ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: lead.slug },
			className: "group relative col-span-full overflow-hidden rounded-3xl bg-white shadow-md ring-1 ring-orange-100 no-underline transition hover:shadow-xl sm:grid sm:grid-cols-2 lg:col-span-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "relative block aspect-[4/3] overflow-hidden bg-orange-50 sm:aspect-auto sm:min-h-[260px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: storyImage(lead),
					alt: "",
					className: "absolute inset-0 h-full w-full object-cover"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white text-rose-500 shadow",
					"aria-hidden": "true",
					children: "♥"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex flex-col justify-center p-6 sm:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[10px] font-extrabold uppercase tracking-[0.2em] text-rose-600",
						children: "Good news"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2 font-serif text-2xl font-bold leading-snug text-neutral-950 group-hover:text-rose-700 sm:text-3xl",
						children: lead.title
					}),
					dekOf(lead) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-3 line-clamp-3 text-sm leading-relaxed text-neutral-600",
						children: dekOf(lead)
					}) : null
				]
			})]
		}) : null, rest.slice(0, 4).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: "group relative overflow-hidden rounded-3xl bg-white no-underline shadow-md ring-1 ring-orange-100 transition hover:-translate-y-1 hover:shadow-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "relative block aspect-[4/3] overflow-hidden bg-orange-50",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: storyImage(st),
					alt: "",
					className: "absolute inset-0 h-full w-full object-cover"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-rose-500 shadow",
					"aria-hidden": "true",
					children: "♥"
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "block p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-serif text-[17px] font-bold leading-snug text-neutral-950 group-hover:text-rose-700 line-clamp-2",
					children: st.title
				}), dekOf(st) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-2 block text-[13px] text-neutral-600 line-clamp-2",
					children: dekOf(st)
				}) : null]
			})]
		}, st.id))]
	});
}
function JobBoard({ jobs, actions }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
		children: jobs.slice(0, 6).map((j) => {
			const company = String(j.company_name || "Employer");
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "relative",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/jobs/$slug",
					params: { slug: j.slug },
					className: "group flex h-full items-start gap-4 rounded-2xl border border-teal-400/20 bg-gradient-to-br from-white/[0.07] to-transparent p-5 no-underline transition hover:-translate-y-0.5 hover:border-teal-300/50 hover:bg-white/10",
					children: [j.company_logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: String(j.company_logo),
						alt: "",
						loading: "lazy",
						className: "h-14 w-14 shrink-0 rounded-2xl bg-white object-contain p-1.5"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-teal-300 to-emerald-400 text-xl font-black text-teal-950 shadow-lg",
						children: company.slice(0, 1)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex flex-wrap items-center gap-1.5",
								children: [j.is_premium ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-amber-400 px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-neutral-900",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_featured" })
								}) : null, j.employment_type ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-teal-100",
									children: String(j.employment_type)
								}) : null]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-2 line-clamp-2 block font-serif text-[17px] font-bold leading-snug text-white group-hover:text-teal-200",
								children: j.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block truncate text-xs text-teal-100/70",
								children: company
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-3 inline-flex items-center gap-1 text-xs font-bold text-teal-300 group-hover:text-teal-200",
								children: ["View role ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									"aria-hidden": "true",
									children: "→"
								})]
							})
						]
					})]
				}), actions ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute right-3 top-3 z-20",
					children: actions(j)
				}) : null]
			}, j.id);
		})
	});
}
function EventTiles({ events }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
		children: events.slice(0, 6).map((e) => {
			const d = e.startsAt ? new Date(e.startsAt) : null;
			const valid = d && !Number.isNaN(d.getTime());
			const month = valid ? d.toLocaleString("en-GB", { month: "short" }).toUpperCase() : "SOON";
			const day = valid ? String(d.getDate()) : "•";
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/event/$slug",
				params: { slug: e.slug },
				className: "group flex h-full overflow-hidden rounded-2xl bg-white no-underline shadow-sm ring-1 ring-indigo-100 transition hover:-translate-y-1 hover:shadow-xl",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex w-20 shrink-0 flex-col items-center justify-center bg-gradient-to-b from-indigo-600 to-violet-600 py-5 text-white",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-[11px] font-black tracking-widest",
						children: month
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-serif text-4xl font-bold leading-none",
						children: day
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "min-w-0 flex-1 p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex flex-wrap gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase " + (e.isFree ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-900"),
								children: e.isFree ? "Free" : "Paid"
							}), e.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700",
								children: e.category
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-2 line-clamp-2 block font-serif text-[17px] font-bold leading-snug text-neutral-950 group-hover:text-indigo-700",
							children: e.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-2 block truncate text-xs text-neutral-500",
							children: e.locationName || e.city || (e.isOnline ? "Online" : "")
						})
					]
				})]
			}) }, e.id);
		})
	});
}
function FilmStrip({ stories }) {
	const sprocket = "h-2.5 w-2.5 rounded-[2px] bg-[#14110f] ring-1 ring-white/20";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "-mx-2 overflow-x-auto px-2 pb-3 scrollbar-none",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex gap-3",
			children: stories.slice(0, 10).map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group w-72 shrink-0 rounded-md bg-[#0c0a09] p-2.5 no-underline ring-1 ring-amber-500/20 transition hover:ring-amber-400/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex justify-between px-1 pb-2",
						children: [
							0,
							1,
							2,
							3,
							4
						].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: sprocket }, k))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "relative block aspect-video overflow-hidden rounded-sm bg-neutral-900",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover opacity-90 transition group-hover:opacity-100"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "absolute left-2 top-2 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-amber-300",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_fr" }),
								" ",
								String(i + 1).padStart(2, "0")
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "block px-1 pt-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "line-clamp-2 block font-serif text-[16px] font-bold leading-snug text-white group-hover:text-amber-200",
							children: st.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block text-[10px] uppercase tracking-widest text-amber-200/60",
							children: categoryLabel(st.category)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "flex justify-between px-1 pt-3",
						children: [
							0,
							1,
							2,
							3,
							4
						].map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: sprocket }, k))
					})
				]
			}, st.id))
		})
	});
}
function NewspaperColumns({ stories }) {
	const [lead, ...rest] = stories;
	if (!lead) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-8 lg:grid-cols-3 lg:divide-x lg:divide-stone-300",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: lead.slug },
			className: "group lg:col-span-2 lg:pr-8 no-underline",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block border-y-2 border-stone-900 py-1 text-center text-[10px] font-black uppercase tracking-[0.3em] text-stone-700",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_front_page" })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "relative mt-4 block aspect-[16/9] overflow-hidden bg-stone-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(lead),
						alt: "",
						priority: true,
						className: "absolute inset-0 h-full w-full object-cover"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-4 block font-serif text-3xl font-black leading-tight text-stone-950 group-hover:text-stone-600 sm:text-4xl",
					children: lead.title
				}),
				dekOf(lead) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-3 block font-serif text-lg italic text-stone-600 first-letter:float-left first-letter:mr-2 first-letter:text-6xl first-letter:font-black first-letter:leading-[0.8] first-letter:text-stone-900",
					children: dekOf(lead)
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-4 block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
						story: lead,
						size: 26
					})
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-5 lg:pl-8",
			children: rest.slice(0, 5).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "border-b border-stone-300 pb-4 last:border-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/story/$slug",
					params: { slug: st.slug },
					className: "group flex gap-3 no-underline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-[10px] font-black uppercase tracking-widest text-stone-500",
							children: categoryLabel(st.category)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1 block font-serif text-[17px] font-bold leading-snug text-stone-950 group-hover:text-stone-600",
							children: st.title
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative h-16 w-20 shrink-0 overflow-hidden bg-stone-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover"
						})
					})]
				})
			}, st.id))
		})]
	});
}
function MasonryWall({ stories }) {
	const ratios = [
		"aspect-[3/4]",
		"aspect-[4/3]",
		"aspect-square",
		"aspect-[4/5]",
		"aspect-[16/10]",
		"aspect-[3/5]"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "columns-1 gap-4 sm:columns-2 lg:columns-3",
		children: stories.slice(0, 9).map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: "group mb-4 block break-inside-avoid overflow-hidden rounded-2xl bg-white no-underline shadow-sm ring-1 ring-violet-100 transition hover:shadow-xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "relative block overflow-hidden bg-violet-50 " + ratios[i % ratios.length],
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: storyImage(st),
					alt: "",
					className: "absolute inset-0 h-full w-full object-cover"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "block p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, { category: st.category }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-2 block font-serif text-[16px] font-bold leading-snug text-neutral-950 group-hover:text-violet-700 line-clamp-3",
					children: st.title
				})]
			})]
		}, st.id))
	});
}
function SplitFeature({ stories }) {
	const pairs = [];
	for (let i = 0; i < Math.min(stories.length, 4); i += 2) pairs.push([stories[i], stories[i + 1]]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-5",
		children: pairs.map(([a, b], idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid overflow-hidden rounded-2xl md:grid-cols-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: a.slug },
				className: "group relative min-h-[280px] overflow-hidden no-underline md:[clip-path:polygon(0_0,100%_0,90%_100%,0_100%)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(a),
						alt: "",
						className: "absolute inset-0 h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-0 bg-gradient-to-t from-cyan-950/90 via-cyan-900/30 to-transparent",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute inset-x-0 bottom-0 p-6 text-white",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, {
							category: a.category,
							tone: "white"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-2 block font-serif text-2xl font-bold leading-tight",
							children: a.title
						})]
					})
				]
			}), b ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: b.slug },
				className: "group relative flex min-h-[280px] flex-col justify-center overflow-hidden bg-gradient-to-br from-cyan-50 to-blue-50 p-6 pl-8 no-underline md:-ml-[10%] md:pl-[calc(10%+1.5rem)]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, { category: b.category }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-3 font-serif text-2xl font-bold leading-tight text-neutral-950 group-hover:text-cyan-700",
						children: b.title
					}),
					dekOf(b) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-3 line-clamp-3 text-sm text-neutral-600",
						children: dekOf(b)
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
							story: b,
							size: 26
						})
					})
				]
			}) : null]
		}, idx))
	});
}
function AgendaList({ stories }) {
	const groups = /* @__PURE__ */ new Map();
	for (const st of stories.slice(0, 10)) {
		const raw = st.publishedAt || st.publishedOn || "";
		const d = raw ? new Date(raw) : null;
		const key = d && !Number.isNaN(d.getTime()) ? d.toLocaleDateString("en-GB", {
			weekday: "long",
			day: "numeric",
			month: "long"
		}) : "Latest";
		groups.set(key, [...groups.get(key) || [], st]);
	}
	const clock = (raw) => {
		const d = raw ? new Date(raw) : null;
		return d && !Number.isNaN(d.getTime()) ? d.toLocaleTimeString("en-GB", {
			hour: "2-digit",
			minute: "2-digit"
		}) : "";
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-7",
		children: [...groups.entries()].map(([day, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mb-3 flex items-center gap-3 font-serif text-lg font-bold text-blue-800",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: day }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "h-px flex-1 bg-blue-200",
				"aria-hidden": "true"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: list.map((st) => {
				const raw = st.publishedAt || st.publishedOn || "";
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/story/$slug",
					params: { slug: st.slug },
					className: "group grid grid-cols-[64px_40px_1fr] items-center gap-3 rounded-xl bg-white p-2.5 no-underline shadow-sm ring-1 ring-blue-100 transition hover:ring-blue-400",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-xs font-bold tabular-nums text-blue-700",
							children: clock(raw) || "—"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "relative h-10 w-10 overflow-hidden rounded-lg bg-blue-50",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
								src: storyImage(st),
								alt: "",
								className: "absolute inset-0 h-full w-full object-cover"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "block truncate font-semibold text-neutral-900 group-hover:text-blue-700",
								children: st.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] font-bold uppercase tracking-wide text-blue-600/80",
								children: categoryLabel(st.category)
							})]
						})
					]
				}) }, st.id);
			})
		})] }, day))
	});
}
function RankingTable({ stories }) {
	const max = Math.max(1, ...stories.slice(0, 10).map((s) => Number(s.views || 0)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "overflow-x-auto rounded-2xl border border-rose-100",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
			className: "w-full min-w-[560px] text-left text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
				className: "bg-rose-50 text-[10px] font-black uppercase tracking-widest text-rose-800",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3",
						children: "#"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_story" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "hidden px-4 py-3 sm:table-cell",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_section" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_reads_2" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
						className: "px-4 py-3 text-right",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_shares" })
					})
				] })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
				className: "divide-y divide-rose-50",
				children: stories.slice(0, 10).map((st, i) => {
					const views = Number(st.views || 0);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "transition hover:bg-rose-50/60",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 font-serif text-xl font-black text-rose-500",
								children: i + 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/story/$slug",
									params: { slug: st.slug },
									className: "flex items-center gap-3 font-semibold text-neutral-900 no-underline hover:text-rose-700",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "relative h-10 w-14 shrink-0 overflow-hidden rounded-md bg-rose-50",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
											src: storyImage(st),
											alt: "",
											className: "absolute inset-0 h-full w-full object-cover"
										})
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "line-clamp-2",
										children: st.title
									})]
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "hidden px-4 py-3 text-xs text-neutral-500 sm:table-cell",
								children: categoryLabel(st.category)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-4 py-3 text-right font-mono tabular-nums text-neutral-800",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block",
									children: views.toLocaleString()
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-1 ml-auto block h-1 w-16 overflow-hidden rounded-full bg-rose-100",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block h-full rounded-full bg-rose-500",
										style: { width: Math.max(6, Math.round(views / max * 100)) + "%" }
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-4 py-3 text-right font-mono tabular-nums text-neutral-800",
								children: Number(st.shares || 0).toLocaleString()
							})
						]
					}, st.id);
				})
			})]
		})
	});
}
function StoryDeck({ stories }) {
	const deck = stories.slice(0, 4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "relative mx-auto h-[380px] max-w-xl sm:h-[420px]",
		children: deck.map((st, i) => {
			const rot = [
				0,
				-3,
				3,
				-6
			][i] || 0;
			const z = 40 - i;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				style: {
					transform: `rotate(${rot}deg) translateY(${i * 14}px)`,
					zIndex: z
				},
				className: "group absolute inset-x-4 top-0 block overflow-hidden rounded-3xl bg-white no-underline shadow-xl ring-1 ring-neutral-200 transition duration-300 hover:-translate-y-2 sm:inset-x-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "relative block aspect-[16/9] overflow-hidden bg-neutral-200",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(st),
						alt: "",
						className: "absolute inset-0 h-full w-full object-cover"
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "block p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, { category: st.category }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2 block font-serif text-xl font-bold leading-snug text-neutral-950 group-hover:text-neutral-600 line-clamp-2",
						children: st.title
					})]
				})]
			}, st.id);
		})
	});
}
function QuoteWall({ stories }) {
	const tones = [
		"from-fuchsia-500 to-rose-500",
		"from-amber-400 to-orange-500",
		"from-violet-500 to-indigo-600",
		"from-emerald-500 to-teal-600",
		"from-sky-500 to-blue-600",
		"from-pink-500 to-fuchsia-600"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
		children: stories.slice(0, 6).map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: `group relative flex min-h-[200px] flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br ${tones[i % tones.length]} p-6 text-white no-underline shadow-lg transition hover:-translate-y-1 hover:shadow-2xl`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-serif text-7xl leading-none opacity-40",
					"aria-hidden": "true",
					children: "“"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-serif text-lg font-semibold leading-snug line-clamp-4",
					children: st.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-4 text-[11px] font-bold uppercase tracking-widest text-white/80",
					children: categoryLabel(st.category)
				})
			]
		}, st.id))
	});
}
function LocalBoard({ stories }) {
	const places = /* @__PURE__ */ new Map();
	for (const st of stories.slice(0, 12)) {
		const place = categoryLabel(st.category) || "Kenya";
		places.set(place, [...places.get(place) || [], st]);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 md:grid-cols-2",
		children: [...places.entries()].slice(0, 4).map(([place, list]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-emerald-100",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-[16/7] overflow-hidden bg-emerald-100",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
						src: storyImage(list[0]),
						alt: "",
						className: "absolute inset-0 h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute inset-0 bg-gradient-to-t from-black/70 to-transparent",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "absolute bottom-3 left-4 flex items-center gap-2 text-sm font-black uppercase tracking-wider text-white",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								"aria-hidden": "true",
								children: "📍"
							}),
							" ",
							place
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-1 p-3",
				children: list.slice(0, 3).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/story/$slug",
					params: { slug: st.slug },
					className: "block rounded-lg px-3 py-2 text-sm font-medium text-neutral-800 no-underline hover:bg-emerald-50 hover:text-emerald-800",
					children: st.title
				}) }, st.id))
			})]
		}, place))
	});
}
function StatTiles({ stories }) {
	const top = stories.slice(0, 4);
	const max = Math.max(1, ...top.map((s) => Number(s.views || 0)));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
		children: top.map((st, i) => {
			const views = Number(st.views || 0);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: "group relative overflow-hidden rounded-2xl border border-lime-400/20 bg-zinc-950 p-5 no-underline transition hover:border-lime-300/60",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute -right-6 -top-6 h-24 w-24 rounded-full bg-lime-300/10 blur-xl",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-mono text-4xl font-black tabular-nums text-lime-300",
						children: views.toLocaleString()
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mt-1 block text-[10px] font-bold uppercase tracking-widest text-lime-200/60",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homelayouts_reads_3" }), i + 1]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-3 block h-1.5 overflow-hidden rounded-full bg-white/10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block h-full rounded-full bg-gradient-to-r from-lime-300 to-emerald-400",
							style: { width: Math.max(8, Math.round(views / max * 100)) + "%" }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-4 line-clamp-3 block text-sm font-semibold leading-snug text-white group-hover:text-lime-200",
						children: st.title
					})
				]
			}, st.id);
		})
	});
}
function PolaroidWall({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap justify-center gap-8 py-3",
		children: stories.slice(0, 6).map((st, i) => {
			const rot = [
				"-rotate-2",
				"rotate-1",
				"-rotate-1",
				"rotate-2",
				"-rotate-3",
				"rotate-3"
			][i % 6];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/story/$slug",
				params: { slug: st.slug },
				className: `group relative block w-60 rounded-sm bg-white p-3 pb-12 shadow-lg ring-1 ring-stone-200 no-underline transition duration-300 hover:rotate-0 hover:shadow-2xl ${rot}`,
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute -top-3 left-1/2 h-6 w-20 -translate-x-1/2 rotate-2 bg-amber-200/80 shadow-sm",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative block aspect-square overflow-hidden bg-stone-200",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-3 block px-1 font-serif text-[15px] italic leading-snug text-stone-800 line-clamp-2 group-hover:text-amber-800",
						children: st.title
					})
				]
			}, st.id);
		})
	});
}
function HeadlineMarquee({ stories }) {
	const row = stories.slice(0, 8);
	const rows = [row, [...row].reverse()];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3 overflow-hidden",
		children: [rows.map((list, r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "overflow-hidden rounded-2xl bg-white/10 py-3",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex w-max gap-6 pr-6 " + (r === 0 ? "animate-[marquee_60s_linear_infinite]" : "animate-[marquee-reverse_60s_linear_infinite]"),
				children: [...list, ...list].map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/story/$slug",
					params: { slug: st.slug },
					className: "inline-flex shrink-0 items-center gap-3 rounded-full bg-white/10 py-1.5 pl-1.5 pr-4 font-serif text-base font-bold text-white no-underline ring-1 ring-white/20 hover:bg-white/20",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-white/20",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
							src: storyImage(st),
							alt: "",
							className: "absolute inset-0 h-full w-full object-cover"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "whitespace-nowrap",
						children: st.title
					})]
				}, `${st.id}-${r}-${i}`))
			})
		}, r)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `
        @keyframes marquee-reverse {
          0% { transform: translateX(-50%); }
          100% { transform: translateX(0); }
        }
      ` })]
	});
}
function FeedRows({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "divide-y divide-neutral-200 overflow-hidden rounded-2xl border border-neutral-200 bg-white",
		children: stories.slice(0, 6).map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryFeedCard, { story: st }, st.id))
	});
}
function GalleryMosaic({ stories }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4",
		children: stories.slice(0, 8).map((st, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/story/$slug",
			params: { slug: st.slug },
			className: "group relative aspect-square overflow-hidden rounded-2xl bg-neutral-800 no-underline " + (i === 0 ? "col-span-2 row-span-2 lg:col-span-2" : ""),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
					src: storyImage(st),
					alt: "",
					className: "absolute inset-0 h-full w-full object-cover opacity-90 transition duration-700 group-hover:opacity-100"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "absolute inset-x-0 bottom-0 p-3 sm:p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-serif font-bold leading-snug text-white " + (i === 0 ? "text-xl sm:text-2xl" : "text-[13px] sm:text-[15px] line-clamp-3"),
						children: st.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-1 block text-[10px] font-semibold uppercase tracking-widest text-cyan-200/80",
						children: categoryLabel(st.category)
					})]
				})
			]
		}, st.id))
	});
}
//#endregion
//#region src/components/homepage-editorial-sections.tsx
/**
* Admin-configured homepage sections. Each section picks its own premium layout
* from its topic and the admin layout setting, and never repeats the layout above it.
*/
function exploreHref(sec) {
	const slug = String(sec.slug || "");
	if (slug.includes("entertainment") || slug.includes("celebrity") || slug.includes("culture")) return { to: "/entertainment" };
	if (slug.includes("job") || slug.includes("career")) return { to: "/jobs" };
	if (slug.includes("hope") || slug.includes("human") || slug.includes("inspire") || slug.includes("good-news")) return { to: "/hope" };
	if (slug.includes("community") || slug.includes("local")) return {
		to: "/section/$category",
		params: { category: "local" }
	};
	if (slug.includes("business") || slug.includes("money") || slug.includes("market") || slug.includes("entrepren")) return {
		to: "/section/$category",
		params: { category: "business" }
	};
	if (slug.includes("tech") || slug.includes("innovation")) return {
		to: "/section/$category",
		params: { category: "technology" }
	};
	const cat = sec.stories?.[0]?.category;
	if (cat) return {
		to: "/section/$category",
		params: { category: String(cat) }
	};
	return { to: "/discover" };
}
function HomepageEditorialSections({ limitSections = 36, className = "", excludeIds = [], topics = [], onShownIds, hiddenKeys = [] }) {
	const [sections, setSections] = (0, import_react.useState)([]);
	const [rules, setRules] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getHomepageRulesFn().then((r) => {
			if (!cancelled && r && typeof r === "object") setRules(r);
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getHomepageEditorialSectionsFn({ data: { limitSections } }).then((rows) => {
			if (!cancelled && Array.isArray(rows)) setSections(rows);
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [limitSections]);
	const excludeKey = excludeIds.join("|");
	const topicKey = topics.join("|");
	const hiddenKey = hiddenKeys.join("|");
	const shown = (0, import_react.useMemo)(() => {
		const hidden = new Set(hiddenKey ? hiddenKey.split("|") : []);
		const visible = sections.filter((sec) => !(hidden.has(`ed:${sec.slug}`) && rules[sec.slug || ""]?.hideable !== false));
		const deduped = dedupeSections(visible, new Set(excludeKey ? excludeKey.split("|") : []), rules);
		const ordered = orderSections(deduped, topicKey ? topicKey.split("|") : [], rules);
		return applyPositions(ordered, rules);
	}, [
		sections,
		excludeKey,
		topicKey,
		hiddenKey,
		rules
	]);
	const shownKey = shown.map((sec) => (sec.stories || []).map((s) => s.id).join(",")).join("|");
	(0, import_react.useEffect)(() => {
		if (!onShownIds) return;
		onShownIds(shown.flatMap((sec) => (sec.stories || []).map((s) => String(s.id))));
	}, [shownKey]);
	if (!shown.length) return null;
	const used = [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "space-y-10 " + className,
		children: shown.map((sec, idx) => {
			const stories = sec.stories || [];
			if (!stories.length) return null;
			const choice = pickLayout(sec, idx, used, stories);
			used.push(choice.variant);
			const href = exploreHref(sec);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				id: `ed-${sec.slug}`,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
					variant: choice.variant,
					eyebrow: sec.groupKey || "Discovery",
					title: sec.title,
					description: sec.description || void 0,
					href: href.to,
					params: href.params,
					children: renderLayout(choice.variant, stories, sec)
				})
			}, sec.id || sec.slug);
		})
	});
}
var FALLBACK_ORDER = [
	"cards",
	"bento",
	"carousel",
	"spotlight",
	"chips",
	"stacked",
	"timeline",
	"opinion",
	"ticker",
	"reel",
	"versus",
	"hope",
	"podium",
	"filmstrip",
	"newspaper",
	"masonry",
	"split",
	"agenda",
	"ranking",
	"deck",
	"quotes",
	"local",
	"stats",
	"polaroid",
	"marquee",
	"feed",
	"gallery"
];
/** Pick a premium layout from the section's topic first, then the admin layout, then rotate. */
function pickLayout(sec, idx, used, stories = []) {
	const slug = String(sec.slug || "").toLowerCase();
	const layout = String(sec.layout || "");
	let v = null;
	if (/film|movie|cinema|series|show/.test(slug)) v = "filmstrip";
	else if (/photo|gallery|lifestyle|fashion|travel/.test(slug)) v = "polaroid";
	else if (/agenda|calendar|schedule|week/.test(slug)) v = "agenda";
	else if (/ranking|leaderboard|table|league|standings/.test(slug)) v = "ranking";
	else if (/newspaper|front-page|headline|broadsheet/.test(slug)) v = "newspaper";
	else if (/breaking|alert|live-now|just-in/.test(slug)) v = "marquee";
	else if (/stats|numbers|data|insight/.test(slug)) v = "stats";
	else if (/quote|say|speech/.test(slug)) v = "quotes";
	else if (/local|county|neighbour|neighbor|grassroots/.test(slug)) v = "local";
	else if (/entertain|celebrit|culture|music|movie|video|film/.test(slug)) v = "reel";
	else if (/elect|politic|debate|vote|campaign/.test(slug)) v = "versus";
	else if (/opinion|column|editorial|analysis|voices/.test(slug)) v = "opinion";
	else if (/hope|inspir|good-news|human/.test(slug)) v = "hope";
	else if (/job|career|employ|vacan/.test(slug)) v = "stacked";
	else if (/event|tender|meetup/.test(slug)) v = "events";
	else if (/most-read|most-shared|trending|popular|talking|top/.test(slug)) v = "podium";
	else if (/develop|pulse|live|breaking|latest|update/.test(slug)) v = "timeline";
	else if (/business|money|market|econom|entrepren/.test(slug)) v = "stacked";
	else if (/community|local|county|city/.test(slug)) v = "chips";
	else if (layout === "lead" || layout === "spotlight") v = "spotlight";
	else if (layout === "grid") v = "bento";
	else if (layout === "multimedia") v = "carousel";
	else if (layout === "compact") v = "ticker";
	else if (layout === "list") v = "cards";
	if (!v) v = FALLBACK_ORDER[idx % FALLBACK_ORDER.length];
	if (v === "reel" && stories.length < 3) v = "carousel";
	if (used[used.length - 1] === v) v = FALLBACK_ORDER.find((x) => x !== v && x !== used[used.length - 1]) || v;
	return { variant: v };
}
function renderLayout(variant, stories, sec) {
	switch (variant) {
		case "spotlight": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotlightMosaic, { stories });
		case "bento": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MagazineBento, { stories });
		case "carousel": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarouselRail, { stories });
		case "reel": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReelStrip, { stories });
		case "ticker": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TickerBoard, { stories });
		case "podium": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PodiumLeaderboard, { stories });
		case "timeline": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TimelineFeed, { stories });
		case "stacked": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StackedFeature, { stories });
		case "opinion": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuoteOpinion, { stories });
		case "chips": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipIndex, { stories });
		case "versus": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VersusBoard, { stories });
		case "hope": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeWarm, { stories });
		case "events": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventTiles, { events: stories });
		case "filmstrip": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilmStrip, { stories });
		case "newspaper": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewspaperColumns, { stories });
		case "masonry": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MasonryWall, { stories });
		case "split": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SplitFeature, { stories });
		case "agenda": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AgendaList, { stories });
		case "ranking": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RankingTable, { stories });
		case "deck": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryDeck, { stories });
		case "quotes": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuoteWall, { stories });
		case "local": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalBoard, { stories });
		case "stats": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTiles, { stories });
		case "polaroid": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PolaroidWall, { stories });
		case "marquee": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadlineMarquee, { stories });
		case "feed": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeedRows, { stories });
		case "gallery": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GalleryMosaic, { stories });
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardGrid3, { stories });
	}
}
//#endregion
//#region src/lib/news/recipe-order.ts
/** Recipe interest values as stored in interests.ts ("recipe:<value>"). */
function recipeMatches(r, value) {
	const cuisine = String(r.cuisine || "").toLowerCase();
	const course = String(r.course || "").toLowerCase();
	const text = `${r.title || ""} ${r.dek || ""}`.toLowerCase();
	const time = typeof r.totalTimeMin === "number" ? r.totalTimeMin : null;
	switch (value) {
		case "kenyan": return cuisine.includes("kenya") || cuisine.includes("east african");
		case "breakfast": return course.includes("breakfast");
		case "drinks": return course.includes("drink") || course.includes("beverage");
		case "baking": return course.includes("bak") || course.includes("dessert");
		case "quick-meals": return time !== null && time > 0 && time <= 30;
		case "vegetarian": return text.includes("vegetarian") || text.includes("veggie") || text.includes("vegan");
		default: return false;
	}
}
function preferRecipes(items, interestValues) {
	if (!interestValues.length) return [...items];
	const matches = (r) => interestValues.some((v) => recipeMatches(r, v));
	return [...items.filter(matches), ...items.filter((r) => !matches(r))];
}
//#endregion
//#region src/components/home-recipes-strip.tsx
/**
* Homepage recipe strip — yummy recipe cards pulled live from the kitchen.
* Round-robin rotation happens on the server; renders nothing when empty.
*/
function HomeRecipesStrip({ preferred = [] } = {}) {
	const [items, setItems] = (0, import_react.useState)([]);
	const [cats, setCats] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getHomeRecipesFn().then((rows) => {
			if (!cancelled && Array.isArray(rows)) setItems(rows);
		}).catch(() => null);
		listRecipeCategoriesFn().then((rows) => {
			if (!cancelled && Array.isArray(rows)) setCats(rows.filter((c) => c.enabled !== false).map((c) => ({
				slug: String(c.slug),
				label: String(c.label)
			})));
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, []);
	if (!items.length && !cats.length) return null;
	const shown = preferRecipes(items, preferred);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "home-recipes-title",
		className: "mb-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-4 flex flex-wrap items-end justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[10px] font-bold uppercase tracking-[0.2em] text-orange-700",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homerecipesstrip_ledgerline_kitchen" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					id: "home-recipes-title",
					className: "font-serif text-xl font-bold tracking-tight text-[#0a0a0a] sm:text-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homerecipesstrip_yummy_recipes_to_cook_today" }), " "]
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/recipes",
					className: "text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homerecipesstrip_all_recipes" }), " "]
				})]
			}),
			cats.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none",
				children: cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/recipes",
					className: "shrink-0 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-1.5 text-xs font-semibold text-orange-900 no-underline transition hover:bg-orange-100",
					children: c.label
				}, c.slug))
			}) : null,
			shown.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4",
				children: shown.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/story/$slug",
					params: { slug: r.slug },
					className: "group overflow-hidden rounded-2xl border border-orange-100 bg-white no-underline shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative aspect-[4/3] overflow-hidden bg-amber-50",
						children: [r.imageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OptimizedImage, {
							src: r.imageUrl,
							alt: `${r.title} — recipe photo`,
							width: 480,
							height: 360,
							className: "h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-200 via-orange-100 to-rose-200 font-serif text-4xl font-bold text-orange-500/80",
							children: (r.title || "·").slice(0, 1)
						}), r.totalTimeMin ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-bold text-orange-900 shadow-sm",
							children: [
								"⏱ ",
								r.totalTimeMin,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "homerecipesstrip_min" }),
								" "
							]
						}) : null]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "p-3 sm:p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-semibold uppercase tracking-wide text-orange-800/70",
								children: [r.difficulty, r.cuisine || r.course].filter(Boolean).join(" · ")
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 font-serif text-[15px] font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-orange-900",
								children: r.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-2 text-[11px] font-medium text-slate-400",
								children: [r.authorName, r.likes ? ` · ♥ ${r.likes}` : ""]
							})
						]
					})]
				}, r.id))
			}) : null
		]
	});
}
//#endregion
//#region src/components/events-discovery.tsx
/**
* EventsHub discovery section for the homepage. It shows what the rules in
* event-discovery.ts decided: a hero, then rails. Every label is a real measured fact, so
* the section reads as trustworthy as well as lively.
*/
var AVAIL_TONE = {
	free: "bg-emerald-600 text-white",
	available: "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200",
	limited: "bg-amber-400 text-slate-950",
	sold_out: "bg-slate-800 text-white"
};
var TZ = "Africa/Nairobi";
var BADGE_TONE = {
	editorsPicks: "bg-amber-400 text-slate-950",
	trending: "bg-emerald-500 text-white",
	almostSoldOut: "bg-rose-600 text-white",
	mostBooked: "bg-indigo-600 text-white",
	mostViewed: "bg-sky-600 text-white",
	nearYou: "bg-violet-600 text-white"
};
function dateParts(iso) {
	const d = new Date(iso);
	return {
		day: new Intl.DateTimeFormat("en-KE", {
			day: "numeric",
			timeZone: TZ
		}).format(d),
		month: new Intl.DateTimeFormat("en-KE", {
			month: "short",
			timeZone: TZ
		}).format(d).toUpperCase(),
		when: new Intl.DateTimeFormat("en-KE", {
			weekday: "short",
			day: "numeric",
			month: "short",
			hour: "numeric",
			minute: "2-digit",
			timeZone: TZ
		}).format(d)
	};
}
function Pills({ badges, max = 2 }) {
	if (!badges.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-1.5",
		children: badges.slice(0, max).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "rounded-full px-2.5 py-1 text-[11px] font-bold leading-none shadow-sm " + (BADGE_TONE[b.kind] || "bg-slate-800 text-white"),
			children: b.label
		}, b.kind + b.label))
	});
}
function Cover({ src, title, className }) {
	if (src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt: title,
		loading: "lazy",
		className: className + " object-cover"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: className + " flex items-center justify-center bg-gradient-to-br from-indigo-600 via-violet-600 to-rose-500",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-serif text-4xl font-bold text-white/90",
			"aria-hidden": true,
			children: title.charAt(0).toUpperCase()
		})
	});
}
function Hero({ card }) {
	const e = card.event;
	const d = dateParts(e.startsAt);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/event/$slug",
		params: { slug: e.slug },
		className: "group relative block min-h-[320px] overflow-hidden rounded-3xl bg-slate-900 text-white no-underline shadow-xl sm:min-h-[380px]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cover, {
				src: e.coverImage,
				title: e.title,
				className: "absolute inset-0 h-full w-full transition duration-700 group-hover:scale-[1.03]"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/55 to-slate-900/10",
				"aria-hidden": true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute left-5 top-5 flex flex-col items-center rounded-2xl bg-white px-3 py-2 text-center text-slate-900 shadow-lg",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[10px] font-bold tracking-widest text-rose-600",
					children: d.month
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-serif text-2xl font-bold leading-none",
					children: d.day
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-x-0 bottom-0 p-5 sm:p-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mb-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pills, {
							badges: card.badges,
							max: 3
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-widest text-amber-300",
						children: e.category || "Featured event"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mt-1 max-w-2xl font-serif text-3xl font-bold leading-tight sm:text-4xl",
						children: e.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-slate-200",
						children: [d.when, e.locationName || e.city ? ` · ${e.locationName || e.city}` : e.isOnline ? " · Online" : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900 transition group-hover:bg-amber-300",
							children: formatPrice(e) === "Free" ? "Register free" : `Get tickets · ${formatPrice(e)}`
						}), e.organizerName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-slate-300",
							children: ["by ", e.organizerName]
						}) : null]
					})
				]
			})
		]
	});
}
function EventCard({ card }) {
	const e = card.event;
	const d = dateParts(e.startsAt);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/event/$slug",
		params: { slug: e.slug },
		hash: "book",
		className: "group flex w-72 shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 no-underline transition hover:-translate-y-0.5 hover:shadow-lg sm:w-80",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-[16/10] overflow-hidden bg-slate-100",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cover, {
				src: e.coverImage,
				title: e.title,
				className: "h-full w-full transition duration-500 group-hover:scale-105"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute left-3 top-3 rounded-xl bg-white/95 px-2.5 py-1 text-center shadow",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-[10px] font-bold tracking-wider text-rose-600",
					children: d.month
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-serif text-lg font-bold leading-none text-slate-900",
					children: d.day
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-1 flex-col gap-2 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pills, { badges: card.badges }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
					className: "line-clamp-2 font-serif text-lg font-bold leading-snug text-slate-900 group-hover:text-indigo-700",
					children: e.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "line-clamp-1 text-xs text-slate-500",
					children: [d.when, e.locationName || e.city ? ` · ${e.locationName || e.city}` : e.isOnline ? " · Online" : ""]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-auto flex flex-wrap items-center justify-between gap-2 pt-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-bold text-slate-900",
						children: formatPrice(e)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full px-2 py-0.5 text-[11px] font-bold " + AVAIL_TONE[availabilityLabel(e).tone],
						children: availabilityLabel(e).label
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2 pt-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-lg border border-slate-200 px-3 py-2 text-center text-xs font-semibold text-slate-800 group-hover:border-indigo-400",
						children: "View details"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-lg bg-indigo-600 px-3 py-2 text-center text-xs font-bold text-white group-hover:bg-indigo-700",
						children: availabilityLabel(e).tone === "sold_out" ? "Sold out" : "Book tickets"
					})]
				})
			]
		})]
	});
}
function RailView({ rail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex items-end justify-between gap-3 px-1",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-serif text-2xl font-bold text-slate-900",
				children: rail.title
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 max-w-2xl text-sm text-slate-500",
				children: rail.blurb
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "hidden text-xs font-semibold text-slate-400 sm:block",
				children: "Swipe →"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4 sm:mx-0 sm:px-0",
			children: rail.cards.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventCard, { card: c }, c.event.id))
		})]
	});
}
function EventsDiscovery({ discovery, counties }) {
	if (!discovery.hero && !discovery.rails.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "events-discovery-heading",
		className: "relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-widest text-rose-600",
						children: "EventsHub"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "events-discovery-heading",
						className: "mt-1 font-serif text-3xl font-bold text-slate-900 sm:text-4xl",
						children: "Find your next event"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-2xl text-sm text-slate-600",
						children: "Trending, selling fast and popular near you. Every label is based on real bookings and views."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/events",
					className: "rounded-full border border-slate-300 px-4 py-2 text-sm font-bold text-slate-800 no-underline hover:border-indigo-500 hover:text-indigo-700",
					children: "Browse all events"
				})]
			}),
			discovery.hero ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, { card: discovery.hero })
			}) : null,
			discovery.rails.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RailView, { rail: r }, r.key)),
			!counties.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-5 text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-serif text-xl font-bold",
					children: "Events popular where you live"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-violet-100",
					children: "Choose your county and we will show what is trending near you."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => window.dispatchEvent(new Event(OPEN_PERSONALIZE_EVENT)),
					className: "rounded-full bg-white px-4 py-2 text-sm font-bold text-violet-800",
					children: "Choose your county"
				})]
			}) : null
		]
	});
}
//#endregion
//#region src/components/save-job-button.tsx
/** Save or unsave one job on a card. Shown only to signed-in readers (the parent decides). */
function SaveJobButton({ jobId, saved, onToggle }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		"aria-pressed": saved,
		"aria-label": saved ? "Remove this job from saved jobs" : "Save this job",
		onClick: (e) => {
			e.preventDefault();
			e.stopPropagation();
			onToggle(jobId, !saved);
		},
		className: "rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm " + (saved ? "bg-emerald-600 text-white" : "bg-white/95 text-neutral-900 hover:bg-rose-700 hover:text-white"),
		children: saved ? "Saved" : "Save"
	});
}
//#endregion
//#region src/components/home-live-blocks.tsx
/**
* Live homepage bands: real jobs and events, each in its own premium layout.
*
* Decision 1 (personalised ranking): the full job and event records are loaded as
* before, then ordered by the server's interest-based ranking. Matched listings come
* first and are counted in a caption; general listings fill the rest, so the band is
* never empty while listings exist. Each band keeps its link to all jobs or all events.
*/
/** Orders full records by the ranked ids; unranked records follow in their original order. */
function orderByRanking(full, rankedIds) {
	const byId = new Map(full.map((x) => [String(x.id), x]));
	const ordered = rankedIds.map((id) => byId.get(id)).filter((x) => !!x);
	const rest = full.filter((x) => !rankedIds.includes(String(x.id)));
	return {
		items: [...ordered, ...rest],
		matchedIds: /* @__PURE__ */ new Set()
	};
}
/** Caption that tells the reader how many listings were matched. Never claims a match that did not happen. */
function matchCaption(matched, shown, what, basis) {
	if (!shown) return "";
	if (matched === 0) return `Latest ${what}. Choose ${basis} to see matches.`;
	return `${matched} of ${shown} ${what} match ${basis}. Other listings are general.`;
}
function HomeJobsBand({ careerInterests = [], counties = [], skills = [], employment = [], experience = [] } = {}) {
	const [jobs, setJobs] = (0, import_react.useState)([]);
	const [matched, setMatched] = (0, import_react.useState)(0);
	const { user, isPending } = useCurrentUserState();
	const [savedIds, setSavedIds] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	(0, import_react.useEffect)(() => {
		if (isPending || !user) {
			setSavedIds(/* @__PURE__ */ new Set());
			return;
		}
		let cancelled = false;
		getSavedJobsFn().then((r) => {
			if (!cancelled && Array.isArray(r?.ids)) setSavedIds(new Set(r.ids.map(String)));
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [user?.id, isPending]);
	const toggleSaved = (jobId, saved) => {
		toggleJobSaveFn({ data: {
			jobId,
			saved
		} }).then(() => setSavedIds((prev) => {
			const next = new Set(prev);
			if (saved) next.add(jobId);
			else next.delete(jobId);
			return next;
		})).catch(() => null);
	};
	const key = `${careerInterests.join("|")}#${counties.join("|")}#${skills.join("|")}#${employment.join("|")}#${experience.join("|")}`;
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		Promise.all([listPublicJobsBrandedFn({ data: { limit: 40 } }).catch(() => []), listRankedJobsFn({ data: {
			careerInterests,
			counties,
			skills,
			employment,
			experience,
			interestWords: [],
			limit: 12
		} }).catch(() => [])]).then(([full, ranked]) => {
			if (cancelled) return;
			const all = Array.isArray(full) ? full : [];
			const rows = Array.isArray(ranked) ? ranked : [];
			const { items } = orderByRanking(all, rows.map((r) => String(r.item.id)));
			const matchedSet = new Set(rows.filter((r) => r.matched).map((r) => String(r.item.id)));
			setMatched(items.filter((j) => matchedSet.has(String(j.id))).length);
			setJobs(items.slice(0, 6));
		});
		return () => {
			cancelled = true;
		};
	}, [key]);
	if (!jobs.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Band, {
		soft: true,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionFrame, {
			variant: "jobs",
			eyebrow: "CareerBridge",
			title: "Jobs worth applying for",
			description: "Fresh openings from verified employers.",
			href: "/jobs",
			linkLabel: "Browse all jobs",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-xs font-semibold text-neutral-600",
				"aria-live": "polite",
				children: matchCaption(matched, jobs.length, "jobs", "your career interests, skills, location or job preferences")
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobBoard, {
				jobs,
				actions: user ? (job) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SaveJobButton, {
					jobId: String(job.id),
					saved: savedIds.has(String(job.id)),
					onToggle: toggleSaved
				}) : void 0
			})]
		})
	});
}
function HomeEventsBand({ counties = [] } = {}) {
	const [discovery, setDiscovery] = (0, import_react.useState)(null);
	const key = counties.join("|");
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		getEventDiscoveryFn({ data: { counties } }).then((d) => {
			if (!cancelled) setDiscovery(d && typeof d === "object" ? d : {
				hero: null,
				rails: []
			});
		}).catch(() => {
			if (!cancelled) setDiscovery({
				hero: null,
				rails: []
			});
		});
		return () => {
			cancelled = true;
		};
	}, [key]);
	if (!discovery || !discovery.hero && !discovery.rails?.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Band, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EventsDiscovery, {
		discovery,
		counties
	}) });
}
//#endregion
//#region src/components/home-breaking-hero.tsx
/**
* Homepage hero block. Shows admin-posted BREAKING news (rotating headlines) when there
* is any; otherwise a daily briefing banner. Renders the same on server and first client
* paint, and fills in the live parts after mount.
*/
function Headline({ item, className }) {
	if (item.href && item.href.startsWith("/")) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: item.href,
		className: className + " no-underline hover:underline decoration-white/50 underline-offset-4",
		children: item.title
	});
	if (item.href) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: item.href,
		rel: "noopener noreferrer",
		className: className + " no-underline hover:underline decoration-white/50 underline-offset-4",
		children: item.title
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className,
		children: item.title
	});
}
function HomeBreakingHero() {
	const [items, setItems] = (0, import_react.useState)([]);
	const [enabled, setEnabled] = (0, import_react.useState)(false);
	const [i, setI] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		publicBreakingFn().then((r) => {
			if (cancelled) return;
			setEnabled(Boolean(r?.enabled));
			setItems(Array.isArray(r?.items) ? r.items : []);
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, []);
	(0, import_react.useEffect)(() => {
		if (items.length < 2) return;
		const t = window.setInterval(() => setI((x) => (x + 1) % items.length), 5e3);
		return () => window.clearInterval(t);
	}, [items.length]);
	const breaking = enabled && items.length > 0;
	const cur = breaking ? items[i % items.length] : null;
	if (breaking && cur) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-label": "Breaking news",
		className: "relative overflow-hidden rounded-3xl bg-gradient-to-br from-rose-700 via-red-600 to-orange-500 p-6 text-white shadow-2xl sm:p-9",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-3xl",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-[11px] font-black uppercase tracking-[0.2em] text-red-700 shadow",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "relative flex h-2.5 w-2.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex h-2.5 w-2.5 rounded-full bg-red-600" })]
					}), "Live · Breaking"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "text-xs font-semibold text-white/80" })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative mt-5 min-h-[5.5rem] animate-[fadeUp_0.6s_ease-out]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Headline, {
					item: cur,
					className: "block font-serif text-2xl font-bold leading-tight sm:text-4xl lg:text-5xl"
				})
			}, cur.id),
			items.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative mt-5 flex items-center gap-2",
				children: items.map((it, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": `Show breaking story ${idx + 1}`,
					onClick: () => setI(idx),
					className: "h-1.5 rounded-full transition-all " + (idx === i % items.length ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70")
				}, it.id))
			}) : null
		]
	});
	return null;
}
//#endregion
//#region src/components/breaking-masthead.tsx
/**
* Top strip of the homepage. It shows only breaking news, as a scrolling band
* of headlines with a thumbnail each. With no breaking news (or while loading)
* it shows just the date.
*/
function BreakingMasthead({ today }) {
	const [items, setItems] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let alive = true;
		publicBreakingFn().then((res) => {
			if (!alive) return;
			setItems(res.enabled ? (res.items || []).filter((i) => i.title && i.title.trim()) : []);
		}).catch(() => {
			if (alive) setItems([]);
		});
		return () => {
			alive = false;
		};
	}, []);
	if (!items || items.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border-b border-neutral-200 bg-[#0b1220] text-white",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto flex max-w-[1400px] items-center justify-end px-3 py-2.5 sm:px-5",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "shrink-0 text-[11px] font-medium text-white/70 sm:text-xs",
				children: today
			})
		})
	});
	const seconds = Math.max(40, items.length * 9);
	const renderItem = (item, hidden) => {
		const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			item.image ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: item.image,
				alt: "",
				width: 44,
				height: 44,
				loading: "lazy",
				decoding: "async",
				className: "h-11 w-11 shrink-0 rounded-md object-cover ring-2 ring-white/80"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "flex h-11 w-11 shrink-0 items-center justify-center rounded-md bg-white/20 text-lg font-black",
				children: "!"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-base font-bold leading-snug text-white group-hover:underline sm:text-lg",
				children: item.title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "shrink-0 rounded-full bg-white px-2.5 py-0.5 text-xs font-black uppercase tracking-wide text-rose-700",
				children: "Read"
			})
		] });
		const cls = "group inline-flex items-center gap-3 rounded-full bg-white/10 py-1.5 pl-1.5 pr-4 ring-1 ring-white/25 transition hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white";
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: "flex shrink-0 items-center whitespace-nowrap",
			children: [item.href && item.href.startsWith("/") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: item.href,
				className: cls,
				tabIndex: hidden ? -1 : void 0,
				children: content
			}) : item.href ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: item.href,
				className: cls,
				rel: "noopener noreferrer",
				tabIndex: hidden ? -1 : void 0,
				children: content
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cls,
				children: content
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"aria-hidden": "true",
				className: "mx-6 text-lg text-white/70",
				children: "◆"
			})]
		}, `${hidden ? "b" : "a"}-${item.id}`);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "region",
		"aria-label": "Breaking news",
		className: "border-b border-rose-900 bg-gradient-to-r from-rose-800 via-rose-600 to-rose-800 text-white shadow-[0_4px_18px_-6px_rgba(225,29,72,0.6)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto flex max-w-[1400px] items-center gap-3 py-2.5 pl-3 sm:pl-5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex shrink-0 items-center gap-2 rounded-md bg-white px-2.5 py-1.5 text-xs font-black uppercase tracking-widest text-rose-700",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "relative flex h-2.5 w-2.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inline-flex h-full w-full rounded-full bg-rose-600 opacity-75 motion-safe:animate-ping" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-600" })]
				}), "Breaking"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_16px,#000_calc(100%-24px),transparent)] motion-reduce:overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex w-max motion-safe:animate-[breaking-scroll_var(--breaking-speed)_linear_infinite] hover:[animation-play-state:paused] focus-within:[animation-play-state:paused]",
					style: { ["--breaking-speed"]: `${seconds}s` },
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "flex shrink-0 items-center",
						children: items.map((i) => renderItem(i, false))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						"aria-hidden": "true",
						className: "flex shrink-0 items-center",
						children: items.map((i) => renderItem(i, true))
					})]
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("style", { children: `
        @keyframes breaking-scroll {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      ` })]
	});
}
//#endregion
//#region src/components/home-news-slider.tsx
/**
* Sliding news with pictures: a full-width carousel of the latest stories.
* It slides automatically, pauses on hover or focus, swipes on touch screens,
* and is steered with the arrows and the dots. The controls sit in their own bar
* at the bottom, so no headline or summary is covered by them.
*/
function NewsSlider({ stories }) {
	const slides = stories.filter((s) => storyImage(s)).slice(0, 8);
	const [i, setI] = (0, import_react.useState)(0);
	const [paused, setPaused] = (0, import_react.useState)(false);
	const touchX = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (slides.length < 2 || paused) return;
		const t = window.setInterval(() => setI((x) => (x + 1) % slides.length), 6e3);
		return () => window.clearInterval(t);
	}, [slides.length, paused]);
	if (slides.length < 2) return null;
	const go = (n) => setI((n % slides.length + slides.length) % slides.length);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		"aria-roledescription": "carousel",
		"aria-label": "Latest news with pictures",
		onMouseEnter: () => setPaused(true),
		onMouseLeave: () => setPaused(false),
		onFocus: () => setPaused(true),
		onBlur: () => setPaused(false),
		onTouchStart: (e) => {
			touchX.current = e.touches[0]?.clientX ?? null;
		},
		onTouchEnd: (e) => {
			const start = touchX.current;
			touchX.current = null;
			const end = e.changedTouches[0]?.clientX;
			if (start == null || end == null) return;
			if (end - start > 50) go(i - 1);
			else if (start - end > 50) go(i + 1);
		},
		className: "relative",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative aspect-[4/5] overflow-hidden rounded-3xl bg-neutral-900 shadow-2xl sm:aspect-[16/9] xl:aspect-[21/9]",
			children: [slides.map((st, idx) => {
				const title = stripMarkdownPlain(st.title) || "Untitled";
				const dek = dekOf(st);
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"aria-hidden": idx !== i,
					className: "absolute inset-0 transition-transform duration-700 ease-out",
					style: { transform: `translateX(${(idx - i) * 100}%)` },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/story/$slug",
						params: { slug: st.slug },
						className: "group relative block h-full w-full no-underline",
						tabIndex: idx === i ? 0 : -1,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, {
								src: storyImage(st),
								alt: "",
								priority: idx === 0,
								className: "absolute inset-0 h-full w-full object-cover transition-transform duration-[6000ms] ease-out group-hover:scale-105"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/10",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "absolute inset-x-0 bottom-0 px-5 pb-20 pt-10 text-white sm:px-10 sm:pb-24",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategoryPill, {
										category: st.category,
										tone: "white"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-3 line-clamp-3 block max-w-4xl font-serif text-[28px] font-bold leading-[1.1] drop-shadow-[0_2px_12px_rgba(0,0,0,0.6)] sm:text-4xl lg:text-5xl xl:text-6xl group-hover:underline decoration-white/50 underline-offset-4",
										children: title
									}),
									dek ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-3 block max-w-2xl line-clamp-2 text-sm text-white/90 sm:text-base",
										children: dek
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "mt-4 block",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Byline, {
											story: st,
											size: 30,
											light: true
										})
									})
								]
							})
						]
					})
				}, st.id);
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-3 bg-black/55 px-4 py-3 backdrop-blur-sm sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-xs font-semibold tabular-nums text-white/80",
						children: [
							i + 1,
							" / ",
							slides.length
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2",
						children: slides.map((st, idx) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": `Show story ${idx + 1}`,
							onClick: () => go(idx),
							className: "h-2 rounded-full transition-all " + (idx === i ? "w-7 bg-white" : "w-2 bg-white/45 hover:bg-white/80")
						}, st.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Previous story",
							onClick: () => go(i - 1),
							className: "flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-bold text-neutral-900 shadow transition hover:bg-neutral-200",
							children: "‹"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							"aria-label": "Next story",
							onClick: () => go(i + 1),
							className: "flex h-9 w-9 items-center justify-center rounded-full bg-white text-lg font-bold text-neutral-900 shadow transition hover:bg-neutral-200",
							children: "›"
						})]
					})
				]
			})]
		})
	});
}
//#endregion
//#region src/routes/index.tsx?tsr-split=component
/** 50+ discovery headings used across the homepage */
var DISCOVERY_TITLES = {
	mostRead: "Most Read",
	mostShared: "Most Shared",
	trendingNow: "Trending Now",
	breaking: "Breaking Stories",
	topToday: "Top Stories Today",
	latest: "Latest Headlines",
	bigStories: "The Big Stories",
	talkingAbout: "Stories Everyone Is Talking About",
	mustReads: "Today's Must-Reads",
	developing: "Developing Stories",
	missed: "You May Have Missed",
	worthTime: "Worth Your Time",
	beforeYouGo: "Read Before You Go",
	behind: "The Stories Behind the Headlines",
	needToKnow: "What You Need to Know",
	biggerPicture: "The Bigger Picture",
	beyond: "Beyond the Headlines",
	icymi: "In Case You Missed It",
	readersLoving: "Readers Are Loving",
	dontMiss: "Don't Miss These Stories",
	exclusive: "Exclusive Reports",
	investigations: "Special Investigations",
	untold: "Untold Stories",
	inside: "Inside the Story",
	fullPicture: "The Full Picture",
	hidden: "Hidden Truths",
	voices: "Voices That Matter",
	human: "The Human Story",
	spotlight: "Under the Spotlight",
	deserve: "Stories That Deserve Attention",
	discussed: "Most Discussed",
	commented: "Most Commented",
	reacted: "Most Reacted To",
	community: "Community Spotlight",
	peoplesChoice: "People's Choice",
	aroundYou: "Around Your Community",
	localVoices: "Voices From Your Area",
	conversations: "Conversations That Matter",
	readersSaying: "What Readers Are Saying",
	pulse: "The Community Pulse",
	entertainment: "Entertainment Buzz",
	hotEnt: "What's Hot in Entertainment",
	celebrity: "Celebrity Watch",
	inspiring: "Inspiring Lives",
	goodNews: "Good News Today",
	difference: "People Making a Difference",
	lifeChanging: "Life-Changing Stories",
	weekend: "Weekend Reads",
	smile: "Stories to Make You Smile",
	share: "Something Worth Sharing",
	discoveries: "Amazing Discoveries",
	positive: "The Positive Side",
	culture: "Culture and Lifestyle",
	food: "Food Worth Exploring",
	inspire: "Stories That Inspire",
	business: "Business Spotlight",
	money: "Money and Markets",
	opportunities: "Opportunities You Shouldn't Miss",
	career: "Career Moves",
	jobs: "Jobs You Should Know About",
	entrepreneurs: "Entrepreneurs to Watch",
	innovation: "The Innovation Corner",
	futureTech: "Future of Technology",
	oppsAround: "Opportunities Around You",
	success: "Success Stories"
};
function take(list, n, offset = 0) {
	return list.slice(offset, offset + n);
}
function filterCat(list, ...slugs) {
	const set = new Set(slugs.map((s) => s.toLowerCase()));
	return list.filter((s) => set.has(String(s.category || "").toLowerCase()));
}
function Home() {
	const raw = Route.useLoaderData();
	const enabledNavHrefs = raw.enabledNavHrefs ?? null;
	const hubOn = (href) => hubVisible(href, enabledNavHrefs);
	const home = useHomePrefs();
	const prefs = home.prefs;
	const visible = (key) => !prefs.hidden.includes(key);
	const fallbackEmpty = {
		chrome: void 0,
		today: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10),
		lead: null,
		stories: [],
		highlights: [],
		trending: [],
		forYou: [],
		sponsored: []
	};
	const initial = raw && typeof raw === "object" && raw.chrome ? raw : fallbackEmpty;
	const [data, setData] = (0, import_react.useState)(initial);
	(0, import_react.useEffect)(() => {
		if (raw && typeof raw === "object" && raw.chrome) setData(raw);
	}, [raw]);
	(0, import_react.useEffect)(() => {
		if ((data?.stories?.length || 0) + (data?.highlights?.length || 0) + (data?.forYou?.length || 0) + (data?.trending?.length || 0) + (data?.lead ? 1 : 0) > 0) return;
		let cancelled = false;
		const t = window.setTimeout(() => {
			getHome().then((again) => {
				if (cancelled || !again) return;
				if ((again.stories?.length || 0) + (again.highlights?.length || 0) + (again.forYou?.length || 0) + (again.trending?.length || 0) + (again.lead ? 1 : 0) > 0) setData(again);
			}).catch(() => {});
		}, 150);
		return () => {
			cancelled = true;
			window.clearTimeout(t);
		};
	}, [data]);
	const unique = (0, import_react.useMemo)(() => {
		const allStories = [
			...data.highlights ?? [],
			...data.lead ? [data.lead] : [],
			...data.trending ?? [],
			...data.forYou ?? [],
			...data.stories ?? []
		];
		const seen = /* @__PURE__ */ new Set();
		return allStories.filter((s) => {
			if (!s?.id || seen.has(s.id)) return false;
			seen.add(s.id);
			return true;
		});
	}, [data]);
	const ranked = (0, import_react.useMemo)(() => [...unique].sort((a, b) => scoreStory(b) - scoreStory(a)), [unique]);
	const shared = (0, import_react.useMemo)(() => [...unique].sort((a, b) => (b.shares || 0) * 10 + (b.likes || 0) - ((a.shares || 0) * 10 + (a.likes || 0))), [unique]);
	const discussed = (0, import_react.useMemo)(() => [...unique].sort((a, b) => (b.comments || 0) - (a.comments || 0)), [unique]);
	const lead = unique[0];
	const sideStack = unique.slice(1, 5);
	const liveRail = data.trending?.length ? data.trending.slice(0, 6) : ranked.slice(0, 6);
	const today = data?.today || (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const rankPrefs = (0, import_react.useMemo)(() => ({
		topics: prefs.topics,
		franchises: prefs.franchises,
		activity: home.recentCategories,
		locations: prefs.locations,
		feedBalance: prefs.feedBalance,
		hiddenItems: prefs.hiddenStories,
		moreLike: prefs.moreLike,
		lessLike: prefs.lessLike,
		mutedTopics: prefs.mutedTopics
	}), [prefs, home.recentCategories]);
	const [editorialIds, setEditorialIds] = (0, import_react.useState)([]);
	const { user: viewer, isPending: viewerPending } = useCurrentUserState();
	const [myRole, setMyRole] = (0, import_react.useState)("");
	const [jobSignals, setJobSignals] = (0, import_react.useState)({ skills: [] });
	(0, import_react.useEffect)(() => {
		if (viewerPending || !viewer) {
			setJobSignals({ skills: [] });
			return;
		}
		let cancelled = false;
		getMyJobSignalsFn().then((x) => {
			if (!cancelled && x) setJobSignals({ skills: Array.isArray(x.skills) ? x.skills.slice(0, 30) : [] });
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [viewer?.id, viewerPending]);
	(0, import_react.useEffect)(() => {
		if (viewerPending || !viewer) {
			setMyRole("");
			return;
		}
		let cancelled = false;
		getMyContextFn().then((c) => {
			if (!cancelled) setMyRole(String(c?.role || ""));
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [viewer?.id, viewerPending]);
	const readIds = (0, import_react.useMemo)(() => new Set(home.readStoryIds), [home.readStoryIds]);
	const careerChoices = prefs.interests.filter((i) => i.startsWith("career:")).map((i) => i.slice(7));
	const listingWords = [...prefs.topics, ...prefs.interests.filter((i) => !i.startsWith("career:") && !i.startsWith("recipe:")).map((i) => interestLabel(i) || "").filter(Boolean)];
	const rankedUnique = (0, import_react.useMemo)(() => rankItems(unique.map((s) => ({
		id: s.id,
		category: s.category,
		publishedAt: s.publishedOn,
		quality: null,
		location: detectLocation(s.title, s.dek, s.category),
		featured: !!s.featured,
		authorId: s.authorId ?? null,
		read: readIds.has(s.id),
		engagement: (s.views || 0) + (s.likes || 0) + (s.shares || 0) + (s.comments || 0)
	})), rankPrefs), [
		unique,
		rankPrefs,
		readIds
	]);
	const rankedVisible = (0, import_react.useMemo)(() => excludeHidden(rankedUnique, prefs.hiddenStories), [rankedUnique, prefs.hiddenStories]);
	const storyById = (0, import_react.useMemo)(() => new Map(unique.map((s) => [s.id, s])), [unique]);
	const storiesFromRanked = (ranked) => ranked.map((r) => storyById.get(r.item.id)).filter((s) => !!s);
	const storiesFromItems = (items) => items.map((i) => storyById.get(i.id)).filter((s) => !!s);
	const pageUsed = new Set(unique.slice(0, 5).map((s) => s.id));
	const mustReadsPick = storiesFromItems(pickForBlock(rankedVisible, {
		count: 6,
		used: pageUsed
	}));
	const restPick = storiesFromItems(pickForBlock(rankedVisible, {
		count: 12,
		used: /* @__PURE__ */ new Set([...pageUsed, ...editorialIds])
	}));
	const followedTrend = storiesFromRanked(rankedVisible).filter((s) => prefs.topics.includes(s.category));
	const trendingPick = followedTrend.length >= 3 ? followedTrend : liveRail.length ? liveRail : ranked;
	const prefer = (list, cats) => cats.length ? [...list.filter((s) => cats.includes(s.category)), ...list.filter((s) => !cats.includes(s.category))] : list;
	const centreAvoid = new Set([
		lead?.id,
		...sideStack.map((x) => x.id),
		...mustReadsPick.map((x) => x.id)
	].filter((x) => !!x));
	const pick = (list, n, offset = 0) => freshFirst(list, n, offset, centreAvoid);
	const pools = {
		mostRead: pick(ranked, 8),
		mostShared: pick(shared, 6),
		trending: pick(trendingPick, 6),
		mustReads: mustReadsPick,
		talking: pick(ranked, 5, 2),
		missed: pick(unique, 6, 8),
		worth: pick(unique, 4, 10),
		exclusive: pick(unique, 4, 3),
		investigations: pick(unique, 4, 12),
		human: pick(unique, 4, 14),
		discussed: pick(discussed, 6),
		community: pick(prefer(unique, prefs.interests.some((i) => i.startsWith("hope:")) ? ["hope", "community"] : []), 5, 6),
		entertainment: pick(filterCat(unique, "entertainment", "culture", "lifestyle"), 6),
		business: pick(filterCat(unique, "business", "technology", "economy"), 6),
		sport: pick(filterCat(unique, "sport", "sports", "football"), 4),
		goodNews: pick(unique, 4, 16),
		inspire: pick(unique, 4, 18),
		weekend: pick(unique, 6, 5),
		topGrid: pick(unique, 8, 4),
		developing: pick(unique, 5, 2),
		behind: pick(unique, 4, 9),
		culture: pick(filterCat(unique, "culture", "food", "health"), 4),
		innovation: pick(filterCat(unique, "technology", "science", "innovation"), 4),
		rest: restPick
	};
	const platformCard = (card) => {
		if (card === "career") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
			title: DISCOVERY_TITLES.career,
			body: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_guides_and_moves_for_your_next_role" }),
			href: "/careers",
			cta: "Careers",
			tone: "emerald"
		});
		if (card === "biz") return hubOn("/directory") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
			title: DISCOVERY_TITLES.entrepreneurs,
			body: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_founders_and_builders_to_watch" }),
			href: "/directory",
			cta: "BizConnect",
			tone: "sky"
		}) : null;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
			title: DISCOVERY_TITLES.futureTech,
			body: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_technology_shaping_tomorrow" }),
			href: "/section/$category",
			params: { category: "technology" },
			cta: "Tech",
			tone: "violet"
		});
	};
	const lowerBlocks = {
		"editorial-sections": /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Band, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-2 flex flex-wrap items-end justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-bold uppercase tracking-[0.16em] text-neutral-500",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_curated_for_you" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-serif text-2xl font-bold text-[#0a0a0a]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_discover_more" })
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/discover",
					className: "text-xs font-bold uppercase tracking-wide text-rose-700 no-underline hover:underline",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "index_open_discover" }), " "]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mx-auto max-w-6xl px-4 py-8 sm:px-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-hidden rounded-2xl border border-line bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white shadow-lg",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-6 p-6 sm:grid-cols-[1.2fr_1fr] sm:p-8",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] font-bold uppercase tracking-[0.16em] text-amber-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "cv_home_kicker" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "mt-2 font-serif text-3xl tracking-tight",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "cv_home_title" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-white/75",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "cv_home_text" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "/services/cv-builder",
								className: "mt-5 inline-flex rounded-lg bg-amber-400 px-5 py-2.5 text-sm font-bold text-slate-900 hover:bg-amber-300",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "cv_home_button" })
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CvPoints, {})]
					})
				})
			}),
			visible("editorial-sections") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomepageEditorialSections, {
				limitSections: 40,
				excludeIds: [
					lead?.id,
					...sideStack.map((x) => x.id),
					...mustReadsPick.map((x) => x.id)
				].filter((x) => !!x),
				topics: prefs.topics,
				onShownIds: setEditorialIds,
				hiddenKeys: prefs.hidden
			}) : null
		] }) }),
		"platform-modules": visible("platform-modules") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Band, {
			soft: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "contents",
					children: platformOrder(myRole).map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "contents",
						children: platformCard(card)
					}, card))
				})
			})
		}) : null,
		"live-jobs": visible("live-jobs") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeJobsBand, {
			careerInterests: careerChoices,
			counties: prefs.locations,
			skills: jobSignals.skills,
			employment: prefs.jobPrefs.filter((j) => j.startsWith("employment:")).map((j) => j.slice(11)),
			experience: prefs.jobPrefs.filter((j) => j.startsWith("experience:")).map((j) => j.slice(11))
		}) : null,
		"live-events": visible("live-events") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeEventsBand, {
			counties: prefs.locations,
			interestWords: listingWords
		}) : null,
		"themed-bands": (() => {
			const ent = take(bandStories(unique, THEMED_BANDS.entertainment), THEMED_BANDS.entertainment.take);
			const pol = take(bandStories(unique, THEMED_BANDS.politics), THEMED_BANDS.politics.take);
			const opi = take(bandStories(unique, THEMED_BANDS.opinion), THEMED_BANDS.opinion.take);
			const hope = take(bandStories(unique, THEMED_BANDS.hope), THEMED_BANDS.hope.take);
			const biz = take(bandStories(unique, THEMED_BANDS.business), THEMED_BANDS.business.take);
			const live = unique.slice(0, THEMED_BANDS.live.take);
			const local = take(bandStories(unique, THEMED_BANDS.local), THEMED_BANDS.local.take);
			const numbers = take(pools.mostRead || [], THEMED_BANDS.numbers.take);
			if (!visible("themed-bands")) return null;
			const localPicks = prefs.locations.length ? unique.filter((st) => prefs.locations.includes(detectLocation(st.title, st.dek, st.category) ?? "")) : [];
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Band, {
				soft: true,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-8",
					children: [
						live.length >= THEMED_BANDS.live.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
							variant: "marquee",
							eyebrow: "Live now",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_breaking_across_ledgerline" }),
							href: "/discover",
							linkLabel: "Open Discover",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadlineMarquee, { stories: live })
						}) : null,
						numbers.length >= THEMED_BANDS.numbers.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
							variant: "stats",
							eyebrow: "By the numbers",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_most_read_right_now" }),
							href: "/discover",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatTiles, { stories: numbers })
						}) : null,
						(prefs.locations.length ? localPicks : local).length >= THEMED_BANDS.local.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SectionFrame, {
							variant: "local",
							eyebrow: "Local",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_your_neighbourhood" }),
							href: "/section/$category",
							params: { category: "local" },
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LocalBoard, { stories: prefs.locations.length ? localPicks : local }), !prefs.locations.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-sm text-neutral-700",
								children: [
									"Showing national highlights.",
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										onClick: () => window.dispatchEvent(new Event(OPEN_PERSONALIZE_EVENT)),
										className: "font-bold text-rose-700 underline",
										children: "Choose your county"
									}),
									" to see local news here."
								]
							}) : null]
						}) : null,
						ent.length >= THEMED_BANDS.entertainment.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
							variant: "reel",
							eyebrow: "Entertainment",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_watch_and_read_the_buzz" }),
							href: "/entertainment",
							linkLabel: "All entertainment",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReelStrip, { stories: ent })
						}) : null,
						biz.length >= THEMED_BANDS.business.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
							variant: "stacked",
							eyebrow: "Business",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_markets_and_money" }),
							href: "/section/$category",
							params: { category: "business" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StackedFeature, { stories: biz })
						}) : null,
						pol.length >= THEMED_BANDS.politics.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
							variant: "versus",
							eyebrow: "Elections and politics",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_both_sides_side_by_side" }),
							href: "/section/$category",
							params: { category: "politics" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VersusBoard, { stories: pol })
						}) : null,
						unique.length >= THEMED_BANDS.digest.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
							variant: "newspaper",
							eyebrow: "The desk",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_front_page_digest" }),
							href: "/headlines",
							linkLabel: "All headlines",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewspaperColumns, { stories: take(unique, 6, 2) })
						}) : null,
						opi.length >= THEMED_BANDS.opinion.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
							variant: "opinion",
							eyebrow: "Opinion",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_voices_and_columns" }),
							href: "/section/$category",
							params: { category: "opinion" },
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuoteOpinion, { stories: opi })
						}) : null,
						hope.length >= THEMED_BANDS.hope.minItems ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionFrame, {
							variant: "hope",
							eyebrow: "Hope Stories",
							title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_good_news_that_lifts_you" }),
							href: "/hope",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HopeWarm, { stories: hope })
						}) : null
					]
				})
			});
		})(),
		"recipes": visible("recipes") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Band, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeRecipesStrip, { preferred: prefs.interests.filter((i) => i.startsWith("recipe:")).map((i) => i.slice(7)) }) }) : null,
		"for-you": visible("for-you") ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Band, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
				title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_for_you_across_ledgerline" }),
				href: "/discover",
				linkLabel: "Open Discover"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CrossDiscoveryRail, {
				heading: "",
				initialItems: (data?.crossItems || []).filter((i) => !centreAvoid.has(i.id)),
				excludeIds: Array.from(centreAvoid),
				renderAction: (item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReasonChip, {
					item,
					prefs: rankPrefs
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FairHomeFeed, {
					stories: unique,
					sponsored: data.sponsored || [],
					jobsEnabled: true,
					limit: 48,
					adsEnabled: true
				})
			})
		] }) : null,
		"icymi": visible("icymi") && pools.rest.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Band, {
			soft: true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeader, {
				title: DISCOVERY_TITLES.icymi,
				href: "/discover"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MagazineBento, {
				stories: pools.rest,
				actions: (st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryActions, {
					story: st,
					prefs: rankPrefs,
					canHide: home.status === "ready" && !home.isAnonymous,
					onHide: (id) => void home.setStoryHidden(id, true),
					onTune: (t, m) => void home.setTopicFeedback(t, m)
				})
			})]
		}) : null
	};
	const lowerDefault = [
		"editorial-sections",
		"platform-modules",
		"live-jobs",
		"live-events",
		"themed-bands",
		"recipes",
		"for-you",
		"icymi"
	];
	const lowerOrder = [...prefs.sectionOrder.filter((k) => lowerDefault.includes(k)), ...lowerDefault.filter((k) => !prefs.sectionOrder.includes(k))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, {
		chrome: data?.chrome,
		today,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ll-home-premium bg-[#f7f5f2] text-[#0a0a0a]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakingMasthead, { today }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopicsRibbon, { followed: prefs.topics }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonalHomeBar, {}),
				visible("contributions") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContributionsModule, {}) : null,
				visible("career-next-step") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CareerNextStep, {}) : null,
				visible("franchises") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FranchiseRail, { followed: prefs.franchises }) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
					pageKey: "home",
					placement: "home",
					className: "mx-auto max-w-[1400px] px-3 pt-3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
					placement: "home_sponsored",
					limit: 3,
					title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_sponsored_promoted" }),
					className: "mx-auto max-w-[1400px] px-3 pt-3"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
					placement: "home_featured",
					limit: 2,
					title: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_featured_placements" }),
					className: "mx-auto max-w-[1400px] px-3 pt-2"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-[1400px] px-3 pt-3 sm:px-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiveScoresStrip, { teams: prefs.interests.filter((i) => i.startsWith("team:")).map((i) => interestLabel(i) || "").filter(Boolean) })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Band, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HomeBreakingHero, {}), unique.length >= 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsSlider, { stories: unique.slice(0, 8) })
				}) : null] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mx-auto max-w-[1400px] px-3 py-5 sm:px-5 lg:py-4",
					children: lead ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-6 lg:grid-cols-12 lg:gap-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
								className: "order-2 space-y-6 lg:order-1 lg:col-span-3",
								children: [
									hubOn("/discover") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.trendingNow,
										href: "/discover",
										linkLabel: "Explore",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TickerBoard, { stories: pools.trending })
									}) : null,
									hubOn("/headlines") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.developing,
										href: "/headlines",
										linkLabel: "View all",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TimelineFeed, { stories: pools.developing })
									}) : null,
									hubOn("/hope") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.community,
										href: "/hope",
										linkLabel: "Hope Stories",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChipIndex, { stories: pools.community })
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuickLinks, { pins: prefs.pins })
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "order-1 space-y-6 lg:order-2 lg:col-span-6",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
										"aria-labelledby": "lead-heading",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mb-2 text-[11px] font-bold uppercase tracking-[0.18em] text-rose-700",
											children: DISCOVERY_TITLES.bigStories
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LeadHero, { story: lead })]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SpotlightMosaic, { stories: sideStack }),
									hubOn("/discover") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.mustReads,
										href: "/discover",
										linkLabel: "View all",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CardGrid3, {
											stories: pools.mustReads,
											actions: (st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StoryActions, {
												story: st,
												prefs: rankPrefs,
												canHide: home.status === "ready" && !home.isAnonymous,
												onHide: (id) => void home.setStoryHidden(id, true),
												onTune: (t, m) => void home.setTopicFeedback(t, m)
											})
										})
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
								className: "order-3 space-y-6 lg:col-span-3",
								children: [
									hubOn("/discover") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.mostRead,
										eyebrow: "Sitewide · most read recently",
										href: "/discover",
										linkLabel: "View all",
										dark: true,
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PodiumLeaderboard, { stories: pools.mostRead })
									}) : null,
									hubOn("/discover") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionBlock, {
										title: DISCOVERY_TITLES.mostShared,
										eyebrow: "Sitewide · most shared recently",
										href: "/discover",
										linkLabel: "Explore",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TickerBoard, { stories: pools.mostShared })
									}) : null,
									hubOn("/jobs") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
										title: DISCOVERY_TITLES.jobs,
										body: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_open_roles_career_moves_and_opportunities_near_you" }),
										href: "/jobs",
										cta: "Browse jobs",
										tone: "slate"
									}) : null,
									hubOn("/events") ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ModulePromo, {
										title: DISCOVERY_TITLES.opportunities,
										body: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_events_tenders_and_community_openings" }),
										href: "/events",
										cta: "See events",
										tone: "indigo"
									}) : null
								]
							})
						]
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyHome, {})
				}),
				lowerOrder.map((k) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "ll-lower-band",
					children: lowerBlocks[k]
				}, k)),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-neutral-200 bg-white py-10 text-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-neutral-500",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "home_keep_exploring" })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-3 flex flex-wrap justify-center gap-2",
						children: [
							{
								to: "/discover",
								label: "Discover"
							},
							{
								to: "/hope",
								label: "Hope Stories"
							},
							{
								to: "/events",
								label: "Events"
							},
							{
								to: "/jobs",
								label: "Jobs"
							},
							{
								to: "/entertainment",
								label: "Entertainment"
							},
							{
								to: "/directory",
								label: "BizConnect"
							}
						].map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: l.to,
							className: "rounded-full border border-neutral-200 bg-white px-4 py-2 text-xs font-semibold text-neutral-800 no-underline hover:border-rose-400 hover:text-rose-800",
							children: l.label
						}, l.to))
					})]
				})
			]
		})
	});
}
function QuickLinks({ pins = [] } = {}) {
	const base = [
		{
			to: "/hope",
			label: "Hope Stories"
		},
		{
			to: "/events",
			label: "Events"
		},
		{
			to: "/jobs",
			label: "Jobs"
		},
		{
			to: "/entertainment",
			label: "Entertainment"
		},
		{
			to: "/directory",
			label: "BizConnect"
		},
		{
			to: "/classifieds",
			label: "SokoHub"
		},
		{
			to: "/heartbridge",
			label: "HeartBridge"
		},
		{
			to: "/polls",
			label: "Polls"
		}
	];
	const pinnedLinks = pins.map((href) => ({
		to: href,
		label: base.find((b) => b.to === href)?.label ?? href.replace(/^\//, "").replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase())
	}));
	const others = base.filter((b) => !pins.includes(b.to));
	const links = [
		...pinnedLinks,
		...others,
		{
			to: "/explore-services",
			label: "All services"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] font-bold uppercase tracking-[0.14em] text-neutral-500",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "index_explore_the_platform" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-3 grid grid-cols-2 gap-2",
			children: links.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: l.to,
				className: "block rounded-lg border border-neutral-100 bg-neutral-50 px-2.5 py-2 text-center text-[11px] font-semibold text-neutral-800 no-underline hover:border-rose-300 hover:bg-rose-50",
				children: l.label
			}) }, l.to))
		})]
	});
}
function EmptyHome() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "px-6 py-6 text-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/discover",
			className: "text-sm font-semibold text-rose-700 underline",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "index_open_discover_2" }), " "]
		})
	});
}
function CvPoints() {
	const copy = useCopy();
	const { user, isPending } = useCurrentUserState();
	const [state, setState] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (isPending || !user) {
			setState(null);
			return;
		}
		let cancelled = false;
		getMyContextFn().then((c) => {
			if (!cancelled && c) setState({
				inProgress: Number(c.cvOrdersInProgress) || 0,
				delivered: Number(c.cvOrdersDelivered) || 0
			});
		}).catch(() => null);
		return () => {
			cancelled = true;
		};
	}, [user?.id, isPending]);
	const nextStep = state && state.delivered > 0 ? "Your CV is ready. Open your dashboard to download it." : state && state.inProgress > 0 ? "Your CV order is in progress. Track it on your dashboard." : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [nextStep ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mb-3 rounded-2xl bg-amber-400/20 p-3 text-sm font-semibold text-white",
		children: nextStep
	}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid content-center gap-3",
		children: String(copy.cv_home_points ?? "").split("\n").filter(Boolean).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
			className: "rounded-2xl border-l-4 border-amber-400 bg-white p-4 text-base font-semibold text-slate-900 shadow-lg",
			children: p
		}, p))
	})] });
}
/** "Why this is here" plus a "Not interested" control. Never shown to anonymous visitors. */
function StoryActions({ story, prefs, canHide, onHide, onTune }) {
	const reason = reasonFor({
		id: story.id,
		category: story.category,
		publishedAt: story.publishedOn,
		featured: story.featured
	}, prefs);
	if (!reason && !canHide) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "flex max-w-[calc(100%)] flex-wrap items-center gap-1.5",
		children: [
			reason ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-800 shadow-sm",
				children: reason
			}) : null,
			canHide && onTune && story.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					onTune(story.category, "more");
				},
				className: "rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-900 hover:bg-emerald-600 hover:text-white",
				children: "More like this"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					onTune(story.category, "less");
				},
				className: "rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-900 hover:bg-amber-600 hover:text-white",
				children: "Less like this"
			})] }) : null,
			canHide ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: (e) => {
					e.preventDefault();
					e.stopPropagation();
					onHide(story.id);
				},
				className: "rounded-full bg-neutral-900/85 px-2 py-0.5 text-[10px] font-bold text-white hover:bg-rose-700",
				"aria-label": `Not interested in ${story.title}`,
				children: "Not interested"
			}) : null
		]
	});
}
/** "Why this is here" for mixed cross-recommendation cards. Shown only when the reader's data explains it. */
function ReasonChip({ item, prefs }) {
	const reason = item?.category ? reasonFor({
		id: String(item.id),
		category: String(item.category)
	}, prefs) : null;
	if (!reason) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-neutral-800 shadow-sm",
		children: reason
	});
}
//#endregion
export { Home as component };

//# sourceMappingURL=routes-BbfbQT4Z.js.map