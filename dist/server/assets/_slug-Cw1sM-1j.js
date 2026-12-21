import { t as Link } from "./link-BP2juLiG.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./_slug-DuyT_lZx.js";
import { n as SiteFrame } from "./site-frame-CbKK8XgV.js";
//#region src/routes/t/$slug.tsx?tsr-split=component
/**
* Public tenant path entry: /t/:slug — identifies organisation context.
*/
var import_jsx_runtime = require_jsx_runtime();
function TenantHome() {
	const { tenant } = Route.useLoaderData();
	if (!tenant) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-lg px-4 py-16 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-serif text-2xl",
			children: "Organisation not found"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/",
			className: "mt-4 inline-block text-teal-800 underline",
			children: "Back to LedgerlinePress"
		})]
	}) });
	if (typeof window !== "undefined") try {
		sessionStorage.setItem("ll-tenant-id", tenant.id);
		sessionStorage.setItem("ll-tenant-slug", tenant.slug);
	} catch {}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFrame, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl px-4 py-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-bold uppercase tracking-widest text-teal-700",
				children: "Tenant workspace"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-serif text-4xl text-slate-900",
				children: tenant.displayName || tenant.name
			}),
			tenant.tagline ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-slate-600",
				children: tenant.tagline
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 text-sm text-slate-500",
				children: [
					"Path ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("code", {
						className: "rounded bg-slate-100 px-1",
						children: ["/t/", tenant.slug]
					}),
					tenant.subdomain ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						" ",
						"· subdomain ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("code", {
							className: "rounded bg-slate-100 px-1",
							children: tenant.subdomain
						})
					] }) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-8 flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white",
					children: "Read on platform home"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/jobs",
					className: "rounded-full border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold",
					children: "Jobs"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-8 text-xs text-slate-400",
				children: "Content for this organisation is scoped by tenant_id in the shared database. Platform owner: LedgerlinePress."
			})
		]
	}) });
}
//#endregion
export { TenantHome as component };

//# sourceMappingURL=_slug-Cw1sM-1j.js.map