import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { E as listPublishedSampleCvsFn, w as jobsSearchFn } from "./api-functions-1dd7BmeV.js";
import { t as DistributionPlacement } from "./distribution-placement-CztXfTLb.js";
import { i as relativeTime } from "./format-BDivEOBo.js";
import { t as Route } from "./jobs-rgnGCNBH.js";
import { n as SiteFrame } from "./site-frame-D__CayXT.js";
import { t as PageAd } from "./page-ad-C2B5Bd9p.js";
import { n as T } from "./site-copy-DqQesaOr.js";
//#region src/components/jobs-sample-cvs.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
function JobsSampleCvsSection() {
	const [categories, setCategories] = (0, import_react.useState)([]);
	const [samples, setSamples] = (0, import_react.useState)([]);
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [openId, setOpenId] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		(async () => {
			try {
				const data = await listPublishedSampleCvsFn({ data: filter === "all" ? {} : { category: filter } });
				setCategories(data.categories || []);
				setSamples(data.samples || []);
			} catch {
				setSamples([]);
			}
		})();
	}, [filter]);
	if (!samples.length && filter === "all") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mx-auto max-w-6xl px-4 py-10 sm:px-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-6 flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] font-bold uppercase tracking-[0.14em] text-teal-700",
						children: "Career guidance"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-serif text-3xl tracking-tight text-slate-900",
						children: "Sample CVs by field"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 max-w-2xl text-sm text-slate-600",
						children: "Curated by LedgerlinePress and employers. Read the writing tips, then study the full professional layout."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/services/cv-builder",
					className: "text-sm font-semibold text-teal-700 no-underline hover:underline",
					children: "Build your own CV →"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-5 flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter("all"),
					className: "rounded-full border px-3 py-1.5 text-xs font-semibold " + (filter === "all" ? "border-teal-700 bg-teal-700 text-white" : "border-slate-200 bg-white text-slate-700"),
					children: "All"
				}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setFilter(c.key),
					className: "rounded-full border px-3 py-1.5 text-xs font-semibold " + (filter === c.key ? "border-teal-700 bg-teal-700 text-white" : "border-slate-200 bg-white text-slate-700"),
					children: c.label
				}, c.key))]
			}),
			samples.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-xl border border-dashed border-slate-200 px-4 py-8 text-center text-sm text-slate-500",
				children: "No published samples in this category yet."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-8",
				children: samples.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "border-b border-slate-100 bg-slate-50 px-5 py-4 sm:px-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-teal-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-teal-800",
										children: s.category
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px] font-semibold uppercase tracking-wide text-slate-500",
										children: s.templateId
									}),
									s.companyName ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-xs text-slate-500",
										children: ["· ", s.companyName]
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-2 font-serif text-2xl text-slate-900",
								children: s.title
							}),
							s.summary ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm leading-relaxed text-slate-600",
								children: s.summary
							}) : null,
							s.guidance ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 rounded-xl border border-amber-100 bg-amber-50/80 px-4 py-3 text-sm text-amber-950",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-[10px] font-bold uppercase tracking-wide text-amber-800",
									children: "How this CV should be written"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 whitespace-pre-wrap leading-relaxed",
									children: s.guidance
								})]
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-3 text-sm font-semibold text-teal-800 hover:underline",
								onClick: () => setOpenId(openId === s.id ? null : s.id),
								children: openId === s.id ? "Hide sample CV" : "View sample CV"
							})
						]
					}), openId === s.id && s.previewHtml ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "bg-slate-100 p-3 sm:p-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
							title: s.title,
							className: "h-[70vh] w-full rounded-lg border border-slate-200 bg-white shadow-inner",
							srcDoc: s.previewHtml
						})
					}) : null]
				}, s.id))
			})
		]
	});
}
//#endregion
//#region src/lib/news/currency-detect.ts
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
* CareerBridge — premium job card (full-width friendly, mobile + desktop).
*/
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
	const type = (job.employmentType || "Full-time").replace(/_/g, " ");
	const when = job.publishedOn || job.publishedAt || job.createdAt || "";
	const salary = formatJobSalary(job.salaryMin, job.salaryMax, job.currency || "KES");
	const company = job.companyName || "Employer";
	const arrangement = (job.arrangement || "").replace(/_/g, " ");
	const closes = (job.applicationDeadline || job.expiresAt || "").toString().slice(0, 10);
	const featured = job.isPremium || job.isFeatured || job.isBoosted;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "group relative flex h-full flex-col bg-white transition-all duration-300 " + (compact ? "min-w-[320px] max-w-[340px] shrink-0 rounded-2xl border border-slate-200/90 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_48px_-12px_rgba(15,23,42,0.14)] hover:border-slate-300" : "rounded-2xl border border-slate-200/90 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] hover:shadow-[0_16px_48px_-12px_rgba(15,23,42,0.14)] hover:border-slate-300") + (featured ? " ring-1 ring-teal-500/20" : ""),
		children: [
			featured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute left-0 top-6 h-8 w-1 rounded-r-full bg-teal-500",
				"aria-hidden": true
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100 ring-1 ring-slate-200/80",
					children: job.companyLogo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: job.companyLogo,
						alt: "",
						className: "h-full w-full object-cover",
						loading: "lazy"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xl font-semibold text-slate-400",
						children: company.slice(0, 1).toUpperCase()
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-end gap-1.5",
					children: [
						job.isBoosted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-700 ring-1 ring-violet-200/70",
							children: "Boosted"
						}) : null,
						job.isUrgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-800 ring-1 ring-amber-200/70",
							children: "Urgent"
						}) : null,
						job.isPremium || job.isFeatured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-slate-900 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white",
							children: "Featured"
						}) : null
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-base font-semibold leading-snug tracking-tight text-slate-900 sm:text-[17px]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/jobs/$slug",
						params: { slug: job.slug },
						className: "text-inherit no-underline transition-colors hover:text-teal-700",
						children: job.title
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-slate-500",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-medium text-slate-700",
						children: company
					}), job.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
							className: "h-3.5 w-3.5",
							viewBox: "0 0 16 16",
							fill: "currentColor",
							"aria-hidden": true,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
								fillRule: "evenodd",
								d: "M8 0a8 8 0 1 1 0 16A8 8 0 0 1 8 0zm3.78 5.97a.75.75 0 0 0-1.06-1.06L7 8.63 5.28 6.91a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.06 0l4.25-4.25z",
								clipRule: "evenodd"
							})
						}), "Verified"]
					}) : null]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-4 flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium capitalize text-slate-600 ring-1 ring-slate-200/80",
						children: type
					}),
					arrangement ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium capitalize text-slate-600 ring-1 ring-slate-200/80",
						children: arrangement
					}) : null,
					job.experience ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200/80",
						children: job.experience
					}) : null,
					job.category ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-lg bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200/80",
						children: job.category
					}) : null
				]
			}),
			skills.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 flex flex-wrap gap-1.5",
				children: skills.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "text-xs text-slate-400",
					children: [s, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-1.5 text-slate-200 last:hidden",
						children: "·"
					})]
				}, s))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-auto flex items-center justify-between gap-4 border-t border-slate-100 pt-5 mt-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-base font-semibold tabular-nums tracking-tight text-slate-900",
						children: salary
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-0.5 truncate text-xs text-slate-400",
						children: [
							place,
							when ? ` · ${relativeTime(when) || when.slice(0, 10)}` : "",
							closes ? ` · closes ${closes}` : ""
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/jobs/$slug",
					params: { slug: job.slug },
					className: "inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white no-underline transition-all hover:bg-teal-700 group-hover:bg-teal-700",
					children: ["View role", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
						className: "h-3.5 w-3.5 opacity-70",
						viewBox: "0 0 16 16",
						fill: "none",
						stroke: "currentColor",
						strokeWidth: "2",
						"aria-hidden": true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M3 8h10M9 4l4 4-4 4",
							strokeLinecap: "round",
							strokeLinejoin: "round"
						})
					})]
				})]
			})
		]
	});
}
function JobRail({ title, subtitle, jobs, countLabel }) {
	if (!jobs.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-14 first:mt-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-6 flex flex-wrap items-end justify-between gap-2",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl",
				children: [title, countLabel ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-2.5 align-middle text-sm font-medium text-teal-600",
					children: countLabel
				}) : null]
			}), subtitle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-slate-500",
				children: subtitle
			}) : null] })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "flex gap-5 overflow-x-auto pb-4 scroll-smooth [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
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
	const [filtersOpen, setFiltersOpen] = (0, import_react.useState)(false);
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
				className: "relative overflow-hidden bg-[#05080f] text-white",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "pointer-events-none absolute inset-0",
					style: { background: "radial-gradient(ellipse 90% 70% at 85% 0%, rgba(20,184,166,0.22), transparent 50%), radial-gradient(ellipse 60% 50% at 0% 100%, rgba(59,130,246,0.12), transparent 45%)" }
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto max-w-6xl px-4 pb-12 pt-14 sm:px-6 sm:pb-16 sm:pt-20 lg:max-w-7xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-semibold uppercase tracking-[0.3em] text-teal-400/90",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_careerbridge" }), " "]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "mt-4 max-w-3xl text-3xl font-semibold tracking-tight text-white sm:text-5xl sm:leading-[1.08]",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_find_work_that_fits_your_ambition" }), " "]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-5 max-w-xl text-[15px] leading-relaxed text-slate-400 sm:text-base",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_verified_employers_across_kenya_and_beyo" }),
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium text-white",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_never_pay_to_apply" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-10 rounded-2xl bg-white p-2 shadow-2xl shadow-black/40 sm:p-2.5",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-col gap-2 sm:flex-row sm:items-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "relative flex-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
											className: "pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400",
											viewBox: "0 0 20 20",
											fill: "currentColor",
											"aria-hidden": true,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
												fillRule: "evenodd",
												d: "M8.5 3a5.5 5.5 0 1 0 3.47 9.77l3.63 3.63a.75.75 0 1 0 1.06-1.06l-3.63-3.63A5.5 5.5 0 0 0 8.5 3zM4.5 8.5a4 4 0 1 1 8 0 4 4 0 0 1-8 0z",
												clipRule: "evenodd"
											})
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "h-12 w-full rounded-xl border-0 bg-transparent pl-11 pr-4 text-[15px] text-slate-900 outline-none placeholder:text-slate-400",
											placeholder: "Job title, skill or company",
											value: q,
											onChange: (e) => setQ(e.target.value),
											onKeyDown: (e) => e.key === "Enter" && void runServerSearch()
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden h-8 w-px bg-slate-200 sm:block" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: "h-12 w-full rounded-xl border-0 bg-transparent px-4 text-[15px] text-slate-900 outline-none placeholder:text-slate-400 sm:max-w-[180px]",
										placeholder: "Location",
										value: city,
										onChange: (e) => setCity(e.target.value),
										onKeyDown: (e) => e.key === "Enter" && void runServerSearch()
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden h-8 w-px bg-slate-200 sm:block" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: "h-12 w-full rounded-xl border-0 bg-transparent px-3 text-[15px] text-slate-700 outline-none sm:max-w-[170px]",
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
										className: "h-12 shrink-0 rounded-xl bg-teal-600 px-7 text-sm font-semibold text-white transition hover:bg-teal-500 disabled:opacity-60",
										children: busy ? "Searching…" : "Search"
									})
								]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-[12px] text-slate-500",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-medium text-slate-300",
										children: all.length
									}),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_open_roles" }),
									" ",
									visitorCurrency
								] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/career-resources",
									className: "font-medium text-teal-400 no-underline hover:text-teal-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_career_resources" }), " "]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/services/cv-builder",
									className: "font-medium text-teal-400 no-underline hover:text-teal-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_cv_builder" }), " "]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/careers",
									className: "font-medium text-teal-400 no-underline hover:text-teal-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_career_advice" }), " "]
								})
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 sm:px-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setFiltersOpen((v) => !v),
							className: "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition " + (filtersOpen ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
									className: "h-4 w-4",
									viewBox: "0 0 16 16",
									fill: "currentColor",
									"aria-hidden": true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M1.5 3.5a.5.5 0 0 1 .5-.5h12a.5.5 0 0 1 0 1H2a.5.5 0 0 1-.5-.5zm2 4a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 0 1H4a.5.5 0 0 1-.5-.5zm2 4a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 0 1H6a.5.5 0 0 1-.5-.5z" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_filters" }),
								" "
							]
						}),
						[
							"Full-time",
							"Remote",
							"Internship",
							"Contract"
						].map((chip) => {
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => {
									if (chip === "Remote") setArrangement(arrangement === "Remote" ? "" : "Remote");
									else if (chip === "Full-time" || chip === "Internship" || chip === "Contract") setEmpType(empType === chip ? "" : chip);
								},
								className: "rounded-full px-3.5 py-1.5 text-sm font-medium transition " + (empType === chip || arrangement === chip || chip === "Remote" && arrangement === "Remote" ? "bg-teal-600 text-white" : "bg-slate-50 text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100"),
								children: chip
							}, chip);
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "ml-auto flex items-center gap-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "h-9 rounded-full border-0 bg-slate-100 px-3 text-sm font-medium text-slate-700 outline-none",
								value: sort,
								onChange: (e) => setSort(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "relevance",
										children: "Relevance"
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
							})
						})
					]
				}), filtersOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-slate-100 bg-slate-50/80",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto grid max-w-7xl gap-6 px-4 py-5 sm:grid-cols-2 sm:px-6 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_employment" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 flex flex-wrap gap-2",
								children: [
									"",
									"Full-time",
									"Part-time",
									"Contract",
									"Internship"
								].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setEmpType(t),
									className: "rounded-lg px-3 py-1.5 text-sm " + (empType === t ? "bg-slate-900 font-medium text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"),
									children: t || "Any"
								}, t || "any"))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_workplace" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 flex flex-wrap gap-2",
								children: [
									"",
									"Remote",
									"Hybrid",
									"On-site"
								].map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => setArrangement(t),
									className: "rounded-lg px-3 py-1.5 text-sm " + (arrangement === t ? "bg-slate-900 font-medium text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"),
									children: t || "Any"
								}, t || "any2"))
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_experience" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: "mt-2 h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm outline-none",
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
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs font-semibold uppercase tracking-wide text-slate-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_salary_monthly" }), " "]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex items-center justify-between text-xs text-slate-500",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: minSalary.toLocaleString() }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: maxSalary.toLocaleString() })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 0,
									max: 5e5,
									step: 5e3,
									value: minSalary,
									onChange: (e) => setMinSalary(Number(e.target.value)),
									className: "mt-1 w-full accent-teal-600"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "range",
									min: 0,
									max: 5e5,
									step: 5e3,
									value: maxSalary,
									onChange: (e) => setMaxSalary(Number(e.target.value)),
									className: "w-full accent-teal-600"
								})
							] })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mx-auto flex max-w-7xl items-center justify-between gap-3 border-t border-slate-200/60 px-4 py-3 sm:px-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] text-slate-500",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_legitimate_employers_never_require_payme" }), " "]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200/60",
								onClick: () => {
									setEmpType("");
									setArrangement("");
									setExperience("");
									setMinSalary(0);
									setMaxSalary(5e5);
									setCategory("");
									setCity("");
									setQ("");
									setResults(null);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_reset" }), " "]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white",
								onClick: () => {
									runServerSearch();
									setFiltersOpen(false);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_apply" }), " "]
							})]
						})]
					})]
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "bg-[#f8f9fb]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:py-14",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
							pageKey: "jobs",
							className: "mb-10"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, {
							placement: "jobs_top",
							className: "mb-10"
						}),
						!q && !results ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobRail, {
									title: "Featured opportunities",
									jobs: featuredJobs,
									countLabel: featuredJobs.length ? String(featuredJobs.length) : void 0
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
							]
						}) : null,
						employers.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-16",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
								className: "text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_featured_employers" }), " "]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6",
								children: employers.slice(0, 12).map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-5 text-center shadow-sm transition hover:shadow-md",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-slate-50 ring-1 ring-slate-100",
											children: e.logo || e.logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: e.logo || e.logoUrl,
												alt: "",
												className: "h-full w-full object-cover"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-lg font-bold text-slate-400",
												children: String(e.name || "E").slice(0, 1)
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-3 line-clamp-2 text-sm font-semibold text-slate-800",
											children: e.name
										}),
										e.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 text-[10px] font-semibold text-emerald-600",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_verified" })
										}) : null
									]
								}, e.id || e.slug || e.name))
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-16",
							id: "all-jobs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mb-8 flex flex-wrap items-end justify-between gap-3",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl",
									children: q || results ? "Search results" : "All open roles"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-sm text-slate-500",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-medium text-slate-700",
											children: filteredLocal.length
										}),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_roles_boosted_and_urgent_first" }),
										" "
									]
								})] })
							}), filteredLocal.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
								children: filteredLocal.map((j, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobCard, { job: {
									...j,
									tone: i
								} }, j.id || j.slug))
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-2xl border border-dashed border-slate-200 bg-white py-24 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-lg font-semibold text-slate-800",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_no_roles_match_these_filters" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-slate-500",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_try_widening_location_or_salary_range" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										className: "mt-6 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white",
										onClick: () => {
											setEmpType("");
											setArrangement("");
											setExperience("");
											setMinSalary(0);
											setMaxSalary(5e5);
											setCategory("");
											setCity("");
											setQ("");
											setResults(null);
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(T, { k: "jobsindex_clear_filters" }), " "]
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-20 grid gap-5 sm:grid-cols-3",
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
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JobsSampleCvsSection, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-12",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DistributionPlacement, { placement: "jobs_bottom" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageAd, {
								pageKey: "jobs_footer",
								className: "mt-4"
							})]
						})
					]
				})
			})
		]
	});
}
function Promo({ title, body, href, cta }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
		href,
		className: "group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-7 no-underline shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-slate-300 hover:shadow-[0_20px_50px_-20px_rgba(15,23,42,0.15)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-base font-semibold tracking-tight text-slate-900",
				children: title
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 flex-1 text-sm leading-relaxed text-slate-500",
				children: body
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-6 text-sm font-semibold text-teal-700 transition group-hover:text-teal-800",
				children: [cta, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-1 inline-block transition group-hover:translate-x-0.5",
					children: "→"
				})]
			})
		]
	});
}
//#endregion
export { JobsDiscoveryPage as component };

//# sourceMappingURL=jobs-DzwQ3is4.js.map