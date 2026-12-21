import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { S as jobsSearchFn } from "./api-functions-CAmKKfK4.js";
import { i as relativeTime } from "./format-hOCwUd0d.js";
import { t as DistributionPlacement } from "./distribution-placement-BrIgHne3.js";
import { t as Route } from "./jobs-BKzi1_Wj.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
import { t as PageAd } from "./page-ad-Dzkze9hR.js";
//#region src/lib/news/currency-detect.ts
var import_react = /* @__PURE__ */ __toESM(require_react());
/**
* Currency for CareerBridge jobs.
* Defaults to Kenyan shillings (KES). Uses timezone + locale country when available.
*/
var COUNTRY_CURRENCY = {
	KE: "KES",
	UG: "UGX",
	TZ: "TZS",
	RW: "RWF",
	BI: "BIF",
	SS: "SSP",
	ET: "ETB",
	NG: "NGN",
	GH: "GHS",
	ZA: "ZAR",
	US: "USD",
	GB: "GBP",
	UK: "GBP",
	CA: "CAD",
	AU: "AUD",
	IN: "INR",
	AE: "AED",
	DE: "EUR",
	FR: "EUR",
	NL: "EUR",
	IE: "EUR"
};
var TZ_CURRENCY = {
	"Africa/Nairobi": "KES",
	"Africa/Kampala": "UGX",
	"Africa/Dar_es_Salaam": "TZS",
	"Africa/Kigali": "RWF",
	"Africa/Lagos": "NGN",
	"Africa/Accra": "GHS",
	"Africa/Johannesburg": "ZAR",
	"America/New_York": "USD",
	"America/Los_Angeles": "USD",
	"Europe/London": "GBP",
	"Europe/Paris": "EUR",
	"Asia/Dubai": "AED",
	"Asia/Kolkata": "INR"
};
/** Format job salary amounts stored as major currency units (not cents). */
function formatJobSalary(min, max, currency) {
	const cur = (currency || "KES").toUpperCase().slice(0, 8);
	const a = Number(min) || 0;
	const b = Number(max) || 0;
	if (!a && !b) return "Salary negotiable";
	const fmt = (n) => n.toLocaleString("en-KE", { maximumFractionDigits: 0 });
	if (a && b && a !== b) return `${cur} ${fmt(a)} – ${cur} ${fmt(b)}`;
	if (a) return `${cur} ${fmt(a)}+`;
	return `${cur} ${fmt(b)}`;
}
/**
* Best-effort visitor currency.
* Prefer timezone (reliable on mobile), then locale region; never guess GBP from bare "en".
* Default remains KES for LedgerlinePress.
*/
function detectClientCurrency() {
	if (typeof window === "undefined") return "KES";
	try {
		const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
		if (tz && TZ_CURRENCY[tz]) return TZ_CURRENCY[tz];
		if (/Nairobi|Kenya/i.test(tz)) return "KES";
		if (/Kampala|Uganda/i.test(tz)) return "UGX";
		if (/Dar_es_Salaam|Dodoma|Tanzania/i.test(tz)) return "TZS";
		if (/Kigali|Rwanda/i.test(tz)) return "RWF";
		if (/Lagos|Nigeria/i.test(tz)) return "NGN";
		if (/Johannesburg|Cape_Town/i.test(tz)) return "ZAR";
		const region = ((navigator.language || navigator.userLanguage || "").split("-")[1] || "").toUpperCase();
		if (region && COUNTRY_CURRENCY[region]) return COUNTRY_CURRENCY[region];
	} catch {}
	return "KES";
}
var JOB_CATEGORIES = [
	"Technology",
	"Data & Analytics",
	"DevOps & Cloud",
	"Engineering",
	"Marketing",
	"Human Resources",
	"Sales",
	"Finance & Accounting",
	"Healthcare",
	"Education",
	"Hospitality",
	"Logistics",
	"Legal",
	"Media & Communications",
	"Agriculture",
	"Government",
	"NGO & Development",
	"Customer Support",
	"Design & Creative",
	"Internships",
	"Other"
];
//#endregion
//#region src/components/job-card.tsx
/**
* CareerBridge job discovery card — premium, professional, responsive.
* Clean white cards, refined badges, subtle elevation. Mobile + desktop.
*/
var import_jsx_runtime = require_jsx_runtime();
function parseSkills(raw) {
	if (!raw) return [];
	if (Array.isArray(raw)) return raw.map(String).filter(Boolean).slice(0, 5);
	try {
		const j = JSON.parse(raw);
		if (Array.isArray(j)) return j.map(String).slice(0, 5);
	} catch {}
	return String(raw).split(/[,|]/).map((s) => s.trim()).filter(Boolean).slice(0, 5);
}
function JobCard({ job, compact }) {
	const skills = parseSkills(job.skills);
	const place = job.city || job.location || "Kenya";
	const type = job.employmentType || "Full-time";
	const when = job.publishedOn || job.publishedAt || job.createdAt || "";
	const salary = formatJobSalary(job.salaryMin, job.salaryMax, job.currency || "KES");
	const company = job.companyName || "Employer";
	const arrangement = job.arrangement || "";
	const hasBadges = job.isBoosted || job.isUrgent || job.isPremium || job.isFeatured;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "group relative flex h-full flex-col overflow-hidden rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)] " + (compact ? " min-w-[280px] max-w-[320px] shrink-0" : ""),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-medium tracking-wide text-slate-400",
					children: when ? relativeTime(when) || when.slice(0, 10) : "Open"
				}), hasBadges ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-end gap-1.5",
					children: [
						job.isBoosted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-700 ring-1 ring-violet-200/60",
							children: "Boosted"
						}) : null,
						job.isUrgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-700 ring-1 ring-amber-200/60",
							children: "Urgent"
						}) : null,
						job.isPremium || job.isFeatured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white",
							children: "Featured"
						}) : null
					]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex items-start gap-3.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50 ring-1 ring-slate-200/80",
					children: job.companyLogo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: job.companyLogo,
						alt: "",
						className: "h-full w-full object-cover",
						loading: "lazy"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-base font-semibold text-slate-600",
						children: company.slice(0, 1).toUpperCase()
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-[15px] font-semibold leading-snug tracking-tight text-slate-900",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/jobs/$slug",
							params: { slug: job.slug },
							className: "text-inherit no-underline transition-colors hover:text-teal-700",
							children: job.title
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 flex flex-wrap items-center gap-1.5 text-[13px] text-slate-500",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-slate-700",
							children: company
						}), job.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-100",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
								className: "h-2.5 w-2.5",
								viewBox: "0 0 12 12",
								fill: "currentColor",
								"aria-hidden": true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M10.28 2.28a1 1 0 0 1 0 1.42l-5 5a1 1 0 0 1-1.42 0l-2-2a1 1 0 1 1 1.42-1.42L4.5 6.6l4.36-4.32a1 1 0 0 1 1.42 0z" })
							}), "Verified"]
						}) : null]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, { children: type }),
					arrangement ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, { children: arrangement }) : null,
					job.experience ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, { children: job.experience }) : null,
					job.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, { children: job.category }) : null
				]
			}),
			skills.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-1.5",
				children: skills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-md bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/60",
					children: s
				}, s))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-auto flex flex-wrap items-end justify-between gap-3 pt-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[15px] font-semibold tracking-tight text-slate-900",
						children: salary
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 flex items-center gap-1 text-[11px] text-slate-400",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							className: "h-3 w-3 shrink-0",
							viewBox: "0 0 16 16",
							fill: "currentColor",
							"aria-hidden": true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fillRule: "evenodd",
								d: "M8 1a5 5 0 0 0-5 5c0 3.5 5 9 5 9s5-5.5 5-9a5 5 0 0 0-5-5zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4z",
								clipRule: "evenodd"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "truncate",
							children: [place, job.applicationDeadline || job.expiresAt ? ` · closes ${(job.applicationDeadline || job.expiresAt || "").toString().slice(0, 10)}` : ""]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/jobs/$slug",
					params: { slug: job.slug },
					className: "inline-flex shrink-0 items-center rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white no-underline shadow-sm transition-colors group-hover:bg-teal-700",
					children: "Details"
				})]
			})
		]
	});
}
function Chip({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "rounded-md bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/70",
		children
	});
}
/** Horizontal rail of job cards — premium section header */
function JobRail({ title, subtitle, jobs, countLabel }) {
	if (!jobs.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-12",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-4 flex flex-wrap items-end justify-between gap-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "text-lg font-semibold tracking-tight text-slate-900 sm:text-xl",
				children: [title, countLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-2 align-middle text-sm font-medium text-teal-600",
					children: countLabel
				}) : null]
			}), subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-0.5 text-sm text-slate-500",
				children: subtitle
			}) : null] })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "-mx-1 flex gap-4 overflow-x-auto px-1 pb-3 [scrollbar-width:thin] [scrollbar-color:theme(colors.slate.300)_transparent]",
			children: jobs.map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobCard, {
				job: j,
				compact: true
			}, j.id || j.slug))
		})]
	});
}
//#endregion
//#region src/routes/jobs/index.tsx?tsr-split=component
/**
* CareerBridge — premium job discovery homepage.
* Dynamic sections, filters, SEO, ads. Ranking: Boosted → Urgent → Premium → Newest.
*/
function asJob(j, i) {
	return {
		id: j.id || j.slug || String(i),
		slug: j.slug || j.id,
		title: j.title || "Role",
		companyName: j.companyName || j.company_name || j.organization,
		companyLogo: j.companyLogo || j.company_logo || j.logoUrl,
		category: j.category || j.categoryName,
		city: j.city || j.location,
		location: j.location || j.city,
		employmentType: j.employmentType || j.employment_type || j.type,
		experience: j.experience || j.experienceLevel,
		arrangement: j.arrangement || j.workplace || j.workArrangement,
		salaryMin: j.salaryMin ?? j.salary_min,
		salaryMax: j.salaryMax ?? j.salary_max,
		currency: j.currency || "KES",
		skills: j.skills,
		isPremium: Boolean(j.isPremium || j.is_premium || j.premium),
		isBoosted: Boolean(j.isBoosted || j.is_boosted || j.boosted),
		isUrgent: Boolean(j.isUrgent || j.is_urgent || j.urgent),
		isFeatured: Boolean(j.isFeatured || j.featured),
		publishedOn: j.publishedOn || j.published_at || j.publishedAt || j.createdAt,
		publishedAt: j.publishedAt || j.published_at,
		applicationDeadline: j.applicationDeadline || j.application_deadline || j.deadline,
		expiresAt: j.expiresAt || j.expires_at,
		views: Number(j.views || j.view_count || 0),
		verified: Boolean(j.verified || j.companyVerified || j.company_verified),
		tone: i
	};
}
function sortDiscovery(list) {
	return [...list].sort((a, b) => {
		const score = (j) => (j.isBoosted ? 1e3 : 0) + (j.isUrgent ? 400 : 0) + (j.isPremium || j.isFeatured ? 200 : 0);
		const d = score(b) - score(a);
		if (d) return d;
		const ta = Date.parse(String(a.publishedOn || a.publishedAt || 0)) || 0;
		return (Date.parse(String(b.publishedOn || b.publishedAt || 0)) || 0) - ta;
	});
}
function JobsDiscoveryPage() {
	const { chrome, jobs: initial, meta, featured } = Route.useLoaderData();
	const all = (0, import_react.useMemo)(() => sortDiscovery((Array.isArray(initial) ? initial : []).map(asJob)), [initial]);
	const [q, setQ] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	const [empType, setEmpType] = (0, import_react.useState)("");
	const [arrangement, setArrangement] = (0, import_react.useState)("");
	const [experience, setExperience] = (0, import_react.useState)("");
	const [minSalary, setMinSalary] = (0, import_react.useState)(0);
	const [maxSalary, setMaxSalary] = (0, import_react.useState)(5e5);
	const [sort, setSort] = (0, import_react.useState)("relevance");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [results, setResults] = (0, import_react.useState)(null);
	const visitorCurrency = (0, import_react.useMemo)(() => detectClientCurrency(), []);
	const filteredLocal = (0, import_react.useMemo)(() => {
		let list = results ?? all;
		const ql = q.trim().toLowerCase();
		if (ql) list = list.filter((j) => j.title.toLowerCase().includes(ql) || (j.companyName || "").toLowerCase().includes(ql) || (j.category || "").toLowerCase().includes(ql) || (j.city || "").toLowerCase().includes(ql));
		if (category) list = list.filter((j) => (j.category || "").toLowerCase().includes(category.toLowerCase()));
		if (city) list = list.filter((j) => (j.city || j.location || "").toLowerCase().includes(city.toLowerCase()));
		if (empType) list = list.filter((j) => (j.employmentType || "").toLowerCase().includes(empType.toLowerCase()));
		if (arrangement) list = list.filter((j) => (j.arrangement || "").toLowerCase().includes(arrangement.toLowerCase()));
		if (experience) list = list.filter((j) => (j.experience || "").toLowerCase().includes(experience.toLowerCase()));
		if (minSalary > 0) list = list.filter((j) => (j.salaryMax || j.salaryMin || 0) >= minSalary);
		if (maxSalary < 5e5) list = list.filter((j) => !j.salaryMin || (j.salaryMin || 0) <= maxSalary);
		if (sort === "newest") list = [...list].sort((a, b) => (Date.parse(String(b.publishedOn || b.publishedAt || 0)) || 0) - (Date.parse(String(a.publishedOn || a.publishedAt || 0)) || 0));
		else if (sort === "salary") list = [...list].sort((a, b) => (b.salaryMax || b.salaryMin || 0) - (a.salaryMax || a.salaryMin || 0));
		else if (sort === "popular") list = [...list].sort((a, b) => (b.views || 0) - (a.views || 0));
		else if (sort === "closing") list = [...list].sort((a, b) => {
			return (Date.parse(String(a.applicationDeadline || a.expiresAt || "9999")) || 9e15) - (Date.parse(String(b.applicationDeadline || b.expiresAt || "9999")) || 9e15);
		});
		else list = sortDiscovery(list);
		return list;
	}, [
		all,
		results,
		q,
		category,
		city,
		empType,
		arrangement,
		experience,
		minSalary,
		maxSalary,
		sort
	]);
	async function runServerSearch() {
		setBusy(true);
		try {
			const list = await jobsSearchFn({ data: {
				q: q || void 0,
				category: category || void 0,
				city: city || void 0,
				type: empType || void 0,
				arrangement: arrangement || void 0,
				experience: experience || void 0,
				minSalary: minSalary || void 0,
				limit: 100
			} });
			setResults(sortDiscovery((Array.isArray(list) ? list : []).map(asJob)));
		} catch {
			setResults(null);
		} finally {
			setBusy(false);
		}
	}
	const featuredJobs = all.filter((j) => j.isPremium || j.isFeatured || j.isBoosted).slice(0, 12);
	const urgent = all.filter((j) => j.isUrgent).slice(0, 12);
	const fresh = sortDiscovery(all).slice(0, 12);
	const trending = [...all].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 12);
	const remote = all.filter((j) => /remote|hybrid|flexible/i.test(`${j.arrangement || ""} ${j.employmentType || ""}`)).slice(0, 12);
	const intern = all.filter((j) => /intern|graduate|entry/i.test(`${j.title} ${j.experience || ""} ${j.employmentType || ""}`)).slice(0, 12);
	const closingSoon = all.filter((j) => j.applicationDeadline || j.expiresAt).sort((a, b) => {
		return (Date.parse(String(a.applicationDeadline || a.expiresAt || "9999")) || 9e15) - (Date.parse(String(b.applicationDeadline || b.expiresAt || "9999")) || 9e15);
	}).slice(0, 12);
	const employers = featured?.employers || [];
	const jsonLd = {
		"@context": "https://schema.org",
		"@type": "ItemList",
		name: "CareerBridge job listings",
		numberOfItems: filteredLocal.length,
		itemListElement: filteredLocal.slice(0, 20).map((j, i) => ({
			"@type": "ListItem",
			position: i + 1,
			url: `/jobs/${j.slug}`,
			name: j.title
		}))
	};
	const jsonLdJobs = filteredLocal.slice(0, 8).map((j) => ({
		"@context": "https://schema.org",
		"@type": "JobPosting",
		title: j.title,
		datePosted: j.publishedAt || j.publishedOn,
		validThrough: j.applicationDeadline || j.expiresAt || void 0,
		employmentType: j.employmentType,
		hiringOrganization: {
			"@type": "Organization",
			name: j.companyName || "Employer",
			logo: j.companyLogo || void 0
		},
		jobLocation: {
			"@type": "Place",
			address: {
				"@type": "PostalAddress",
				addressLocality: j.city || j.location || "Kenya",
				addressCountry: "KE"
			}
		},
		baseSalary: j.salaryMin || j.salaryMax ? {
			"@type": "MonetaryAmount",
			currency: j.currency || "KES",
			value: {
				"@type": "QuantitativeValue",
				minValue: j.salaryMin || void 0,
				maxValue: j.salaryMax || void 0,
				unitText: "MONTH"
			}
		} : void 0,
		url: `/jobs/${j.slug}`
	}));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteFrame, {
		chrome,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLd) }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
				type: "application/ld+json",
				dangerouslySetInnerHTML: { __html: JSON.stringify(jsonLdJobs) }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative overflow-hidden border-b border-slate-800 bg-[#0a0f1a] text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-teal-900/20 via-transparent to-transparent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold uppercase tracking-[0.25em] text-teal-400/90",
							children: "CareerBridge"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 max-w-2xl text-3xl font-semibold tracking-tight leading-[1.15] sm:text-4xl lg:text-[2.75rem]",
							children: "Find work that fits your ambition"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-4 max-w-xl text-[15px] leading-relaxed text-slate-400",
							children: [
								"Search verified employers across Kenya and beyond. Filter by salary, location and type.",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
									className: "font-medium text-slate-100",
									children: "Never pay to apply."
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 rounded-2xl border border-white/10 bg-white p-3 shadow-2xl shadow-black/20 sm:p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-2.5 md:grid-cols-12",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " md:col-span-4 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400",
										placeholder: "Job title, skill or company",
										value: q,
										onChange: (e) => setQ(e.target.value)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass + " md:col-span-3 border-slate-200 bg-white text-slate-900 placeholder:text-slate-400",
										placeholder: "Location",
										value: city,
										onChange: (e) => setCity(e.target.value)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: inputClass + " md:col-span-3 border-slate-200 bg-white text-slate-900",
										value: category,
										onChange: (e) => setCategory(e.target.value),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "All categories"
											}),
											(JOB_CATEGORIES || []).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: typeof c === "string" ? c : c.name || c.slug,
												children: typeof c === "string" ? c : c.name || c.slug
											}, String(c))),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Technology",
												children: "Technology"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Finance",
												children: "Finance"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Healthcare",
												children: "Healthcare"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Education",
												children: "Education"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Sales",
												children: "Sales"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Operations",
												children: "Operations"
											})
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										disabled: busy,
										onClick: () => void runServerSearch(),
										className: "md:col-span-2 rounded-xl bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-500 disabled:opacity-60",
										children: busy ? "Searching…" : "Search jobs"
									})
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3.5 flex flex-wrap items-center gap-2 text-[11px]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600",
										children: ["Currency: ", visitorCurrency]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-600",
										children: [all.length, " open roles"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/career-resources",
										className: "rounded-full bg-teal-50 px-2.5 py-1 font-semibold text-teal-800 no-underline transition hover:bg-teal-100",
										children: "Career resources"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/services/cv-builder",
										className: "rounded-full bg-teal-50 px-2.5 py-1 font-semibold text-teal-800 no-underline transition hover:bg-teal-100",
										children: "CV builder"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/careers",
										className: "rounded-full bg-teal-50 px-2.5 py-1 font-semibold text-teal-800 no-underline transition hover:bg-teal-100",
										children: "Career advice"
									})
								]
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto max-w-7xl px-4 py-10 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
						pageKey: "jobs",
						className: "mb-8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
						placement: "jobs_top",
						className: "mb-8"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-10 lg:grid-cols-12",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
							className: "lg:col-span-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "sticky top-16 space-y-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)]",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-[11px] font-semibold uppercase tracking-[0.15em] text-slate-400",
										children: "Filters"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-700",
										children: "Employment type"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 space-y-1.5 text-sm",
										children: [
											"",
											"Full-time",
											"Part-time",
											"Contract",
											"Internship"
										].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "radio",
												name: "emp",
												checked: empType === t,
												onChange: () => setEmpType(t)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t || "Any" })]
										}, t || "any"))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-700",
										children: "Workplace"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-2 space-y-1.5 text-sm",
										children: [
											"",
											"Remote",
											"Hybrid",
											"On-site"
										].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "flex items-center gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "radio",
												name: "arr",
												checked: arrangement === t,
												onChange: () => setArrangement(t)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t || "Any" })]
										}, t || "any2"))
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-slate-700",
										children: "Experience"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: inputClass + " mt-1 w-full",
										value: experience,
										onChange: (e) => setExperience(e.target.value),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "",
												children: "Any level"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Entry",
												children: "Entry / Graduate"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Mid",
												children: "Mid-level"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Senior",
												children: "Senior"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "Lead",
												children: "Lead / Manager"
											})
										]
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs font-semibold text-slate-700",
											children: "Salary range (approx. monthly)"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-2 flex items-center gap-2 text-xs text-slate-600",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: minSalary.toLocaleString() }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "–" }),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: maxSalary.toLocaleString() })
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 0,
											max: 5e5,
											step: 5e3,
											value: minSalary,
											onChange: (e) => setMinSalary(Number(e.target.value)),
											className: "mt-1 w-full"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "range",
											min: 0,
											max: 5e5,
											step: 5e3,
											value: maxSalary,
											onChange: (e) => setMaxSalary(Number(e.target.value)),
											className: "w-full"
										})
									] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: btnClass + " w-full bg-slate-900 text-sm text-white",
										onClick: () => void runServerSearch(),
										children: "Apply filters"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "w-full text-xs font-semibold text-teal-800 underline",
										onClick: () => {
											setQ("");
											setCategory("");
											setCity("");
											setEmpType("");
											setArrangement("");
											setExperience("");
											setMinSalary(0);
											setMaxSalary(5e5);
											setResults(null);
											setSort("relevance");
										},
										children: "Reset"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold",
											children: "Safety notice"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1",
											children: "Legitimate employers never require payment to apply or to be shortlisted. Report fee requests via Me → Contact."
										})]
									})
								]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "lg:col-span-9",
							children: [
								!q && !results ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobRail, {
										title: "Featured opportunities",
										jobs: featuredJobs,
										countLabel: String(featuredJobs.length)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobRail, {
										title: "Urgent hiring",
										jobs: urgent
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobRail, {
										title: "Fresh opportunities",
										subtitle: "Newest published roles",
										jobs: fresh
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "my-6",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, { placement: "jobs_mid" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobRail, {
										title: "Most viewed",
										jobs: trending
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobRail, {
										title: "Remote & flexible",
										jobs: remote
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobRail, {
										title: "Internships & entry level",
										jobs: intern
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobRail, {
										title: "Closing soon",
										jobs: closingSoon
									})
								] }) : null,
								employers.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "mt-10",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "font-serif text-xl font-semibold text-slate-900",
										children: "Employer spotlight"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "mt-3 flex gap-3 overflow-x-auto pb-2",
										children: employers.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/companies",
											className: "flex min-w-[160px] flex-col items-center rounded-2xl border border-slate-200 bg-white p-4 text-center no-underline shadow-sm",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "flex h-12 w-12 items-center justify-center overflow-hidden rounded-full bg-slate-100",
													children: e.logoUrl || e.logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: e.logoUrl || e.logo,
														alt: "",
														className: "h-full w-full object-cover"
													}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "font-bold text-slate-600",
														children: String(e.name || "E").slice(0, 1)
													})
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-2 text-sm font-semibold text-slate-900",
													children: e.name
												}),
												e.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "mt-1 text-[10px] font-semibold text-emerald-700",
													children: "Verified"
												}) : null
											]
										}, e.id || e.slug))
									})]
								}) : null,
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "mt-10",
									id: "all-jobs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mb-4 flex flex-wrap items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "font-serif text-xl font-semibold text-slate-900 sm:text-2xl",
											children: [q || results ? "Search results" : "All open roles", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "ml-2 text-sm font-semibold text-teal-700",
												children: filteredLocal.length
											})]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-slate-500",
											children: "Ranked with boosted and urgent roles first"
										})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: inputClass + " text-sm",
											value: sort,
											onChange: (e) => setSort(e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "relevance",
													children: "Sort: Relevance"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "newest",
													children: "Newest"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "salary",
													children: "Salary"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "popular",
													children: "Most viewed"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "closing",
													children: "Closing soon"
												})
											]
										})]
									}), filteredLocal.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-3",
										children: filteredLocal.map((j, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobCard, { job: {
											...j,
											tone: i
										} }, j.id || j.slug))
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "rounded-xl border border-dashed border-slate-200 bg-slate-50/80 py-16 text-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-slate-800",
											children: "No roles match these filters"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1.5 text-sm text-slate-500",
											children: "Try widening location or salary range."
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "mt-12 grid gap-4 md:grid-cols-3",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Promo, {
											title: "Post a job",
											body: "Verified employers reach candidates on CareerBridge.",
											href: "/register/employer",
											cta: "Employer registration"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Promo, {
											title: "CV builder",
											body: "Structure your experience before you apply.",
											href: "/services/cv-builder",
											cta: "Open CV builder"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Promo, {
											title: "Advertise hiring",
											body: "Boost visibility with desk-managed placements.",
											href: "/advertise",
											cta: "View ad options"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-8",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, { placement: "jobs_bottom" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
										pageKey: "jobs_footer",
										className: "mt-4"
									})]
								})
							]
						})]
					})
				]
			})
		]
	});
}
function Promo({ title, body, href, cta }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href,
		className: "group rounded-xl border border-slate-200/80 bg-white p-5 no-underline shadow-[0_1px_3px_rgba(15,23,42,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-[0_8px_24px_rgba(15,23,42,0.08)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold tracking-tight text-slate-900",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1.5 text-sm leading-relaxed text-slate-500",
				children: body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-sm font-semibold text-teal-700 transition group-hover:text-teal-800",
				children: [cta, " →"]
			})
		]
	});
}
//#endregion
export { JobsDiscoveryPage as component };

//# sourceMappingURL=jobs-D6HmnaBD.js.map