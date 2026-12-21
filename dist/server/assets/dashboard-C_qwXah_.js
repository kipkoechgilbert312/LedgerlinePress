import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { d as submitDirectoryFn, u as listDirectoryFn } from "./revenue-features-function-BaVmGlox.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { n as SiteFrame } from "./site-frame-CBnJNGNe.js";
import { t as DashboardSignOutButton } from "./gates-zGuhkLqV.js";
//#region src/components/bizconnect-studio-shell.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
var NAV = [
	{
		id: "overview",
		label: "Dashboard",
		icon: "▦"
	},
	{
		id: "listings",
		label: "My listings",
		icon: "☰"
	},
	{
		id: "add",
		label: "Add business",
		icon: "+"
	},
	{
		id: "leads",
		label: "Enquiries",
		icon: "✉"
	},
	{
		id: "featured",
		label: "Featured",
		icon: "★"
	},
	{
		id: "profile",
		label: "Profile",
		icon: "☺"
	},
	{
		id: "payments",
		label: "Billing",
		icon: "💳"
	},
	{
		id: "guidelines",
		label: "Guidelines",
		icon: "📖"
	}
];
function BizConnectStudioShell({ active, onTab, children, welcomeName, verified, statusLabel }) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const btn = (item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		title: item.label,
		onClick: () => {
			onTab(item.id);
			setMobileOpen(false);
		},
		className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition " + (active === item.id ? "bg-sky-500/25 font-semibold text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-5 shrink-0 text-center text-xs",
			children: item.icon
		}), !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate",
			children: item.label
		}) : null]
	}, item.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80] flex bg-[#f4f7fb]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "relative hidden shrink-0 flex-col bg-[#0c1929] text-slate-200 transition-all duration-200 md:flex " + (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-white/10 px-3 py-4",
					children: !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-lg font-semibold text-white",
						children: "BizConnect"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-sky-200/80",
						children: "Business Studio"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm font-bold text-sky-300",
						children: "BC"
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex-1 space-y-0.5 overflow-y-auto px-2 py-3",
					children: NAV.map(btn)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-t border-white/10 p-3",
					children: [
						!collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "truncate text-sm font-semibold text-white",
								children: welcomeName || "Business"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: verified ? "Verified listing" : statusLabel || "Member"
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/15" }),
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
					className: "flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-sky-100 bg-white px-4 py-3 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "rounded-lg border border-slate-200 px-2.5 py-1.5 text-sm md:hidden",
							onClick: () => setMobileOpen((o) => !o),
							children: "☰"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-slate-500",
							children: "Welcome,"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "text-lg font-bold text-slate-900 sm:text-xl",
							children: [welcomeName || "Business", verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800 ring-1 ring-sky-100",
								children: "✓ Verified"
							}) : null]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onTab("add"),
							className: "rounded-full bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white",
							children: "+ Add business"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 overflow-x-auto border-b border-sky-50 bg-white px-3 py-2 md:hidden [scrollbar-width:none]",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onTab(item.id),
						className: "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " + (active === item.id ? "bg-sky-800 text-white" : "bg-slate-100 text-slate-600"),
						children: item.label
					}, item.id))
				}),
				mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-slate-200 bg-[#0c1929] px-2 py-2 md:hidden",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white" })
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "min-h-0 flex-1 overflow-y-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto max-w-5xl px-4 py-5 sm:px-6",
						children
					})
				})
			]
		})]
	});
}
//#endregion
//#region src/routes/directory/dashboard.tsx?tsr-split=component
/**
* BizConnect Business Studio dashboard.
*/
function BizConnectDashboardPage() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-[#f4f7fb] text-sm text-slate-500",
		children: "Opening BizConnect Studio…"
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-md px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl text-ink",
				children: "Sign in to BizConnect"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Manage your business listings and enquiries."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: "/login/business?redirect=/directory/dashboard",
				className: btnClass + " mt-6 inline-block bg-sky-700 text-white",
				children: "Sign in"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-xs text-mute",
				children: [
					"New?",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/register/business",
						className: "font-semibold text-sky-800 underline",
						children: "Create a BizConnect account"
					})
				]
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BizConnectStudio, {});
}
function BizConnectStudio() {
	const { user } = useCurrentUserState();
	const [tab, setTab] = (0, import_react.useState)("overview");
	const [listings, setListings] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [summary, setSummary] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
	async function load() {
		try {
			const r = await listDirectoryFn({ data: {} });
			setListings(Array.isArray(r?.listings) ? r.listings : []);
		} catch {
			setListings([]);
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		setMsg("");
		try {
			const r = await submitDirectoryFn({ data: {
				name,
				category,
				summary,
				phone,
				email,
				city
			} });
			setMsg(r?.message || "Submitted for review.");
			setName("");
			setCategory("");
			setSummary("");
			setPhone("");
			setEmail("");
			setCity("");
			setTab("listings");
			await load();
		} catch (err) {
			setMsg(String(err?.message || err));
		} finally {
			setBusy(false);
		}
	}
	function onTab(id) {
		if (id === "guidelines") {
			window.location.href = "/directory";
			return;
		}
		setTab(id);
	}
	const verified = listings.some((b) => b.verified);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(BizConnectStudioShell, {
		active: tab,
		onTab,
		welcomeName: user?.name || user?.email || "Business",
		verified,
		statusLabel: listings.length ? "Active member" : "Get started",
		children: [
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-4 rounded-xl border border-sky-200 bg-sky-50 px-4 py-2 text-sm text-sky-950",
				children: msg
			}) : null,
			tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
					children: [
						["Listings", listings.length],
						["Verified", listings.filter((b) => b.verified).length],
						["Featured", listings.filter((b) => b.featured).length],
						["Pending", listings.filter((b) => !b.verified && !b.featured).length]
					].map(([label, val]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-2xl border border-sky-100 bg-white p-4 shadow-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[11px] font-semibold uppercase tracking-wide text-slate-500",
							children: label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-2xl font-bold text-ink",
							children: val
						})]
					}, String(label)))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-2xl border border-sky-100 bg-white p-5 shadow-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-ink",
							children: "Quick actions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnClass + " bg-sky-700 text-sm text-white",
									onClick: () => setTab("add"),
									children: "Submit a business"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: btnClass + " text-sm",
									onClick: () => setTab("listings"),
									children: "View listings"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/directory",
									className: btnClass + " text-sm no-underline",
									children: "Public directory"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-sm text-mute",
							children: "New listings are reviewed by the desk before they appear publicly. Featured placement is controlled by administrators."
						})
					]
				})]
			}) : null,
			tab === "listings" || tab === "featured" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl text-ink",
						children: tab === "featured" ? "Featured listings" : "Directory listings"
					}),
					(tab === "featured" ? listings.filter((b) => b.featured) : listings).map((b) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-2xl border border-sky-100 bg-white p-4 shadow-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-semibold text-ink",
										children: b.name
									}),
									b.verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800",
										children: "Verified"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800",
										children: "Under review"
									}),
									b.featured ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-800",
										children: "Featured"
									}) : null
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-1 text-sm text-mute",
								children: [
									b.category,
									" · ",
									b.city
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-slate-700",
								children: b.summary
							})
						]
					}, b.id)),
					!listings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mute",
						children: "No listings yet. Add your first business."
					}) : null
				]
			}) : null,
			tab === "add" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "max-w-lg space-y-3 rounded-2xl border border-sky-100 bg-white p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl text-ink",
						children: "Add a business"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Business name",
						value: name,
						onChange: (e) => setName(e.target.value),
						required: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: inputClass + " w-full",
						placeholder: "Category (e.g. Clinic, Tutoring)",
						value: category,
						onChange: (e) => setCategory(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 3,
						placeholder: "Short summary",
						value: summary,
						onChange: (e) => setSummary(e.target.value)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Phone",
								value: phone,
								onChange: (e) => setPhone(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Email",
								value: email,
								onChange: (e) => setEmail(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "City",
								value: city,
								onChange: (e) => setCity(e.target.value)
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "submit",
						disabled: busy,
						className: btnClass + " bg-sky-700 text-white",
						children: busy ? "Submitting…" : "Submit for review"
					})
				]
			}) : null,
			tab === "leads" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-2xl border border-sky-100 bg-white p-5 text-sm text-mute shadow-sm",
				children: "Enquiries from the public contact form appear here when the desk enables lead routing for your listing."
			}) : null,
			tab === "profile" || tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-2xl border border-sky-100 bg-white p-5 text-sm text-mute shadow-sm",
				children: tab === "profile" ? "Your BizConnect identity is tied to this service account. Update display details when the desk enables profile editing." : "Featured placements and premium directory packages are configured by administrators. Payment methods use the platform checkout when you upgrade a listing."
			}) : null
		]
	});
}
//#endregion
export { BizConnectDashboardPage as component };

//# sourceMappingURL=dashboard-C_qwXah_.js.map