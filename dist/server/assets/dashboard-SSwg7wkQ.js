import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as DashboardSignOutButton } from "./gates-C4f8XkqO.js";
import { t as ContentMonitorPanel } from "./content-monitor-panel-CkrmZQan.js";
//#region src/components/sokohub-studio-shell.tsx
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
		id: "post",
		label: "Post listing",
		icon: "+"
	},
	{
		id: "packages",
		label: "Packages",
		icon: "▣"
	},
	{
		id: "featured",
		label: "Featured boosts",
		icon: "★"
	},
	{
		id: "orders",
		label: "Orders",
		icon: "◎"
	},
	{
		id: "earnings",
		label: "Earnings",
		icon: "◈"
	},
	{
		id: "profile",
		label: "Seller profile",
		icon: "☺"
	},
	{
		id: "guidelines",
		label: "Guidelines",
		icon: "📖"
	}
];
function SokoHubStudioShell({ active, onTab, children, welcomeName, verified, statusLabel }) {
	const [collapsed, setCollapsed] = (0, import_react.useState)(false);
	const [mobileOpen, setMobileOpen] = (0, import_react.useState)(false);
	const btn = (item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		title: item.label,
		onClick: () => {
			onTab(item.id);
			setMobileOpen(false);
		},
		className: "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition " + (active === item.id ? "bg-teal-500/25 font-semibold text-white" : "text-slate-300 hover:bg-white/5 hover:text-white"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "w-5 shrink-0 text-center text-xs",
			children: item.icon
		}), !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate",
			children: item.label
		}) : null]
	}, item.id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[80] flex bg-[#f3faf8]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
			className: "relative hidden shrink-0 flex-col bg-[#0b1f1c] text-slate-200 transition-all duration-200 md:flex " + (collapsed ? "w-[4.25rem]" : "w-60 lg:w-64"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-white/10 px-3 py-4",
					children: !collapsed ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-serif text-lg font-semibold text-white",
						children: "SokoHub"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[11px] text-teal-200/80",
						children: "Seller Studio"
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm font-bold text-teal-300",
						children: "SK"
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
								children: welcomeName || "Seller"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-slate-400",
								children: verified ? "Verified seller" : statusLabel || "Seller"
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
					className: "flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-teal-100 bg-white px-4 py-3 sm:px-6",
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
							children: [welcomeName || "Seller", verified ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 inline-flex rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-800 ring-1 ring-teal-100",
								children: "✓ Verified"
							}) : null]
						})] })]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => onTab("post"),
							className: "rounded-full bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white",
							children: "+ Post listing"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardSignOutButton, { className: "rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 overflow-x-auto border-b border-teal-50 bg-white px-3 py-2 md:hidden [scrollbar-width:none]",
					children: NAV.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => onTab(item.id),
						className: "shrink-0 rounded-full px-3 py-1 text-[11px] font-semibold " + (active === item.id ? "bg-teal-800 text-white" : "bg-slate-100 text-slate-600"),
						children: item.label
					}, item.id))
				}),
				mobileOpen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "border-b border-slate-200 bg-[#0b1f1c] px-2 py-2 md:hidden",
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
//#region src/lib/news/classifieds-complete-function.ts
var classifiedSellerDashboardFn = createServerFn({ method: "GET" }).handler(createSsrRpc("69a21cfc702532d86fb366bac1af830351b04fe2bcbea21b7a24e9ddde16e0af"));
var listClassifiedPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("cdf43e019c48cfef8be58c42a49e0551fc9122f75f45bd2923755f1fe74c37d1"));
var startClassifiedPackageOrderFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("dc41de79634d2c9db77483779bcd5b02f19c9f417213ab7f3746e6a56413dcb9"));
var startFeaturedListingFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("15913ce60029d351620d25d0c8fcefd99e081afb5ab0ac9449b573cab85bc11f"));
createServerFn({ method: "GET" }).handler(createSsrRpc("02686347c94af5fbf5699ac3ec74d342fe8eee0b9c933d84087ae5fdd6343f09"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("a241eaf51aeb54faa5a0c465b59fb2ec0cc95f1bb488fe286ef18dc61da5bc12"));
createServerFn({ method: "GET" }).handler(createSsrRpc("6183a2ea729dbb9e317319cb73f71f6d7481f5c0b3a99d7a5b7131df30aa7867"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("2208f01897d2e625e7b1a3ba722bfc091139bf4e76358a5f9bbe4b9fe4fb2415"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("c710e2843688bbe230eb52c8da3e26946758e230736dbbd64949bf05bd1ede63"));
//#endregion
//#region src/routes/classifieds/dashboard.tsx?tsr-split=component
function ClassifiedSellerDash() {
	const [data, setData] = (0, import_react.useState)(null);
	const [packages, setPackages] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [tab, setTab] = (0, import_react.useState)("overview");
	async function load() {
		setData(await classifiedSellerDashboardFn().catch(() => null));
		setPackages(await listClassifiedPackagesFn().catch(() => []));
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	const s = data?.stats || {};
	function onTab(id) {
		if (id === "guidelines") {
			window.location.href = "/how-it-works/classifieds";
			return;
		}
		if (id === "post") {
			window.location.href = "/classifieds";
			return;
		}
		setTab(id);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SokoHubStudioShell, {
		active: tab,
		onTab,
		welcomeName: data?.sellerName || data?.displayName || "Seller",
		verified: Boolean(data?.verified),
		statusLabel: data?.package ? "Package active" : "Seller",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentMonitorPanel, {
			title: "Content & engagement",
			contentType: "classified"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-6",
			children: [
				msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-teal-800",
					children: msg
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm",
					children: [
						["Active", s.active],
						["Under review", s.pending],
						["Featured", s.featured],
						["Views", s.views],
						["Rejected", s.rejected],
						["Saved", s.saved],
						["Inactive", s.inactive],
						["Deleted", s.deleted]
					].map(([k, v]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-xl border p-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute",
							children: k
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xl font-semibold tabular-nums",
							children: v ?? 0
						})]
					}, String(k)))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-semibold text-sm",
							children: "Active package"
						}),
						data?.package ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm mt-1",
							children: [
								data.package.package_name,
								": ",
								data.package.ads_remaining,
								" ads left · featured days",
								" ",
								data.package.featured_days_remaining,
								" · valid until",
								" ",
								data.package.valid_until ? new Date(data.package.valid_until).toLocaleDateString() : "—"
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-mute mt-1",
							children: "No active package. Free or paid plans below."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 grid gap-2 sm:grid-cols-2",
							children: packages.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								type: "button",
								className: "rounded-xl border p-3 text-left text-sm hover:border-claret/40",
								onClick: () => void startClassifiedPackageOrderFn({ data: { packageId: p.id } }).then((r) => {
									if (r.activated) {
										setMsg("Free package activated.");
										return load();
									}
									setMsg(`Order ${r.orderId} · ${(r.amountCents / 100).toFixed(0)} KES — pay to activate (self-serve).`);
								}),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-medium",
										children: p.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-mute",
										children: [
											p.ads_limit,
											" ads · ",
											p.featured_days_per_ad,
											"d featured/ad · ",
											p.validity_days,
											"d"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs mt-1",
										children: p.is_free || p.price_cents === 0 ? "Free" : `${(p.price_cents / 100).toFixed(0)} KES`
									})
								]
							}, p.id))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-sm",
						children: "Your listings"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 space-y-2 text-sm",
						children: (data?.listings || []).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "border-b border-line py-2 flex flex-wrap justify-between gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/classifieds/$slug",
								params: { slug: l.slug },
								className: "font-medium hover:underline",
								children: l.title
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-mute",
								children: [
									l.status === "pending" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-amber-700",
										children: "Under review"
									}) : l.status === "rejected" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-red-700",
										children: ["Rejected: ", l.review_reason || "see reason"]
									}) : l.status,
									l.is_featured ? " · Featured" : "",
									" · ",
									l.views,
									" views"
								]
							})] }), l.status === "active" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "text-xs underline",
								onClick: () => void startFeaturedListingFn({ data: {
									listingId: l.id,
									days: 7
								} }).then((r) => setMsg(`Feature order ${r.orderId} · ${(r.amountCents / 100).toFixed(0)} KES — ranks first on listing pages.`)),
								children: "Feature (7d)"
							}) : null]
						}, l.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border p-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-semibold text-sm",
						children: "Payment history"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "mt-2 text-xs space-y-1",
						children: [(data?.payments || []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
							p.kind,
							" · ",
							(p.amount_cents / 100).toFixed(0),
							" · ",
							p.method,
							" · ",
							p.status
						] }, p.id)), !data?.payments?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-mute",
							children: "No payments yet."
						}) : null]
					})]
				})
			]
		})]
	});
}
//#endregion
export { ClassifiedSellerDash as component };

//# sourceMappingURL=dashboard-SSwg7wkQ.js.map