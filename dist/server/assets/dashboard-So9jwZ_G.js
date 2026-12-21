import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { _ as startEmployerPremiumOrderFn, c as employerListJobsFn, d as employerSaveScreeningFn, f as employerSetApplicantStatusFn, g as saveEmployerProfileFn, l as employerListScreeningFlagsFn, m as getEmployerProfileFn, s as employerListApplicantsFn, u as employerSaveCareerPostFn } from "./employer-dashboard-function-CyjY6DQy.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
import { t as DashboardSignOutButton } from "./gates-zGuhkLqV.js";
import { n as readDashCache, r as writeDashCache, t as dashCacheKey } from "./dashboard-cache-JUQ_uebt.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-Bk7u87hT.js";
import { t as AdminProfilePanel } from "./admin-profile-panel-IKPN8I8S.js";
//#region src/lib/news/hr-integrations-function.ts
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var employerKanbanFn = createServerFn({ method: "GET" }).validator((data) => data || {}).handler(createSsrRpc("df7c55d6e19a92c8018e0cb3c578d88ba34a81e42b3a8465f18a011af6190324"));
var employerMoveKanbanFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("7557307feef3dc5db4488962f646b5635c2930b55f02eab04d004ac557561ad5"));
var employerReportFn = createServerFn({ method: "GET" }).handler(createSsrRpc("cdc4f94e4a0dee734d24e6adf92f22542df93a9d84be7267161aa4a5e5a60692"));
//#endregion
//#region src/components/employer-studio-shell.tsx
/**
* Premium Employer studio — collapsible sidebar, no public site chrome.
*/
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		id: "overview",
		label: "Dashboard",
		icon: "▦"
	},
	{
		id: "company",
		label: "Company",
		icon: "🏢"
	},
	{
		id: "jobs",
		label: "Jobs",
		icon: "💼"
	},
	{
		id: "applicants",
		label: "Applicants",
		icon: "👥"
	},
	{
		id: "kanban",
		label: "Pipeline",
		icon: "▤"
	},
	{
		id: "screening",
		label: "Screening",
		icon: "☑"
	},
	{
		id: "content",
		label: "Career content",
		icon: "✎"
	},
	{
		id: "premium",
		label: "Premium",
		icon: "★"
	},
	{
		id: "reports",
		label: "Reports",
		icon: "◈"
	},
	{
		id: "security",
		label: "Security",
		icon: "🔒"
	}
];
function EmployerStudioShell({ active, onTab, children, companyName, logoUrl, premium, userLabel }) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const navBtn = (item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		title: item.label,
		onClick: () => {
			onTab(item.id);
			setMobileOpen(false);
		},
		className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition " + (active === item.id ? "bg-teal-500/25 font-semibold text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-5 shrink-0 text-center text-xs opacity-90",
			children: item.icon
		}), !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate",
			children: item.label
		}) : null]
	}, item.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80] flex bg-[#f0f4f8]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "relative hidden shrink-0 flex-col bg-[#0b1c1a] text-slate-200 transition-all duration-200 md:flex " + (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2 border-b border-white/10 px-3 py-4",
					children: [logoUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: logoUrl,
						alt: "",
						className: "h-9 w-9 rounded-lg object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-9 w-9 items-center justify-center rounded-lg bg-teal-600 text-sm font-bold text-white",
						children: (companyName || "E").slice(0, 1).toUpperCase()
					}), !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-sm font-semibold text-white",
							children: "CareerBridge"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate text-[10px] text-slate-400",
							children: "Employer studio"
						})]
					}) : null]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex-1 space-y-0.5 overflow-y-auto px-2 py-3",
					children: NAV.map(navBtn)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-white/10 p-3",
					children: [
						!collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-semibold text-white",
								children: companyName || "Company"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] text-slate-400",
								children: [premium ? "Employer Pro" : "Hiring workspace", userLabel ? ` · ${userLabel}` : ""]
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15 " + (collapsed ? "px-2" : "") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setCollapsed((c) => !c),
							className: "mt-2 w-full rounded-lg px-2 py-1.5 text-[11px] text-slate-400 hover:bg-white/5 hover:text-white",
							children: collapsed ? "»" : "« Collapse"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex min-w-0 flex-1 flex-col overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-3 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm md:hidden",
							onClick: () => setMobileOpen((o) => !o),
							"aria-label": "Menu",
							children: "☰"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Welcome,"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "text-lg font-bold text-slate-900 sm:text-xl",
							children: [companyName || "Employer", premium ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-100",
								children: "Pro"
							}) : null]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onTab("jobs"),
								className: "rounded-full bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white",
								children: "+ Post job"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								onClick: () => onTab("security"),
								className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700",
								children: "Security"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" })
						]
					})]
				}),
				mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-b border-slate-200 bg-[#0b1c1a] px-2 py-2 md:hidden",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]",
						children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => {
								onTab(item.id);
								setMobileOpen(false);
							},
							className: "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold " + (active === item.id ? "bg-teal-600 text-white" : "bg-white/10 text-slate-200"),
							children: item.label
						}, item.id))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 px-1",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white" })
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 overflow-x-auto border-b border-slate-100 bg-white px-3 py-2 md:hidden [scrollbar-width:none]",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onTab(item.id),
						className: "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " + (active === item.id ? "bg-teal-700 text-white" : "bg-slate-100 text-slate-600"),
						children: item.label
					}, item.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "min-h-0 flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-6xl px-4 py-5 sm:px-6 sm:py-6",
						children
					})
				})
			]
		})]
	});
}
//#endregion
//#region src/routes/employer/dashboard.tsx?tsr-split=component
function Card({ title, children, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "rounded-2xl border border-line bg-card shadow-sm overflow-hidden",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between border-b border-line px-5 py-3 bg-muted/30",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-semibold tracking-tight",
				children: title
			}), action]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "p-5",
			children
		})]
	});
}
function EmployerDashboard() {
	const { user, isPending } = useCurrentUserState();
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [kanban, setKanban] = (0, import_react.useState)(null);
	const [report, setReport] = (0, import_react.useState)(null);
	const [profile, setProfile] = (0, import_react.useState)(() => readDashCache(dashCacheKey("employer")) || null);
	const [jobs, setJobs] = (0, import_react.useState)([]);
	const [applicants, setApplicants] = (0, import_react.useState)([]);
	const [flags, setFlags] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [accessDenied, setAccessDenied] = (0, import_react.useState)("");
	const [accessChecked, setAccessChecked] = (0, import_react.useState)(false);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [logoUploading, setLogoUploading] = (0, import_react.useState)(false);
	const [form, setForm] = (0, import_react.useState)({
		companyName: "",
		website: "",
		logo: "",
		about: "",
		email: "",
		phone: "",
		socialJson: "{}",
		city: "",
		country: "Kenya",
		headline: "",
		industry: "",
		companySize: "",
		linkedin: "",
		twitter: "",
		facebook: "",
		offersCvServices: false,
		cvServicesDesc: ""
	});
	const [screenJobId, setScreenJobId] = (0, import_react.useState)("");
	const [questions, setQuestions] = (0, import_react.useState)("What motivates you?\nDescribe a challenge you solved.");
	const [careerTitle, setCareerTitle] = (0, import_react.useState)("");
	const [careerBody, setCareerBody] = (0, import_react.useState)("");
	const [jobTitle, setJobTitle] = (0, import_react.useState)("");
	const [jobDesc, setJobDesc] = (0, import_react.useState)("");
	const [jobReq, setJobReq] = (0, import_react.useState)("");
	const [jobDeadline, setJobDeadline] = (0, import_react.useState)("");
	const [jobExpires, setJobExpires] = (0, import_react.useState)("");
	const [jobUrgent, setJobUrgent] = (0, import_react.useState)(false);
	const [jobBoost, setJobBoost] = (0, import_react.useState)(false);
	const [jobSalaryMin, setJobSalaryMin] = (0, import_react.useState)("");
	const [jobSalaryMax, setJobSalaryMax] = (0, import_react.useState)("");
	const [jobType, setJobType] = (0, import_react.useState)("full_time");
	const [editJobId, setEditJobId] = (0, import_react.useState)("");
	function parseSocial(raw) {
		try {
			return JSON.parse(raw || "{}");
		} catch {
			return {};
		}
	}
	async function load() {
		try {
			const { ensureProfileFn } = await import("./api-functions-CAmKKfK4.js").then((n) => n.r);
			await ensureProfileFn({ data: { preferredRole: "employer" } });
		} catch {}
		let p = null;
		try {
			p = await getEmployerProfileFn();
		} catch (e) {
			try {
				await new Promise((r) => setTimeout(r, 400));
				p = await getEmployerProfileFn();
			} catch (e2) {
				const m = e2 instanceof Error ? e2.message : "Could not load profile";
				setMsg(m);
				if (/disabled by LedgerlinePress|application was declined|blocked/i.test(m)) {
					setAccessDenied(m);
					setAccessChecked(true);
					return;
				}
				setAccessDenied("");
				setProfile({
					company_name: "",
					company_website: "",
					company_logo: "",
					company_about: "",
					company_email: "",
					company_phone: "",
					company_social_json: "{}",
					offers_cv_services: false,
					cv_services_desc: "",
					job_role: "employer",
					account_type: "employer",
					application_status: "approved",
					status: "active"
				});
				setAccessChecked(true);
				return;
			}
		}
		if (p) setAccessDenied("");
		setProfile(p);
		setAccessChecked(true);
		try {
			writeDashCache(dashCacheKey("employer"), p);
		} catch {}
		if (p) {
			const social = parseSocial(String(p.company_social_json || "{}"));
			setForm({
				companyName: p.company_name || "",
				website: p.company_website || "",
				logo: p.company_logo || "",
				about: p.company_about || "",
				email: p.company_email || "",
				phone: p.company_phone || "",
				socialJson: p.company_social_json || "{}",
				city: p.city || "",
				country: p.country || "Kenya",
				headline: p.headline || "",
				industry: social.industry || "",
				companySize: social.companySize || "",
				linkedin: social.linkedin || "",
				twitter: social.twitter || "",
				facebook: social.facebook || "",
				offersCvServices: !!p.offers_cv_services,
				cvServicesDesc: p.cv_services_desc || ""
			});
		}
		const jobsRes = await employerListJobsFn().catch(() => []);
		setJobs(Array.isArray(jobsRes) ? jobsRes : Array.isArray(jobsRes?.jobs) ? jobsRes.jobs : []);
		const appRes = await employerListApplicantsFn({ data: {} }).catch(() => []);
		setApplicants(Array.isArray(appRes) ? appRes : Array.isArray(appRes?.applicants) ? appRes.applicants : []);
		setFlags(await employerListScreeningFlagsFn({ data: {} }).catch(() => []));
		setKanban(await employerKanbanFn({ data: {} }).catch(() => null));
		setReport(await employerReportFn().catch(() => null));
	}
	(0, import_react.useEffect)(() => {
		if (!user) return;
		load();
	}, [user]);
	const premiumActive = !!profile?.premium_active || !!(profile?.employer_premium_until && new Date(profile.employer_premium_until) > /* @__PURE__ */ new Date());
	async function onLogoFile(file) {
		if (!file) return;
		setLogoUploading(true);
		setMsg("");
		try {
			const dataUrl = await new Promise((resolve, reject) => {
				const r = new FileReader();
				r.onload = () => resolve(String(r.result || ""));
				r.onerror = () => reject(/* @__PURE__ */ new Error("Could not read file"));
				r.readAsDataURL(file);
			});
			const base64Data = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
			const { uploadImageFn } = await import("./api-functions-CAmKKfK4.js").then((n) => n.r);
			const result = await uploadImageFn({ data: {
				fileName: file.name || "company-logo.png",
				contentType: file.type || "image/png",
				base64Data
			} });
			const url = String(result?.url || result?.publicUrl || "");
			if (!url) throw new Error("Upload returned no URL");
			setForm((f) => ({
				...f,
				logo: url
			}));
			setMsg("Logo uploaded — click Save company to apply.");
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Logo upload failed");
		} finally {
			setLogoUploading(false);
		}
	}
	async function saveCompany() {
		setBusy(true);
		setMsg("");
		try {
			await saveEmployerProfileFn({ data: {
				companyName: form.companyName,
				website: form.website,
				logo: form.logo,
				about: form.about,
				email: form.email,
				phone: form.phone,
				city: form.city,
				country: form.country,
				headline: form.headline,
				industry: form.industry,
				companySize: form.companySize,
				linkedin: form.linkedin,
				twitter: form.twitter,
				facebook: form.facebook,
				offersCvServices: form.offersCvServices,
				cvServicesDesc: form.cvServicesDesc,
				socialJson: form.socialJson
			} });
			setMsg("Company profile saved");
			await load();
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Failed to save");
		} finally {
			setBusy(false);
		}
	}
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-sm text-mute",
		children: "Checking employer access…"
	}) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-[11px] uppercase tracking-widest text-teal-700",
				children: "CareerBridge · Employer only"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-2xl text-slate-900",
				children: "Employer dashboard"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-slate-500",
				children: "Only employer accounts can open this workspace. Authors, subscribers, and other roles cannot access hiring tools. Sign in with an employer account managed by LedgerlinePress."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-6 flex flex-wrap justify-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/login/employer",
					search: { redirect: "/employer/dashboard" },
					className: btnClass + " inline-block bg-teal-700",
					children: "Employer sign in"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/register/employer",
					className: "inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold",
					children: "Register as employer"
				})]
			})
		]
	}) });
	if (accessDenied) {
		const pending = /pending verification|confirm your email|wait for LedgerlinePress approval/i.test(String(accessDenied || ""));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-lg px-4 py-16 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-[11px] font-semibold uppercase tracking-widest text-teal-700",
					children: "CareerBridge"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "mt-2 font-serif text-2xl text-slate-900",
					children: pending ? "Employer access pending" : "Employer access unavailable"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-slate-500",
					children: accessDenied || "This account cannot open the hiring workspace right now."
				}),
				user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-slate-400",
					children: [
						"You are signed in as",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-medium text-slate-600",
							children: user.displayName || user.primaryEmail || "this account"
						}),
						". This session is not authorized for the hiring workspace",
						pending ? " until email verification or LedgerlinePress approval completes." : ". If you just registered or were promoted, try signing out and signing in again at Employer sign in, or contact support."
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-slate-400",
					children: "Employer accounts use a separate registration and sign-in path from authors. Sign in at Employer sign in (not the author desk). After sign-in the account is marked for hiring; email verification or admin approval may still be required before the full workspace opens."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [
						!user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/login/employer",
							search: { redirect: "/employer/dashboard" },
							className: "inline-flex h-11 items-center justify-center bg-claret px-4 text-sm font-semibold text-paper disabled:opacity-50 inline-block bg-teal-700",
							children: "Employer sign in"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/register/employer",
							className: "inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold",
							children: "Register as employer"
						})] }),
						user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							className: "inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold",
							children: "Back to home"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/jobs",
							className: "inline-flex h-11 items-center px-4 text-sm font-semibold text-teal-800",
							children: "Browse jobs"
						})
					]
				})
			]
		}) });
	}
	if (!accessChecked) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center text-sm text-slate-500",
		children: "Verifying employer access…"
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmployerStudioShell, {
		active: tab,
		onTab: setTab,
		companyName: profile?.company_name || form.companyName || "Your company",
		logoUrl: form.logo || profile?.company_logo || "",
		premium: Boolean(premiumActive),
		userLabel: user?.email || user?.primaryEmail || "",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
					title: "Content & engagement",
					contentType: "job"
				}),
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "rounded-xl border border-teal-200 bg-teal-50 px-4 py-2 text-sm text-teal-900",
					children: msg
				}) : null,
				tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-3xl bg-gradient-to-br from-teal-600 to-emerald-700 p-6 text-white shadow-lg",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-teal-100",
									children: (/* @__PURE__ */ new Date()).toLocaleDateString("en-GB", {
										weekday: "long",
										day: "numeric",
										month: "long",
										year: "numeric"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
									className: "mt-1 text-2xl font-semibold",
									children: [
										"Good ",
										(/* @__PURE__ */ new Date()).getHours() < 12 ? "morning" : (/* @__PURE__ */ new Date()).getHours() < 17 ? "afternoon" : "evening",
										",",
										" ",
										(profile?.company_name || form.companyName || "Employer").split(" ")[0]
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-2 text-sm text-teal-50",
									children: [
										applicants.filter((a) => String(a.status || "").toLowerCase() === "pending").length || applicants.length,
										" ",
										"candidate(s) in your pipeline. Keep roles updated and boost urgent openings when needed."
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 flex flex-wrap gap-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "rounded-full bg-white px-4 py-2 text-sm font-semibold text-teal-900",
											onClick: () => setTab("jobs"),
											children: "Post a job"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "rounded-full bg-teal-500/40 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40",
											onClick: () => setTab("applicants"),
											children: "Review applicants"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "rounded-full bg-teal-500/40 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/40",
											onClick: () => setTab("premium"),
											children: "Boost / premium"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 grid grid-cols-3 gap-2 text-center",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-white/15 px-2 py-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-bold tabular-nums",
												children: jobs.length
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-teal-50",
												children: "open jobs"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-white/15 px-2 py-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-bold tabular-nums",
												children: applicants.length
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-teal-50",
												children: "applicants"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "rounded-2xl bg-white/15 px-2 py-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-2xl font-bold tabular-nums",
												children: flags.length
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-[11px] text-teal-50",
												children: "need attention"
											})]
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 sm:grid-cols-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium text-slate-500",
												children: "Open jobs"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-lg bg-teal-50 p-2 text-teal-700",
												children: "💼"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-3 text-3xl font-semibold tabular-nums text-slate-900",
											children: jobs.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-xs text-slate-400",
											children: "published on CareerBridge"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium text-slate-500",
												children: "Applications"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-lg bg-sky-50 p-2 text-sky-700",
												children: "👥"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-3 text-3xl font-semibold tabular-nums text-slate-900",
											children: applicants.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-xs text-slate-400",
											children: "all active listings"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-start justify-between",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-sm font-medium text-slate-500",
												children: "Screening flags"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-lg bg-amber-50 p-2 text-amber-700",
												children: "⚑"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-3 text-3xl font-semibold tabular-nums text-amber-800",
											children: flags.length
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-xs text-slate-400",
											children: "possible integrity issues"
										})
									]
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-semibold text-slate-900",
										children: "Hiring pipeline"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-sm font-medium text-teal-700",
										onClick: () => setTab("kanban"),
										children: "Open board →"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-xs text-slate-400",
									children: "Move candidates through stages on the Kanban tab."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-4 space-y-2",
									children: [
										[
											"Applicants",
											applicants.length,
											"bg-teal-500"
										],
										[
											"Screening flags",
											flags.length,
											"bg-amber-400"
										],
										[
											"Open jobs",
											jobs.length,
											"bg-slate-400"
										]
									].map(([label, count, color]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-3 text-sm",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-28 shrink-0 text-slate-600",
												children: label
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "h-7 flex-1 overflow-hidden rounded-full bg-slate-100",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: `h-full ${color} rounded-full`,
													style: { width: `${Math.min(100, Math.max(8, Number(count) / Math.max(1, applicants.length || jobs.length || 1) * 100))}%` }
												})
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "w-8 text-right font-semibold tabular-nums text-slate-800",
												children: count
											})
										]
									}, String(label)))
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold text-slate-900",
								children: "Needs your attention"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-3 divide-y divide-slate-100",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between py-3 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-xs font-bold text-amber-900",
												children: flags.length
											}), "Screening flags to review"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-teal-700",
											onClick: () => setTab("screening"),
											children: "→"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between py-3 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "flex h-8 w-8 items-center justify-center rounded-lg bg-sky-100 text-xs font-bold text-sky-900",
												children: applicants.length
											}), "Applications awaiting action"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-teal-700",
											onClick: () => setTab("applicants"),
											children: "→"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center justify-between py-3 text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "flex items-center gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "flex h-8 w-8 items-center justify-center rounded-lg bg-teal-100 text-xs font-bold text-teal-900",
												children: premiumActive ? "✓" : "!"
											}), premiumActive ? "Employer Pro active" : "Upgrade for boosts, CV services & featured jobs"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: "text-teal-700",
											onClick: () => setTab("premium"),
											children: "→"
										})]
									})
								]
							})]
						})
					]
				}) : null,
				tab === "company" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "Company profile",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute mb-3",
							children: "Same fields the desk uses for employers: name, logo, contact, location, and social links appear on your jobs and premium placements."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-4 flex flex-wrap items-center gap-4",
							children: [form.logo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: form.logo,
								alt: "Logo",
								className: "h-16 w-16 rounded-xl object-cover border border-line"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex h-16 w-16 items-center justify-center rounded-xl border border-dashed border-line text-[10px] text-mute",
								children: "No logo"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										className: "block text-xs font-medium text-mute",
										children: "Company logo"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "file",
										accept: "image/*",
										disabled: logoUploading,
										onChange: (e) => void onLogoFile(e.target.files?.[0] || null),
										className: "block text-xs"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: inputClass,
										placeholder: "Or paste logo URL",
										value: form.logo,
										onChange: (e) => setForm({
											...form,
											logo: e.target.value
										})
									})
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3 sm:grid-cols-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Company name *",
									value: form.companyName,
									onChange: (e) => setForm({
										...form,
										companyName: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Headline / tagline",
									value: form.headline,
									onChange: (e) => setForm({
										...form,
										headline: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Website URL",
									value: form.website,
									onChange: (e) => setForm({
										...form,
										website: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Industry (e.g. Technology)",
									value: form.industry,
									onChange: (e) => setForm({
										...form,
										industry: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Company size (e.g. 11-50)",
									value: form.companySize,
									onChange: (e) => setForm({
										...form,
										companySize: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Public HR email",
									value: form.email,
									onChange: (e) => setForm({
										...form,
										email: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Phone",
									value: form.phone,
									onChange: (e) => setForm({
										...form,
										phone: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "City",
									value: form.city,
									onChange: (e) => setForm({
										...form,
										city: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Country",
									value: form.country,
									onChange: (e) => setForm({
										...form,
										country: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "LinkedIn URL",
									value: form.linkedin,
									onChange: (e) => setForm({
										...form,
										linkedin: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "X / Twitter URL",
									value: form.twitter,
									onChange: (e) => setForm({
										...form,
										twitter: e.target.value
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Facebook URL",
									value: form.facebook,
									onChange: (e) => setForm({
										...form,
										facebook: e.target.value
									})
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: inputClass + " mt-3 min-h-[100px]",
							placeholder: "About the company",
							value: form.about,
							onChange: (e) => setForm({
								...form,
								about: e.target.value
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "mt-3 flex items-center gap-2 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: form.offersCvServices,
								onChange: (e) => setForm({
									...form,
									offersCvServices: e.target.checked
								}),
								disabled: !premiumActive && !form.offersCvServices
							}), "We offer CV services (Employer Pro)"]
						}),
						!premiumActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-[11px] text-amber-800",
							children: "CV services badge requires an active Employer Pro plan (Premium tab)."
						}) : null,
						form.offersCvServices ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: inputClass + " mt-2",
							placeholder: "Describe CV services",
							value: form.cvServicesDesc,
							onChange: (e) => setForm({
								...form,
								cvServicesDesc: e.target.value
							})
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-4 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass,
								disabled: busy || logoUploading,
								onClick: () => void saveCompany(),
								children: busy ? "Saving…" : "Save company"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/employer/branding",
								className: "text-sm underline self-center",
								children: "Featured branding packs"
							})]
						})
					]
				}) : null,
				tab === "jobs" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						title: editJobId ? "Edit job" : "Post a job",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: inputClass,
									placeholder: "Job title *",
									value: jobTitle,
									onChange: (e) => setJobTitle(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: inputClass + " min-h-[100px]",
									placeholder: "Description *",
									value: jobDesc,
									onChange: (e) => setJobDesc(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									className: inputClass + " min-h-[80px]",
									placeholder: "Requirements",
									value: jobReq,
									onChange: (e) => setJobReq(e.target.value)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-3 sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: inputClass,
											value: jobType,
											onChange: (e) => setJobType(e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "full_time",
													children: "Full time"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "part_time",
													children: "Part time"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "contract",
													children: "Contract"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "internship",
													children: "Internship"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "remote",
													children: "Remote"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid grid-cols-2 gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass,
												type: "number",
												placeholder: "Salary min (KES)",
												value: jobSalaryMin,
												onChange: (e) => setJobSalaryMin(e.target.value)
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass,
												type: "number",
												placeholder: "Salary max (KES)",
												value: jobSalaryMax,
												onChange: (e) => setJobSalaryMax(e.target.value)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-xs text-mute",
											children: ["Application deadline", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass + " mt-1",
												type: "date",
												value: jobDeadline,
												onChange: (e) => setJobDeadline(e.target.value)
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-xs text-mute",
											children: ["Listing expiry", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass + " mt-1",
												type: "date",
												value: jobExpires,
												onChange: (e) => setJobExpires(e.target.value)
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap gap-4 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: jobUrgent,
											onChange: (e) => setJobUrgent(e.target.checked)
										}), " Urgent"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: jobBoost,
											onChange: (e) => setJobBoost(e.target.checked)
										}), " Boosted priority"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnClass,
									disabled: busy || !jobTitle.trim() || !jobDesc.trim(),
									onClick: () => void (async () => {
										setBusy(true);
										setMsg("");
										try {
											const { saveJobFn } = await import("./api-functions-CAmKKfK4.js").then((n) => n.r);
											const res = await saveJobFn({ data: {
												id: editJobId || void 0,
												title: jobTitle,
												description: jobDesc,
												requirements: jobReq,
												employmentType: jobType,
												salaryMin: Number(jobSalaryMin) || 0,
												salaryMax: Number(jobSalaryMax) || 0,
												currency: "KES",
												status: "published",
												deadline: jobDeadline || void 0,
												expiresAt: jobExpires || void 0,
												isUrgent: jobUrgent,
												isBoosted: jobBoost,
												isPremium: jobBoost
											} });
											setMsg(res?.message || "Job saved");
											setJobTitle("");
											setJobDesc("");
											setJobReq("");
											setJobDeadline("");
											setJobExpires("");
											setJobUrgent(false);
											setJobBoost(false);
											setEditJobId("");
											await load();
										} catch (e) {
											setMsg(e instanceof Error ? e.message : "Failed to save job");
										} finally {
											setBusy(false);
										}
									})(),
									children: editJobId ? "Update job" : "Publish job"
								})
							]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						title: "Your jobs",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "space-y-2 text-sm",
							children: [(jobs || []).map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex flex-wrap items-center justify-between gap-2 border-b border-line py-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
										to: "/jobs/$slug",
										params: { slug: j.slug },
										className: "font-medium hover:underline",
										children: j.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-xs text-mute",
										children: j.status
									}),
									j.isUrgent || j.is_urgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-[10px] font-bold uppercase text-amber-700",
										children: "Urgent"
									}) : null,
									j.isBoosted || j.is_boosted || j.isPremium || j.is_premium ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-[10px] font-bold uppercase text-teal-700",
										children: "Boosted"
									}) : null
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-xs underline",
										onClick: () => {
											setEditJobId(j.id);
											setJobTitle(j.title || "");
											setJobDesc(j.description || "");
											setJobReq(j.requirements || "");
											setJobDeadline(j.applicationDeadline || j.deadline || "");
											setJobExpires(String(j.expiresAt || j.expires_at || "").slice(0, 10));
											setJobUrgent(Boolean(j.isUrgent || j.is_urgent));
											setJobBoost(Boolean(j.isBoosted || j.is_boosted || j.isPremium));
										},
										children: "Edit"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-xs underline",
										onClick: () => {
											setScreenJobId(j.id);
											setTab("screening");
										},
										children: "Screening"
									})]
								})]
							}, j.id)), !jobs.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-xs text-mute",
								children: "No jobs yet — publish one above."
							}) : null]
						})
					})]
				}) : null,
				tab === "applicants" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
					title: "Applicants",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-3 text-sm",
						children: (applicants || []).map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "rounded-xl border border-line p-3",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-medium",
									children: a.display_name || a.seeker_id
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-mute",
									children: [
										a.job_title,
										" · ",
										a.status,
										" · ",
										a.email
									]
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "flex flex-wrap gap-1",
									children: [
										"shortlisted",
										"interview",
										"rejected",
										"hired"
									].map((st) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										type: "button",
										className: "text-[10px] rounded-full border px-2 py-0.5 capitalize hover:bg-muted",
										onClick: () => void employerSetApplicantStatusFn({ data: {
											applicationId: a.id,
											status: st,
											notify: true,
											interviewAt: st === "interview" ? new Date(Date.now() + 2592e5).toISOString() : void 0,
											interviewNote: st === "interview" ? "Panel interview details will follow by email." : void 0
										} }).then(() => {
											setMsg(`Marked ${st} and notified candidate`);
											return load();
										}).catch((e) => setMsg(e?.message || "Failed")),
										children: st
									}, st))
								})]
							})
						}, a.id))
					})
				}) : null,
				tab === "kanban" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "Applicants Kanban",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute mb-3",
						children: "Drag statuses by moving cards between columns. Optional notify on move."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-3 overflow-x-auto pb-2",
						children: (kanban?.columns || []).map((col) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-[11rem] flex-1 rounded-xl bg-muted/40 p-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] font-semibold uppercase text-mute mb-2 capitalize",
								children: col
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "space-y-2",
								children: (kanban?.board?.[col] || []).map((card) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "rounded-lg border border-line bg-card p-2 text-xs shadow-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-medium",
											children: card.display_name || "Candidate"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-mute truncate",
											children: card.job_title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-1 flex flex-wrap gap-1",
											children: (kanban?.columns || []).filter((c) => c !== col).slice(0, 3).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "underline capitalize",
												onClick: () => void employerMoveKanbanFn({ data: {
													applicationId: card.id,
													column: c,
													notify: true
												} }).then(load),
												children: ["→ ", c]
											}, c))
										})
									]
								}, card.id))
							})]
						}, col))
					})]
				}) : null,
				tab === "reports" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "Reports",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm",
						children: ["Jobs: ", report?.jobsCount ?? "—"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 text-xs space-y-1",
						children: (report?.applicationsByStatus || []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							r.status,
							": ",
							r.n
						] }, r.status))
					})]
				}) : null,
				tab === "screening" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "Screening questions (timed)",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute mb-3",
							children: "Candidates are timed. Leaving the tab, pasting often, or answering too fast can flag them for review (not auto-reject)."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: inputClass + " mb-2",
							value: screenJobId,
							onChange: (e) => setScreenJobId(e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Select job"
							}), (jobs || []).map((j) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: j.id,
								children: j.title
							}, j.id))]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: inputClass + " min-h-[120px]",
							value: questions,
							onChange: (e) => setQuestions(e.target.value),
							placeholder: "One question per line"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-3",
							disabled: !screenJobId,
							onClick: () => void employerSaveScreeningFn({ data: {
								jobId: screenJobId,
								questions: questions.split("\n").map((q) => q.trim()).filter(Boolean).map((question) => ({
									question,
									timeLimitSeconds: 120
								}))
							} }).then((r) => setMsg(`Saved ${r.count} questions`)).catch((e) => setMsg(e?.message || "Failed")),
							children: "Save questions"
						}),
						flags.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "text-sm font-semibold",
								children: "Flagged attempts"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-2 text-xs space-y-1",
								children: (flags || []).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "border-b border-line py-1",
									children: [
										f.flag_reasons,
										" · seeker ",
										f.seeker_id?.slice(0, 8),
										"…"
									]
								}, f.id))
							})]
						}) : null
					]
				}) : null,
				tab === "content" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "Career advice (homepage when premium)",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: inputClass,
							placeholder: "Title",
							value: careerTitle,
							onChange: (e) => setCareerTitle(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: inputClass + " mt-2 min-h-[120px]",
							placeholder: "Advice body",
							value: careerBody,
							onChange: (e) => setCareerBody(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: btnClass + " mt-3",
							onClick: () => void employerSaveCareerPostFn({ data: {
								title: careerTitle,
								body: careerBody,
								showOnHomepage: true
							} }).then(() => setMsg("Career post published")).catch((e) => setMsg(e?.message || "Failed")),
							children: "Publish"
						})
					]
				}) : null,
				tab === "security" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminProfilePanel, {
						displayName: profile?.company_name || form.companyName || "Employer",
						handle: user?.email?.split?.("@")?.[0] || "employer"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-slate-600",
						children: [
							"Forgot your password? Use",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/login/employer",
								className: "font-semibold text-teal-800 underline",
								children: "Employer sign in → Forgot password"
							}),
							" ",
							"to receive a reset link."
						]
					})]
				}) : null,
				tab === "premium" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Card, {
					title: "Premium employer products",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-mute mb-3",
						children: [
							"Matches desk Employer premium settings. Status:",
							" ",
							premiumActive ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("strong", {
								className: "text-teal-800",
								children: [
									"active",
									profile?.employer_premium_plan ? ` (${profile.employer_premium_plan})` : "",
									profile?.employer_premium_until ? ` until ${new Date(profile.employer_premium_until).toLocaleDateString()}` : ""
								]
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "free" }),
							". Payments: M-Pesa STK, wallet, PayPal, bank, Bybit, Cashia."
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [
							["employer_pro", "Employer Pro (30 days)"],
							["employer_cv_services", "CV services badge"],
							["employer_career_advice", "Career advice slot"],
							["job_premium", "Boost a job listing"],
							["resume_search", "Resume search access"]
						].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "rounded-xl border border-line p-4 text-left hover:border-claret/40",
							onClick: () => void startEmployerPremiumOrderFn({ data: { productKey: key } }).then((r) => {
								if (!r?.orderId) {
									setMsg("Order request finished, but no order id was returned. Try again or contact support.");
									return;
								}
								setMsg(`Order ${r.orderId} · ${((r.amountCents ?? 0) / 100).toFixed(0)} KES — complete payment to activate.`);
							}).catch((e) => setMsg(e?.message || "Failed")),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-medium text-sm",
								children: label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-mute mt-1",
								children: "Create order → pay → auto-activate"
							})]
						}, key))
					})]
				}) : null
			]
		})
	});
}
//#endregion
export { EmployerDashboard as component };

//# sourceMappingURL=dashboard-So9jwZ_G.js.map