import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { t as createSsrRpc } from "./createSsrRpc-C7qUdH9W.js";
import { t as authMiddleware } from "./middleware-2arGZ1M_.js";
import { d as submitDirectoryFn } from "./revenue-features-function-BRz0cTnc.js";
import { n as useCurrentUserState } from "./use-current-user-BSJuSVXm.js";
import { n as SiteFrame } from "./site-frame-bXFMan8a.js";
import { t as useDashData } from "./use-dash-data-Bo12uMDL.js";
import { n as DashStat } from "./dashboard-shell-B94lLCz4.js";
import { n as PayoutMethodCard, r as usePayout, t as StudioShell } from "./studio-shell-DV1Z-CO2.js";
import { n as RoleEnhancements } from "./role-dashboard-kit-Bc3zYbd9.js";
//#region src/lib/news/directory-owner-function.ts
/** The signed-in owner's listings in every status (the public list shows live ones only). */
var myDirectoryListingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("b13a040257c00598498bfdc98b73c765f82da66fc633a6e13b9328d292cf26ba"));
//#endregion
//#region src/components/bizconnect-studio-shell.tsx
var import_react = /* @__PURE__ */ __toESM(require_react());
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
		label: "Payouts & billing",
		icon: "💳"
	},
	{
		id: "guidelines",
		label: "Guidelines",
		icon: "📖"
	}
];
function BizConnectStudioShell(shellProps) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudioShell, {
		...shellProps,
		nav: NAV,
		brand: "BizConnect",
		subtitle: "Business Studio",
		shortName: "BC",
		fallbackName: "Business",
		verifiedLabel: "Verified listing",
		actionLabel: "+ Add business",
		onAction: () => shellProps.onTab("add")
	});
}
//#endregion
//#region src/routes/directory/dashboard.tsx?tsr-split=component
/**
* BizConnect Business Studio dashboard.
*/
function BizConnectDashboardPage() {
	const { user, isPending } = useCurrentUserState();
	if (!isPending && !user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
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
	const { data, error: loadError, reload } = useDashData("business", () => myDirectoryListingsFn());
	const listings = data?.listings || [];
	const payout = usePayout();
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)("");
	const [summary, setSummary] = (0, import_react.useState)("");
	const [phone, setPhone] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [city, setCity] = (0, import_react.useState)("");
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
			await reload();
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
		welcomeName: user?.displayName || user?.primaryEmail || "Business",
		verified,
		statusLabel: !data ? "Member" : listings.length ? "Active member" : "Get started",
		children: [
			msg || loadError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950",
				children: msg || loadError
			}) : null,
			tab === "overview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Listings",
								value: data ? listings.length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Verified",
								value: data ? listings.filter((b) => b.verified).length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Featured",
								value: data ? listings.filter((b) => b.featured).length : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashStat, {
								label: "Pending review",
								value: data ? listings.filter((b) => b.status === "pending").length : "—"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " bg-claret text-sm text-white",
								onClick: () => setTab("add"),
								children: "Submit a business"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/directory",
								className: btnClass + " text-sm",
								children: "Public directory"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: btnClass + " text-sm",
								onClick: () => setTab("payments"),
								children: "Payout method"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RoleEnhancements, {
						title: "Grow your business",
						items: [
							{
								label: "Submit your first listing",
								done: listings.length > 0
							},
							{
								label: "Get a listing verified",
								done: verified,
								hint: "Desk review"
							},
							{
								label: "Add a payout method",
								done: payout.saved
							}
						]
					})
				]
			}) : null,
			tab === "listings" || tab === "featured" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-serif text-xl text-ink",
						children: tab === "featured" ? "Featured listings" : "My listings"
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
					data && !listings.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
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
			tab === "profile" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rounded-xl border border-line bg-card p-5 text-sm text-mute",
				children: "Your BizConnect identity is tied to this service account. Update display details when the desk enables profile editing."
			}) : null,
			tab === "payments" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mute",
					children: "Featured placements and premium directory packages are set by administrators and paid through platform checkout when you upgrade a listing. The method below is where LedgerlinePress pays you."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PayoutMethodCard, { payout })]
			}) : null
		]
	});
}
//#endregion
export { BizConnectDashboardPage as component };

//# sourceMappingURL=dashboard-Mz823JPG.js.map