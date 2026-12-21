import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { i as btnClass, o as inputClass } from "./ui-DouVoCoB.js";
import { n as useCurrentUserState } from "./use-current-user-Co-LHYs9.js";
import { r as listTenantsAdminFn, t as createTenantAdminFn } from "./tenant-function-CArlD7l_.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
//#region src/routes/platform/tenants.tsx?tsr-split=component
/**
* Platform super-admin: list and create media organisation tenants.
*/
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PlatformTenantsPage() {
	const { user, isPending } = useCurrentUserState();
	const [tenants, setTenants] = (0, import_react.useState)([]);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [name, setName] = (0, import_react.useState)("");
	const [slug, setSlug] = (0, import_react.useState)("");
	const [subdomain, setSubdomain] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	async function load() {
		try {
			const r = await listTenantsAdminFn();
			setTenants(r.tenants || []);
			setMsg("");
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Could not load tenants");
			setTenants([]);
		}
	}
	(0, import_react.useEffect)(() => {
		if (user) load();
	}, [user]);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "p-8 text-sm text-mute",
		children: "Loading…"
	}) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-serif text-2xl",
				children: "Platform tenants"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-mute",
				children: "Sign in as a platform admin."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: btnClass + " mt-4 inline-block",
				children: "Sign in"
			})
		]
	}) });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-4xl px-4 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-bold uppercase tracking-widest text-teal-700",
				children: "Multi-tenant platform"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-1 font-serif text-3xl text-slate-900",
				children: "Media organisations"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-2 max-w-2xl text-sm text-slate-600",
				children: [
					"LedgerlinePress runs as one application for many independent newspapers. Each tenant has its own branding, members, and content scoped by ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
						className: "text-xs",
						children: "tenant_id"
					}),
					". Shared database, shared schema — isolation in every query."
				]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-950",
				children: msg
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-sm font-semibold",
						children: "Create tenant"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-2 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Organisation name (e.g. Nairobi News)",
								value: name,
								onChange: (e) => {
									setName(e.target.value);
									if (!slug) setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40));
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Slug (nairobi-news)",
								value: slug,
								onChange: (e) => setSlug(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Subdomain (nairobi)",
								value: subdomain,
								onChange: (e) => setSubdomain(e.target.value)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass,
								placeholder: "Contact email",
								value: email,
								onChange: (e) => setEmail(e.target.value)
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " mt-3",
						disabled: busy || name.trim().length < 2 || slug.trim().length < 2,
						onClick: () => void (async () => {
							setBusy(true);
							setMsg("");
							try {
								await createTenantAdminFn({ data: {
									name: name.trim(),
									slug: slug.trim(),
									subdomain: subdomain.trim() || slug.trim(),
									contactEmail: email.trim()
								} });
								setName("");
								setSlug("");
								setSubdomain("");
								setEmail("");
								setMsg("Tenant created");
								await load();
							} catch (e) {
								setMsg(e instanceof Error ? e.message : "Create failed");
							} finally {
								setBusy(false);
							}
						})(),
						children: "Create organisation"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-sm font-semibold text-slate-700",
					children: "Tenants"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white",
					children: [tenants.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-wrap items-center justify-between gap-2 px-4 py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold text-slate-900",
							children: t.displayName || t.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-slate-500",
							children: [
								"/t/",
								t.slug,
								t.subdomain ? ` · ${t.subdomain}.*` : "",
								t.customDomain ? ` · ${t.customDomain}` : "",
								" · ",
								t.plan,
								" · ",
								t.status
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/t/$slug",
							params: { slug: t.slug },
							className: "text-sm font-medium text-teal-800 underline",
							children: "Open path"
						})]
					}, t.id)), !tenants.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "px-4 py-6 text-sm text-slate-500",
						children: "No tenants loaded."
					}) : null]
				})]
			})
		]
	}) });
}
//#endregion
export { PlatformTenantsPage as component };

//# sourceMappingURL=tenants-BVYj7T9w.js.map