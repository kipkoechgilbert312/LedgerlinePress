import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { t as Route } from "./services-p5AXL1au.js";
//#region src/routes/embed/services.tsx?tsr-split=component
var import_jsx_runtime = require_jsx_runtime();
function money(cents, c = "KES") {
	return cents ? `${c} ${(cents / 100).toLocaleString()}` : "Contact";
}
function EmbedServices() {
	const { result } = Route.useLoaderData();
	const dark = Route.useSearch().theme === "dark";
	const bg = dark ? "#0f172a" : "#ffffff";
	const fg = dark ? "#e2e8f0" : "#0f172a";
	const muted = dark ? "#94a3b8" : "#64748b";
	const border = dark ? "#1e293b" : "#e2e8f0";
	const accent = "#0f766e";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		style: {
			fontFamily: "system-ui,sans-serif",
			background: bg,
			color: fg,
			padding: 12,
			margin: 0,
			minHeight: "100vh"
		},
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				style: {
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					marginBottom: 12
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
					style: { fontSize: 14 },
					children: "Services on Ledgerline"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/spaces",
					target: "_blank",
					rel: "noopener",
					style: {
						color: accent,
						fontSize: 12,
						textDecoration: "none"
					},
					children: "View all →"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				style: {
					display: "grid",
					gap: 10
				},
				children: [result.services.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: s.spaceSlug && s.slug ? `/spaces/${s.spaceSlug}/${s.slug}` : "/spaces",
					target: "_blank",
					rel: "noopener",
					style: {
						display: "block",
						border: `1px solid ${border}`,
						borderRadius: 8,
						padding: 10,
						textDecoration: "none",
						color: fg
					},
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							style: {
								fontWeight: 600,
								fontSize: 14
							},
							children: s.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							style: {
								fontSize: 12,
								color: muted,
								marginTop: 4
							},
							children: [s.spaceName, s.location ? ` · ${s.location}` : ""]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							style: {
								fontSize: 13,
								marginTop: 6,
								color: accent
							},
							children: money(s.priceCents, s.currency)
						})
					]
				}, s.id)), !result.services.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					style: {
						color: muted,
						fontSize: 13
					},
					children: "No live services match this filter yet."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				style: {
					marginTop: 14,
					fontSize: 11,
					color: muted,
					textAlign: "center"
				},
				children: ["Powered by ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: "/",
					target: "_blank",
					rel: "noopener",
					style: { color: accent },
					children: "Ledgerline"
				})]
			})
		]
	});
}
//#endregion
export { EmbedServices as component };

//# sourceMappingURL=services-BxC7uXdO.js.map