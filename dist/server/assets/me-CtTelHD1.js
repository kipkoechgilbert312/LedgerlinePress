import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { vt as listMeDirectoryFn } from "./api-functions-CuxPHAhH.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as AuthModalTrigger } from "./auth-modal-Dy3bVvoR.js";
import { n as SiteFrame } from "./site-frame-BnTsK9W6.js";
//#region src/routes/me.tsx?tsr-split=component
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var GROUP_ORDER = [
	"account",
	"community",
	"products",
	"hubs",
	"kitchen",
	"join",
	"company",
	"legal"
];
var GROUP_META = {
	account: {
		label: "Your account",
		hint: "Dashboard, earnings and saved items",
		accent: "from-slate-900 to-slate-700",
		icon: "◆"
	},
	community: {
		label: "Community reporting",
		hint: "Local news from readers",
		accent: "from-rose-800 to-rose-600",
		icon: "◎"
	},
	products: {
		label: "Products & careers",
		hint: "Jobs, marketplace and learning",
		accent: "from-indigo-800 to-indigo-600",
		icon: "▣"
	},
	hubs: {
		label: "Hubs & lifestyle",
		hint: "Entertainment, hope, events and more",
		accent: "from-fuchsia-800 to-fuchsia-600",
		icon: "◈"
	},
	kitchen: {
		label: "Kitchen & recipes",
		hint: "Cook, share and earn from recipes",
		accent: "from-amber-700 to-orange-600",
		icon: "✿"
	},
	join: {
		label: "Join & contribute",
		hint: "Write, cook or report with us",
		accent: "from-emerald-800 to-emerald-600",
		icon: "✦"
	},
	company: {
		label: "Company",
		hint: "About the newsroom",
		accent: "from-sky-800 to-sky-600",
		icon: "◉"
	},
	legal: {
		label: "Legal & policies",
		hint: "Privacy, terms and standards",
		accent: "from-neutral-700 to-neutral-500",
		icon: "☰"
	}
};
var FALLBACK = [
	{
		id: "a1",
		groupKey: "account",
		label: "My dashboard",
		href: "/my-dashboard",
		blurb: "Role home and tools"
	},
	{
		id: "a2",
		groupKey: "account",
		label: "Author studio",
		href: "/author/dashboard",
		blurb: "Write and earn"
	},
	{
		id: "a3",
		groupKey: "account",
		label: "Bookmarks",
		href: "/bookmarks",
		blurb: "Saved stories"
	},
	{
		id: "a4",
		groupKey: "account",
		label: "Reader rewards",
		href: "/earn",
		blurb: "Engage and earn"
	},
	{
		id: "c1",
		groupKey: "community",
		label: "Community Reporter",
		href: "/reporters/join",
		blurb: "Submit local news"
	},
	{
		id: "c2",
		groupKey: "community",
		label: "Reporter updates",
		href: "/reporters",
		blurb: "Latest from the field"
	},
	{
		id: "c3",
		groupKey: "community",
		label: "Open feed",
		href: "/open-feed",
		blurb: "Live status updates"
	},
	{
		id: "c4",
		groupKey: "community",
		label: "Report activity",
		href: "/report",
		blurb: "Report scams or copied content"
	},
	{
		id: "p1",
		groupKey: "products",
		label: "CareerBridge Jobs",
		href: "/jobs",
		blurb: "Vacancies & internships"
	},
	{
		id: "p2",
		groupKey: "products",
		label: "SokoHub",
		href: "/classifieds",
		blurb: "Buy, sell & advertise"
	},
	{
		id: "p3",
		groupKey: "products",
		label: "EventsHub",
		href: "/events",
		blurb: "Concerts & workshops"
	},
	{
		id: "p4",
		groupKey: "products",
		label: "BizConnect",
		href: "/directory",
		blurb: "Business directory"
	},
	{
		id: "p5",
		groupKey: "products",
		label: "StudyHub",
		href: "/courses",
		blurb: "Courses & resources"
	},
	{
		id: "h1",
		groupKey: "hubs",
		label: "Entertainment",
		href: "/entertainment",
		blurb: "Memes, clips & culture"
	},
	{
		id: "h2",
		groupKey: "hubs",
		label: "HeartBridge",
		href: "/heartbridge",
		blurb: "Advice & connections"
	},
	{
		id: "h3",
		groupKey: "hubs",
		label: "Hope Stories",
		href: "/hope",
		blurb: "Help & solidarity"
	},
	{
		id: "h4",
		groupKey: "hubs",
		label: "Wealth Builder",
		href: "/savings",
		blurb: "Money tools"
	},
	{
		id: "h5",
		groupKey: "hubs",
		label: "Advertise",
		href: "/advertise",
		blurb: "Reach readers"
	},
	{
		id: "k1",
		groupKey: "kitchen",
		label: "Recipe writer guidelines",
		href: "/page/recipe_guidelines",
		blurb: "What to write & how to submit"
	},
	{
		id: "k2",
		groupKey: "kitchen",
		label: "Earn with recipes",
		href: "/page/recipe_earnings",
		blurb: "How recipe chefs get paid"
	},
	{
		id: "j1",
		groupKey: "join",
		label: "Become an author",
		href: "/register/author",
		blurb: "Write for the press"
	},
	{
		id: "j2",
		groupKey: "join",
		label: "Author guidelines",
		href: "/page/author_guidelines",
		blurb: "Standards & pay"
	},
	{
		id: "j3",
		groupKey: "join",
		label: "Register as employer",
		href: "/register/employer",
		blurb: "Hire on CareerBridge"
	},
	{
		id: "co1",
		groupKey: "company",
		label: "About",
		href: "/about",
		blurb: "Our newsroom"
	},
	{
		id: "co2",
		groupKey: "company",
		label: "Contact",
		href: "/contact",
		blurb: "Reach the desk"
	},
	{
		id: "co3",
		groupKey: "company",
		label: "Help centre",
		href: "/help",
		blurb: "Support"
	},
	{
		id: "l1",
		groupKey: "legal",
		label: "Privacy",
		href: "/privacy"
	},
	{
		id: "l2",
		groupKey: "legal",
		label: "Terms",
		href: "/terms"
	},
	{
		id: "l3",
		groupKey: "legal",
		label: "Editorial standards",
		href: "/ethics"
	},
	{
		id: "l4",
		groupKey: "legal",
		label: "Copyright & DMCA",
		href: "/copyright"
	},
	{
		id: "l5",
		groupKey: "legal",
		label: "Hope · About",
		href: "/hope/about"
	},
	{
		id: "l6",
		groupKey: "legal",
		label: "Hope · Terms",
		href: "/hope/terms"
	},
	{
		id: "l7",
		groupKey: "legal",
		label: "Hope · Privacy",
		href: "/hope/privacy"
	},
	{
		id: "l8",
		groupKey: "legal",
		label: "Hope · Guidelines",
		href: "/hope/guidelines"
	}
];
function MePage() {
	const { user } = useCurrentUserState();
	const [links, setLinks] = (0, import_react.useState)(FALLBACK);
	(0, import_react.useEffect)(() => {
		let cancelled = false;
		listMeDirectoryFn().then((rows) => {
			if (cancelled || !Array.isArray(rows) || !rows.length) return;
			const mapped = rows.map((r) => ({
				id: String(r.id),
				groupKey: String(r.groupKey || r.group_key || "other"),
				label: String(r.label),
				href: String(r.href),
				blurb: r.blurb || r.description || void 0
			}));
			if (!mapped.some((m) => m.groupKey === "kitchen" || /recipe/i.test(m.href))) mapped.push(...FALLBACK.filter((f) => f.groupKey === "kitchen"));
			setLinks(mapped);
		}).catch(() => {});
		return () => {
			cancelled = true;
		};
	}, []);
	const groups = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		for (const l of links) {
			const k = l.groupKey || "other";
			if (!map.has(k)) map.set(k, []);
			map.get(k).push(l);
		}
		return map;
	}, [links]);
	const orderedKeys = [...GROUP_ORDER.filter((k) => groups.has(k)), ...[...groups.keys()].filter((k) => !GROUP_ORDER.includes(k))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-rose-950 px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-rose-500/20 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute -bottom-20 left-10 h-40 w-40 rounded-full bg-amber-400/10 blur-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-bold uppercase tracking-[0.2em] text-rose-200/90",
					children: "Personal directory"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-3xl font-bold tracking-tight sm:text-4xl",
					children: "Me"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-xl text-sm text-slate-300 sm:text-base",
					children: "Everything you need across LedgerlinePress — products, recipes kitchen, hubs, and account tools — organised in one place."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap gap-2",
					children: [user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/my-dashboard",
						className: "inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 no-underline shadow-lg shadow-black/20 transition hover:bg-rose-50",
						children: "Open dashboard"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
						mode: "login",
						className: "inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 shadow-lg shadow-black/20",
						children: "Sign in"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthModalTrigger, {
						mode: "register",
						className: "inline-flex items-center rounded-full border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur",
						children: "Create account"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/recipes",
						className: "inline-flex items-center rounded-full border border-amber-300/40 bg-amber-500/20 px-5 py-2.5 text-sm font-semibold text-amber-50 no-underline backdrop-blur hover:bg-amber-500/30",
						children: "✿ Recipes kitchen"
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-10 space-y-10",
			children: orderedKeys.map((key) => {
				const meta = GROUP_META[key] || {
					label: key,
					hint: "",
					accent: "from-slate-800 to-slate-600",
					icon: "•"
				};
				const items = groups.get(key) || [];
				if (!items.length) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": `me-${key}`,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-4 flex items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br text-sm text-white shadow-md " + meta.accent,
								"aria-hidden": true,
								children: meta.icon
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: `me-${key}`,
								className: "font-serif text-xl font-bold tracking-tight text-slate-900",
								children: meta.label
							}), meta.hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-slate-500",
								children: meta.hint
							}) : null] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "hidden text-[11px] font-semibold uppercase tracking-wider text-slate-400 sm:inline",
							children: [items.length, " links"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "grid gap-2.5 sm:grid-cols-2",
						children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: item.href,
							className: "group flex items-center gap-3 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 no-underline shadow-sm transition hover:-translate-y-0.5 hover:border-rose-200 hover:shadow-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-semibold text-slate-900 group-hover:text-rose-800",
									children: item.label
								}), item.blurb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "mt-0.5 block text-xs text-slate-500 line-clamp-1",
									children: item.blurb
								}) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 text-slate-400 transition group-hover:bg-rose-50 group-hover:text-rose-700",
								children: "→"
							})]
						}) }, item.id))
					})]
				}, key);
			})
		})]
	}) });
}
//#endregion
export { MePage as component };

//# sourceMappingURL=me-CtTelHD1.js.map