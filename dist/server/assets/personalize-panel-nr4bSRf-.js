import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-DS-gcuwu.js";
import { t as authMiddleware } from "./middleware-8AWVJLYr.js";
import { Tt as getHomepageEditorialSectionsFn, Y as toggleFollowFn } from "./api-functions-CBM3cqiq.js";
import { n as FEED_BALANCES } from "./home-rank-V9J-SyxU.js";
import { c as HOME_SECTIONS, l as ORDERABLE_LABELS, n as EMPTY_HOME_PREFS, s as sanitizePrefs, u as ORDERABLE_SECTION_KEYS } from "./home-prefs-FOdQ_LPW.js";
import { a as locationSlug, t as KENYA_COUNTIES } from "./locations-BclvZbZU.js";
import { n as INTEREST_GROUPS, r as interestKey, t as INTEREST_CATALOGUE } from "./interests-D4tff-WT.js";
import { n as EXPERIENCE_LEVELS, t as EMPLOYMENT_TYPES } from "./job-signals-DCO6Sgfq.js";
import { t as listTopicBarFn } from "./topic-bar-function-D3s8wBjc.js";
import { n as useCurrentUserState } from "./use-current-user-CQKN-YeO.js";
import { s as listPublicNavFn } from "./nav-layout-function-D_gmegZz.js";
import { d as listAllFranchisesFn } from "./franchise-Cry-3Vp0.js";
//#region src/lib/news/service-directory.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
/**
* Explore All Services directory (strategy section 3).
*
* Pure: takes the admin-enabled nav links and groups them. It never removes or
* hides a service on its own: only the admin's enable/disable settings decide
* what is listed (strategy: personalisation must not override admin availability).
*/
var SERVICE_CATEGORIES = [
	"News and discovery",
	"Community",
	"Work and careers",
	"Business",
	"Learning",
	"Lifestyle",
	"Entertainment",
	"More services"
];
var BY_HREF = {
	"/discover": "News and discovery",
	"/headlines": "News and discovery",
	"/section": "News and discovery",
	"/news": "News and discovery",
	"/search": "News and discovery",
	"/reporters": "Community",
	"/open-feed": "Community",
	"/community": "Community",
	"/hope": "Community",
	"/heartbridge": "Community",
	"/events": "Community",
	"/jobs": "Work and careers",
	"/careers": "Work and careers",
	"/career-resources": "Work and careers",
	"/services": "Work and careers",
	"/seeker": "Work and careers",
	"/directory": "Business",
	"/business": "Business",
	"/promote": "Business",
	"/advertise": "Business",
	"/courses": "Learning",
	"/quiz": "Learning",
	"/tools": "Learning",
	"/predictions": "Entertainment",
	"/entertainment": "Entertainment",
	"/recipes": "Lifestyle"
};
/** Maps a nav href to its directory category. Unknown hrefs go to "More services". */
function categoriseService(href) {
	const h = String(href || "");
	if (BY_HREF[h]) return BY_HREF[h];
	return BY_HREF["/" + (h.split("/")[1] || "")] ?? "More services";
}
var SKIP = /* @__PURE__ */ new Set([
	"/",
	"/more",
	""
]);
/**
* Builds the directory from links the server already filtered for enabled services.
* Duplicates (the same href in the top and footer navs) appear once.
*/
function buildServiceDirectory(links) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const l of links) {
		const href = String(l?.href || "").trim();
		const label = String(l?.label || "").trim();
		if (!href || !label || SKIP.has(href) || seen.has(href)) continue;
		seen.add(href);
		out.push({
			href,
			label,
			icon: l.icon ?? null,
			category: categoriseService(href)
		});
	}
	return out;
}
/** Groups entries by category in the fixed category order. Empty groups are dropped. */
function groupServices(entries) {
	return SERVICE_CATEGORIES.map((category) => ({
		category,
		items: entries.filter((e) => e.category === category)
	})).filter((g) => g.items.length > 0);
}
/** Case-insensitive search across label, href and category. Empty query returns all. */
function searchServices(entries, query) {
	const q = String(query || "").trim().toLowerCase();
	if (!q) return [...entries];
	return entries.filter((e) => e.label.toLowerCase().includes(q) || e.href.toLowerCase().includes(q) || e.category.toLowerCase().includes(q));
}
//#endregion
//#region src/lib/news/anon-prefs.ts
/**
* Preferences for visitors who are not signed in (strategy section 7). They are kept
* on the device only:
*  - with "all" cookie consent, in localStorage for up to 90 days;
*  - otherwise in sessionStorage for the current visit only.
* Stored values are validated on read. Expired or malformed values are discarded.
* The functions take the storage as an argument so they can be tested without a browser.
*/
var ANON_KEY = "ll-home-prefs-anon";
function readAnonPrefs(local, session, now = Date.now()) {
	for (const store of [local, session]) {
		if (!store) continue;
		try {
			const raw = store.getItem(ANON_KEY);
			if (!raw) continue;
			const parsed = JSON.parse(raw);
			if (!parsed || typeof parsed !== "object") continue;
			if (typeof parsed.savedAt !== "number" || now - parsed.savedAt > 7776e6) {
				store.removeItem(ANON_KEY);
				continue;
			}
			return {
				...sanitizePrefs(parsed.prefs),
				hiddenStories: []
			};
		} catch {}
	}
	return { ...EMPTY_HOME_PREFS };
}
/** Writes anonymous choices. Persistent only with full cookie consent. */
function writeAnonPrefs(prefs, consent, local, session, now = Date.now()) {
	const payload = JSON.stringify({
		savedAt: now,
		prefs: sanitizePrefs(prefs)
	});
	if (consent === "all" && local) try {
		local.setItem(ANON_KEY, payload);
		session?.removeItem(ANON_KEY);
		return "local";
	} catch {}
	if (session) try {
		session.setItem(ANON_KEY, payload);
		local?.removeItem(ANON_KEY);
		return "session";
	} catch {}
	return "none";
}
function clearAnonPrefs(local, session) {
	for (const store of [local, session]) try {
		store?.removeItem(ANON_KEY);
	} catch {}
}
//#endregion
//#region src/lib/news/home-prefs-function.ts
/**
* Server functions for homepage personalisation. All are authenticated and none is
* stored in the shared site-level homepage cache (strategy section 10).
*/
var getHomePrefsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("ce2c4ec9dd1865842ccd5ea7e062b4e9fedc256e83471f8a6d06f11e94ee2e1f"));
var saveHomePrefsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9b8a687eb3bec5f8131cb553699ef6b4df3d012f787642fc2fdebb4199257374"));
var resetHomePrefsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("2945a4b3ce691bdfb785948ecb4c0effa4a85eb7f3d472508b4af544bae4b80e"));
var setStoryFeedbackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("94ce28357878ea798b26d881546a86c69b4e1346a581007689a3b11ece3c5f59"));
var getRecentCategoriesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("f50afc8f1921ebcf18d660cbc7882214d53ea5c5765b3a04ace4c0b1f8ae1174"));
var setTopicFeedbackFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8165c36d323075325e141ffa23466cf59a9a53c2c6f4130d9e793e3afc2d1e66"));
var getReadStoryIdsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("ac0f2f23832b7f419d323818213a8df0086c57b0b4563cd8f6971338e82a47b6"));
var getMyContextFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("166ac29169df09a77fa63cfc495a3e87a328212a66c0059cd2aab2b8fd291bce"));
var getFollowedAuthorsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("78515124b46a736db6b41902250963917d23d97a3f4e5c22b78bdcb022820a4b"));
//#endregion
//#region src/lib/news/use-home-prefs.ts
/**
* Client hook for homepage personalisation (strategy sections 7 and 10).
*  - Signed-in readers: preferences come from the server (user-scoped, never cached
*    publicly). If that request is slow or fails, the shared homepage is shown.
*  - Anonymous visitors: choices are kept on the device (see anon-prefs.ts).
*  - At sign-in, anonymous choices are merged into the account once, then cleared.
*/
/** How long a signed-in reader's preferences may take before the shared page is shown. */
var PREFS_TIMEOUT_MS = 4e3;
var MERGED_FLAG = "ll-home-prefs-merged";
function browserStore(kind) {
	if (typeof window === "undefined") return null;
	try {
		return kind === "local" ? window.localStorage : window.sessionStorage;
	} catch {
		return null;
	}
}
function consentLevel() {
	try {
		const v = window.localStorage.getItem("ll-cookie-consent");
		return v === "all" || v === "essential" ? v : null;
	} catch {
		return null;
	}
}
/** Server replies are untrusted input too: clean them before the page uses them. */
function loadedPrefs(raw) {
	const clean = sanitizePrefs(raw);
	const r = raw;
	const pick = (k) => Array.isArray(r?.[k]) ? (r?.[k]).filter((x) => typeof x === "string").slice(0, 500) : [];
	return {
		...clean,
		hiddenStories: pick("hiddenStories"),
		moreLike: pick("moreLike").slice(0, 30),
		lessLike: pick("lessLike").slice(0, 30)
	};
}
function withTimeout(p, ms) {
	return new Promise((resolve, reject) => {
		const t = setTimeout(() => reject(/* @__PURE__ */ new Error("timeout")), ms);
		p.then((v) => {
			clearTimeout(t);
			resolve(v);
		}, (e) => {
			clearTimeout(t);
			reject(e);
		});
	});
}
function union(a, b, max = 60) {
	return [...a, ...b.filter((x) => !a.includes(x))].slice(0, max);
}
function useHomePrefs() {
	const { user, isPending } = useCurrentUserState();
	const userId = user?.id ?? null;
	const [status, setStatus] = (0, import_react.useState)("loading");
	const [prefs, setPrefs] = (0, import_react.useState)(EMPTY_HOME_PREFS);
	const [recentCategories, setRecent] = (0, import_react.useState)([]);
	const [readStoryIds, setReadIds] = (0, import_react.useState)([]);
	(0, import_react.useEffect)(() => {
		if (isPending) return;
		if (!userId) {
			setPrefs(readAnonPrefs(browserStore("local"), browserStore("session")));
			setRecent([]);
			setReadIds([]);
			setStatus("anon");
			return;
		}
		let cancelled = false;
		setStatus("loading");
		withTimeout(getRecentCategoriesFn(), PREFS_TIMEOUT_MS).then((c) => {
			if (!cancelled) setRecent(Array.isArray(c) ? c.filter((x) => typeof x === "string").slice(0, 5) : []);
		}).catch(() => {
			if (!cancelled) setRecent([]);
		});
		withTimeout(getReadStoryIdsFn(), PREFS_TIMEOUT_MS).then((ids) => {
			if (!cancelled) setReadIds(Array.isArray(ids) ? ids.filter((x) => typeof x === "string").slice(0, 500) : []);
		}).catch(() => {
			if (!cancelled) setReadIds([]);
		});
		withTimeout(getHomePrefsFn(), PREFS_TIMEOUT_MS).then(async (p) => {
			if (cancelled) return;
			let current = loadedPrefs(p);
			const anon = readAnonPrefs(browserStore("local"), browserStore("session"));
			const hasAnon = anon.topics.length + anon.franchises.length + anon.pins.length + anon.hidden.length + anon.locations.length + anon.interests.length + anon.mutedTopics.length > 0;
			const merged = browserStore("session")?.getItem(MERGED_FLAG);
			if (hasAnon && !merged) {
				const next = {
					...current,
					topics: union(current.topics, anon.topics).filter((t) => !union(current.mutedTopics, anon.mutedTopics).includes(t)),
					franchises: union(current.franchises, anon.franchises),
					pins: union(current.pins, anon.pins),
					hidden: union(current.hidden, anon.hidden),
					locations: union(current.locations, anon.locations, 3),
					interests: union(current.interests, anon.interests),
					mutedTopics: union(current.mutedTopics, anon.mutedTopics),
					feedBalance: current.feedBalance === "balanced" ? anon.feedBalance : current.feedBalance,
					sectionOrder: current.sectionOrder.length ? current.sectionOrder : anon.sectionOrder
				};
				try {
					current = loadedPrefs(await withTimeout(saveHomePrefsFn({ data: sanitizePrefs(next) }), PREFS_TIMEOUT_MS));
					clearAnonPrefs(browserStore("local"), browserStore("session"));
					browserStore("session")?.setItem(MERGED_FLAG, "1");
				} catch {}
			}
			setPrefs(current);
			setStatus("ready");
		}).catch(() => {
			if (cancelled) return;
			setPrefs(EMPTY_HOME_PREFS);
			setStatus("error");
		});
		return () => {
			cancelled = true;
		};
	}, [userId, isPending]);
	return {
		status,
		prefs,
		save: (0, import_react.useCallback)(async (next) => {
			if (!userId) {
				const clean = sanitizePrefs(next);
				setPrefs((p) => ({
					...clean,
					hiddenStories: p.hiddenStories,
					moreLike: [],
					lessLike: []
				}));
				writeAnonPrefs(clean, consentLevel(), browserStore("local"), browserStore("session"));
				return true;
			}
			try {
				const saved = await withTimeout(saveHomePrefsFn({ data: sanitizePrefs(next) }), PREFS_TIMEOUT_MS);
				setPrefs(loadedPrefs(saved));
				setStatus("ready");
				return true;
			} catch {
				return false;
			}
		}, [userId]),
		reset: (0, import_react.useCallback)(async () => {
			if (!userId) {
				clearAnonPrefs(browserStore("local"), browserStore("session"));
				setPrefs({ ...EMPTY_HOME_PREFS });
				return true;
			}
			try {
				await withTimeout(resetHomePrefsFn(), PREFS_TIMEOUT_MS);
				setPrefs({ ...EMPTY_HOME_PREFS });
				setStatus("ready");
				return true;
			} catch {
				return false;
			}
		}, [userId]),
		setStoryHidden: (0, import_react.useCallback)(async (storyId, hidden) => {
			if (!userId) return false;
			try {
				const saved = await withTimeout(setStoryFeedbackFn({ data: {
					storyId,
					hidden
				} }), PREFS_TIMEOUT_MS);
				setPrefs(loadedPrefs(saved));
				return true;
			} catch {
				return false;
			}
		}, [userId]),
		setTopicFeedback: (0, import_react.useCallback)(async (topic, mode) => {
			if (!userId) return false;
			try {
				const saved = await withTimeout(setTopicFeedbackFn({ data: {
					topic,
					mode
				} }), PREFS_TIMEOUT_MS);
				setPrefs(loadedPrefs(saved));
				return true;
			} catch {
				return false;
			}
		}, [userId]),
		recentCategories,
		isAnonymous: !userId,
		readStoryIds
	};
}
//#endregion
//#region src/components/personalize-panel.tsx
/**
* "Personalize homepage" panel (strategy sections 3, 6 and 14). A lightweight dialog,
* not a second dashboard. Every control is reversible, and every hidden section can be
* shown again. Works for signed-out visitors (choices stay on the device) and for
* signed-in readers (choices are stored to their account).
*/
var import_jsx_runtime = require_jsx_runtime();
var BALANCE_LABELS = {
	balanced: "Balanced (default)",
	latest: "More latest news",
	interests: "More from my interests"
};
var GROUP_LABELS = {
	team: "Teams and leagues",
	sector: "Business sectors",
	career: "Career fields",
	recipe: "Recipe types",
	hope: "Hope themes"
};
function toggle(list, key) {
	return list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
}
function move(list, key, dir) {
	const i = list.indexOf(key);
	const j = i + dir;
	if (i < 0 || j < 0 || j >= list.length) return list;
	const next = [...list];
	[next[i], next[j]] = [next[j], next[i]];
	return next;
}
function PersonalizePanel({ open, prefs, signedIn, onClose, onSave, onReset }) {
	const [draft, setDraft] = (0, import_react.useState)(prefs);
	const [topics, setTopics] = (0, import_react.useState)([]);
	const [franchises, setFranchises] = (0, import_react.useState)([]);
	const [services, setServices] = (0, import_react.useState)([]);
	const [editorial, setEditorial] = (0, import_react.useState)([]);
	const [authors, setAuthors] = (0, import_react.useState)([]);
	const [message, setMessage] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const dialogRef = (0, import_react.useRef)(null);
	const firstRef = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		setDraft(prefs);
		setMessage("");
		listTopicBarFn().then((rows) => setTopics((Array.isArray(rows) ? rows : []).map((r) => ({
			key: String(r.slug),
			label: String(r.label)
		})))).catch(() => setTopics([]));
		listAllFranchisesFn().then((rows) => setFranchises((Array.isArray(rows) ? rows : []).map((r) => ({
			key: String(r.slug),
			label: String(r.name)
		})))).catch(() => setFranchises([]));
		listPublicNavFn({ data: { location: "top" } }).then((r) => setServices(buildServiceDirectory(Array.isArray(r) ? r : r?.links || []).map((e) => ({
			key: e.href,
			label: e.label
		})))).catch(() => setServices([]));
		getHomepageEditorialSectionsFn({ data: { limitSections: 40 } }).then((rows) => setEditorial((Array.isArray(rows) ? rows : []).map((s) => ({
			key: `ed:${s.slug}`,
			label: String(s.title || s.slug)
		})))).catch(() => setEditorial([]));
		if (signedIn) getFollowedAuthorsFn().then((rows) => setAuthors((Array.isArray(rows) ? rows : []).map((r) => ({
			key: String(r.key),
			label: String(r.name)
		})))).catch(() => setAuthors([]));
		else setAuthors([]);
		setTimeout(() => firstRef.current?.focus(), 0);
	}, [open]);
	(0, import_react.useEffect)(() => {
		if (!open) return;
		const onKey = (e) => {
			if (e.key === "Escape") {
				onClose();
				return;
			}
			if (e.key === "Tab" && dialogRef.current) {
				const items = Array.from(dialogRef.current.querySelectorAll("button, input, select, a[href]")).filter((el) => !el.hasAttribute("disabled"));
				if (!items.length) return;
				const first = items[0];
				const last = items[items.length - 1];
				if (e.shiftKey && document.activeElement === first) {
					e.preventDefault();
					last.focus();
				} else if (!e.shiftKey && document.activeElement === last) {
					e.preventDefault();
					first.focus();
				}
			}
		};
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [open, onClose]);
	if (!open) return null;
	const displayOrder = [...draft.sectionOrder.filter((k) => ORDERABLE_SECTION_KEYS.includes(k)), ...ORDERABLE_SECTION_KEYS.filter((k) => !draft.sectionOrder.includes(k))];
	const hideable = HOME_SECTIONS.filter((s) => s.hideable && s.key !== "platform-modules");
	const save = async () => {
		setBusy(true);
		const ok = await onSave({
			...draft,
			sectionOrder: displayOrder
		});
		setBusy(false);
		if (ok) onClose();
		else setMessage("We could not save your choices. Please try again.");
	};
	const reset = async () => {
		setBusy(true);
		const ok = await onReset();
		setBusy(false);
		if (ok) {
			setDraft({ ...EMPTY_HOME_PREFS });
			onClose();
		} else setMessage("We could not reset your choices. Please try again.");
	};
	const unfollowAuthor = async (key) => {
		try {
			await toggleFollowFn({ data: {
				type: "author",
				key
			} });
			setAuthors((a) => a.filter((x) => x.key !== key));
		} catch {
			setMessage("We could not change that follow. Please try again.");
		}
	};
	const chip = (checked, disabled, label, onChange, key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold " + (disabled ? "cursor-not-allowed border-neutral-200 text-neutral-400" : "cursor-pointer border-neutral-300"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "checkbox",
			className: "accent-rose-700",
			disabled,
			checked,
			onChange
		}), label]
	}, key);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4",
		onMouseDown: (e) => {
			if (e.target === e.currentTarget) onClose();
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: dialogRef,
			role: "dialog",
			"aria-modal": "true",
			"aria-labelledby": "personalize-title",
			className: "flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white text-neutral-900 shadow-2xl sm:rounded-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-3 border-b border-neutral-200 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "personalize-title",
						className: "font-serif text-xl font-bold",
						children: "Personalize your homepage"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-xs text-neutral-600",
						children: [signedIn ? "Your choices are saved to your account." : "Your choices stay on this device. Sign in to keep them with your account.", " Every service stays in All services."]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						ref: firstRef,
						type: "button",
						onClick: onClose,
						className: "rounded-md border border-neutral-300 px-3 py-1 text-sm font-semibold hover:bg-neutral-100",
						"aria-label": "Close personalize panel",
						children: "Close"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6 overflow-y-auto p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "text-sm font-bold",
								children: "Topics you follow"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-xs text-neutral-600",
								children: "Your front page and trending rails favour these topics."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [topics.map((t) => chip(draft.topics.includes(t.key), draft.mutedTopics.includes(t.key), t.label, () => setDraft({
									...draft,
									topics: toggle(draft.topics, t.key)
								}), `t-${t.key}`)), !topics.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-neutral-500",
									children: "Topics are unavailable right now."
								}) : null]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "text-sm font-bold",
								children: "Topics you want less of"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-xs text-neutral-600",
								children: "A muted topic never appears in your personal blocks. Breaking news still does."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: topics.map((t) => chip(draft.mutedTopics.includes(t.key), false, t.label, () => setDraft({
									...draft,
									mutedTopics: toggle(draft.mutedTopics, t.key),
									topics: draft.mutedTopics.includes(t.key) ? draft.topics : draft.topics.filter((x) => x !== t.key)
								}), `m-${t.key}`))
							})
						] }),
						INTEREST_GROUPS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-bold",
							children: GROUP_LABELS[g]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: INTEREST_CATALOGUE[g].map((it) => {
								const key = interestKey(g, it.value);
								return chip(draft.interests.includes(key), false, it.label, () => setDraft({
									...draft,
									interests: toggle(draft.interests, key)
								}), `i-${key}`);
							})
						})] }, g)),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "text-sm font-bold",
								children: "Job preferences"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-xs text-neutral-600",
								children: "Used to order the jobs band. Your CV skills are used too, when you have a CV."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [EMPLOYMENT_TYPES.map((e) => chip(draft.jobPrefs.includes(`employment:${e.value}`), false, e.label, () => setDraft({
									...draft,
									jobPrefs: toggle(draft.jobPrefs, `employment:${e.value}`)
								}), `je-${e.value}`)), EXPERIENCE_LEVELS.map((e) => chip(draft.jobPrefs.includes(`experience:${e.value}`), false, e.label, () => setDraft({
									...draft,
									jobPrefs: toggle(draft.jobPrefs, `experience:${e.value}`)
								}), `jx-${e.value}`))]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
								className: "text-sm font-bold",
								children: [
									"Your counties (up to ",
									3,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-xs text-neutral-600",
								children: "Local stories from these counties rise in your feed. Choosing a county is optional and explains why it helps."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex flex-wrap gap-2",
								children: KENYA_COUNTIES.map((c) => {
									const key = locationSlug(c);
									const chosen = draft.locations.includes(key);
									return chip(chosen, !chosen && draft.locations.length >= 3, c, () => setDraft({
										...draft,
										locations: toggle(draft.locations, key)
									}), `c-${key}`);
								})
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-bold",
							children: "Franchises you follow"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: [franchises.map((f) => chip(draft.franchises.includes(f.key), false, f.label, () => setDraft({
								...draft,
								franchises: toggle(draft.franchises, f.key)
							}), `f-${f.key}`)), !franchises.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-neutral-500",
								children: "Franchises are unavailable right now."
							}) : null]
						})] }),
						signedIn ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-bold",
							children: "Authors and columnists you follow"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-2 space-y-1 text-sm",
							children: [authors.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: a.label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => unfollowAuthor(a.key),
									className: "rounded-md border border-neutral-300 px-2 py-0.5 text-xs font-semibold hover:bg-neutral-100",
									children: "Unfollow"
								})]
							}, a.key)), !authors.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-xs text-neutral-500",
								children: "You are not following any authors yet. Follow a columnist from their story page."
							}) : null]
						})] }) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
								className: "text-sm font-bold",
								children: [
									"Pinned services (up to ",
									8,
									")"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-xs text-neutral-600",
								children: "Pinned services appear first in your quick links. The full directory never changes."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [services.map((s) => {
									const pinned = draft.pins.includes(s.key);
									return chip(pinned, !pinned && draft.pins.length >= 8, s.label, () => setDraft({
										...draft,
										pins: toggle(draft.pins, s.key)
									}), `p-${s.key}`);
								}), !services.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-neutral-500",
									children: "Services are unavailable right now."
								}) : null]
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "text-sm font-bold",
								children: "Homepage sections"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-2 text-xs text-neutral-600",
								children: "Hide a section, show it again, or move a lower-page block up or down. Breaking news and sponsored placements are always shown."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2 sm:grid-cols-2",
								children: [hideable.map((s) => chip(!draft.hidden.includes(s.key), false, `Show ${s.label}`, () => setDraft({
									...draft,
									hidden: toggle(draft.hidden, s.key)
								}), `h-${s.key}`)), editorial.map((s) => chip(!draft.hidden.includes(s.key), false, `Show ${s.label}`, () => setDraft({
									...draft,
									hidden: toggle(draft.hidden, s.key)
								}), `h-${s.key}`))]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "mt-4 space-y-1 text-sm",
								"aria-label": "Order of lower-page blocks",
								children: displayOrder.map((k, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center justify-between gap-2 rounded-lg border border-neutral-200 px-2 py-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
										i + 1,
										". ",
										ORDERABLE_LABELS[k] ?? k
									] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "flex gap-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": `Move ${ORDERABLE_LABELS[k] ?? k} up`,
											disabled: i === 0,
											onClick: () => setDraft({
												...draft,
												sectionOrder: move(displayOrder, k, -1)
											}),
											className: "rounded border border-neutral-300 px-2 py-0.5 text-xs disabled:opacity-40",
											children: "Up"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											"aria-label": `Move ${ORDERABLE_LABELS[k] ?? k} down`,
											disabled: i === displayOrder.length - 1,
											onClick: () => setDraft({
												...draft,
												sectionOrder: move(displayOrder, k, 1)
											}),
											className: "rounded border border-neutral-300 px-2 py-0.5 text-xs disabled:opacity-40",
											children: "Down"
										})]
									})]
								}, k))
							})
						] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-bold",
							children: "Feed balance"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-2 flex flex-wrap gap-2",
							children: FEED_BALANCES.map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									name: "feed-balance",
									className: "accent-rose-700",
									checked: draft.feedBalance === b,
									onChange: () => setDraft({
										...draft,
										feedBalance: b
									})
								}), BALANCE_LABELS[b]]
							}, b))
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-neutral-600",
							children: [
								"Notifications are controlled separately.",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/notifications",
									className: "font-semibold text-rose-700 underline",
									onClick: onClose,
									children: "Manage notification preferences"
								})
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: reset,
						disabled: busy,
						className: "rounded-md px-3 py-2 text-sm font-semibold text-neutral-700 underline disabled:opacity-50",
						children: "Reset to default homepage"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							role: "status",
							className: "text-xs text-rose-700",
							children: message
						}) : null, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: save,
							disabled: busy,
							className: "rounded-md bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-50",
							children: busy ? "Saving…" : "Save choices"
						})]
					})]
				})
			]
		})
	});
}
//#endregion
export { groupServices as a, buildServiceDirectory as i, useHomePrefs as n, searchServices as o, getMyContextFn as r, PersonalizePanel as t };

//# sourceMappingURL=personalize-panel-nr4bSRf-.js.map