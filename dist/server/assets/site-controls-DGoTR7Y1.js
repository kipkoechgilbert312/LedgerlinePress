import { a as __toESM } from "./rolldown-runtime-7_rZTKki.js";
import { t as require_react } from "./react-BDhxiwV5.js";
import { t as require_jsx_runtime } from "./jsx-runtime-jFalHeq5.js";
import { a as btnLine, i as btnClass, o as inputClass, r as areaClass } from "./ui-DouVoCoB.js";
import { i as siteControlsAdminFn, n as notifyMaintenanceEmailFn, o as troubleshootSiteFn, r as saveSiteControlsFn } from "./site-controls-function-B605yMqm.js";
//#region src/components/admin-phase4-ownership-panel.tsx
var import_react = /* @__PURE__ */ __toESM(require_react(), 1);
var import_jsx_runtime = require_jsx_runtime();
/** Phase 4 checklist for long-term ownership (domain, SOPs, backups, rails). */
function AdminPhase4OwnershipPanel() {
	const [open, setOpen] = (0, import_react.useState)(true);
	if (!open) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: btnLine,
		onClick: () => setOpen(true),
		children: "Show Phase 4 ownership checklist"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3 rounded-xl border border-line bg-card p-4 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-start justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-serif text-lg text-claret",
				children: "Phase 4 — Ownership moat"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-mute",
				children: "Domain, SOPs, backups, multi-network ads, M-Pesa + bank rails."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "text-xs text-mute underline",
				onClick: () => setOpen(false),
				children: "Hide"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
			className: "list-disc space-y-2 pl-5 text-ink",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Brand domain + email" }), " — set Brand domain / from-email under Pages settings; own DNS + SSL."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "SOPs" }), " — publish (SEO gate → approve → IndexNow), ad review, author payouts in docs/PHASE4_OWNERSHIP_SOPS.md."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Backups" }), " — DB snapshots + offsite dump; code in company git; code-backup migration tooling."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Ad independence" }), " — enable ≥2 networks + house ads; use the Ad placement map to rebalance."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Payment rails" }), " — M-Pesa STK/paybill and bank under the same legal entity; test payouts."] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "Messaging" }), " — message box is staff/promoted only; public uses Contact, Help, Support, email. Toggle public phone under Pages settings."] })
			]
		})]
	});
}
//#endregion
//#region src/components/admin-site-controls-panel.tsx
function AdminSiteControlsPanel() {
	const [c, setC] = (0, import_react.useState)(null);
	const [msg, setMsg] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function load() {
		try {
			setC(await siteControlsAdminFn());
		} catch (e) {
			setMsg(e instanceof Error ? e.message : "Failed");
		}
	}
	(0, import_react.useEffect)(() => {
		load();
	}, []);
	if (!c) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-mute",
		children: "Loading site controls…"
	});
	const disabled = c.disabledDashboards || [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "max-w-2xl space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminPhase4OwnershipPanel, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-lg font-semibold",
				children: "Site controls"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-mute mt-1",
				children: "Registration lock, dashboard view-only mode, scheduled maintenance emails, and troubleshoot tools. During maintenance only administrators can use the desk."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-xl border border-line p-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "text-sm font-semibold",
					children: "Registration"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex items-center gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "checkbox",
						checked: !!c.registrationDisabled,
						onChange: (e) => setC({
							...c,
							registrationDisabled: e.target.checked
						})
					}), "Disable all new registration"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-xl border border-line p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Dashboards"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: !!c.allDashboardsDisabled,
								onChange: (e) => setC({
									...c,
									allDashboardsDisabled: e.target.checked
								})
							}),
							"Disable actions on ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: "all" }),
							" user dashboards (view-only)"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-mute",
						children: "Or select specific dashboards:"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: (c.dashboardCatalog || []).map((d) => {
							const on = disabled.includes(d.key);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1 rounded-full border border-line px-2 py-1 text-xs",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked: on,
									onChange: () => {
										const next = on ? disabled.filter((k) => k !== d.key) : [...disabled, d.key];
										setC({
											...c,
											disabledDashboards: next
										});
									}
								}), d.label]
							}, d.key);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2 rounded-xl border border-line p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-sm font-semibold",
						children: "Maintenance schedule"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "checkbox",
							checked: !!c.maintenanceMode,
							onChange: (e) => setC({
								...c,
								maintenanceMode: e.target.checked
							})
						}), "Maintenance mode is ON (public offline; admin desk only)"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 2,
						value: c.maintenanceMessage || "",
						onChange: (e) => setC({
							...c,
							maintenanceMessage: e.target.value
						}),
						placeholder: "Public maintenance message"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-2 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs",
							children: ["Starts at (ISO)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1 w-full",
								value: c.maintenanceStartsAt || "",
								onChange: (e) => setC({
									...c,
									maintenanceStartsAt: e.target.value
								}),
								placeholder: "2026-10-28T02:00:00+03:00"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs",
							children: ["Ends at (ISO)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: inputClass + " mt-1 w-full",
								value: c.maintenanceEndsAt || "",
								onChange: (e) => setC({
									...c,
									maintenanceEndsAt: e.target.value
								}),
								placeholder: "2026-10-28T06:00:00+03:00"
							})]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: areaClass + " w-full",
						rows: 2,
						value: c.maintenanceNotifyMessage || "",
						onChange: (e) => setC({
							...c,
							maintenanceNotifyMessage: e.target.value
						}),
						placeholder: "Email body for users about the schedule"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => {
							setBusy(true);
							notifyMaintenanceEmailFn().then((r) => setMsg(r.message)).catch((e) => setMsg(e instanceof Error ? e.message : "Notify failed")).finally(() => setBusy(false));
						},
						children: "Email users about maintenance"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass + " bg-claret text-white",
						disabled: busy,
						onClick: () => {
							setBusy(true);
							saveSiteControlsFn({ data: {
								registrationDisabled: c.registrationDisabled,
								allDashboardsDisabled: c.allDashboardsDisabled,
								disabledDashboards: c.disabledDashboards,
								maintenanceMode: c.maintenanceMode,
								maintenanceMessage: c.maintenanceMessage,
								maintenanceStartsAt: c.maintenanceStartsAt || null,
								maintenanceEndsAt: c.maintenanceEndsAt || null,
								maintenanceNotifyMessage: c.maintenanceNotifyMessage
							} }).then(() => {
								setMsg("Site controls saved.");
								return load();
							}).catch((e) => setMsg(e instanceof Error ? e.message : "Save failed")).finally(() => setBusy(false));
						},
						children: "Save controls"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => {
							setBusy(true);
							troubleshootSiteFn({ data: { action: "health" } }).then((r) => setMsg(JSON.stringify(r.health?.checks || r, null, 0).slice(0, 400))).catch((e) => setMsg(e instanceof Error ? e.message : "Failed")).finally(() => setBusy(false));
						},
						children: "Troubleshoot health"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => {
							setBusy(true);
							troubleshootSiteFn({ data: { action: "safe_update" } }).then((r) => setMsg(r.message || "OK")).catch((e) => setMsg(e instanceof Error ? e.message : "Failed")).finally(() => setBusy(false));
						},
						children: "Safe system stamp"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: btnClass,
						disabled: busy,
						onClick: () => {
							setBusy(true);
							troubleshootSiteFn({ data: { action: "restart_hint" } }).then((r) => setMsg(r.message || "OK")).catch((e) => setMsg(e instanceof Error ? e.message : "Failed")).finally(() => setBusy(false));
						},
						children: "Restart instructions"
					})
				]
			}),
			msg ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm whitespace-pre-wrap text-teal-900",
				children: msg
			}) : null
		]
	});
}
//#endregion
//#region src/routes/desk/site-controls.tsx?tsr-split=component
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "p-4",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminSiteControlsPanel, {})
});
//#endregion
export { SplitComponent as component };

//# sourceMappingURL=site-controls-DGoTR7Y1.js.map