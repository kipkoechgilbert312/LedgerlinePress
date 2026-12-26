import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/site-controls.server.ts
/**
* Site controls: registration lock, dashboard disable (view-only),
* scheduled maintenance + email notify, admin-only during maintenance.
*/
function text(v) {
	return v == null ? "" : String(v);
}
function flag(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
async function q(sql, params = []) {
	const anyDb = await getSql();
	if (typeof anyDb.unsafe === "function") return await anyDb.unsafe(sql, params);
	return await anyDb.query(sql, params);
}
var DASHBOARD_KEYS = [
	{
		key: "heartbridge",
		label: "HeartBridge / Advice"
	},
	{
		key: "reporters",
		label: "Community Reporters"
	},
	{
		key: "classifieds",
		label: "SokoHub / Classifieds"
	},
	{
		key: "jobs",
		label: "CareerBridge / Jobs"
	},
	{
		key: "courses",
		label: "StudyHub / Courses"
	},
	{
		key: "open_feed",
		label: "Open feed"
	},
	{
		key: "community",
		label: "Community"
	},
	{
		key: "earn",
		label: "Reader Rewards"
	},
	{
		key: "services",
		label: "Career services (CV builder)"
	},
	{
		key: "account",
		label: "Account dashboard"
	},
	{
		key: "employer",
		label: "Employer dashboard"
	}
];
function parseDisabled(raw) {
	try {
		const j = JSON.parse(text(raw) || "[]");
		return Array.isArray(j) ? j.map(String) : [];
	} catch {
		return [];
	}
}
async function getSiteControls() {
	try {
		const r = (await q(`select registration_disabled, all_dashboards_disabled, disabled_dashboards,
              maintenance_mode, maintenance_message, maintenance_starts_at, maintenance_ends_at,
              maintenance_notify_sent, maintenance_notify_message
       from site_settings where id = 1 limit 1`))[0] || {};
		return {
			registrationDisabled: flag(r.registration_disabled),
			allDashboardsDisabled: flag(r.all_dashboards_disabled),
			disabledDashboards: parseDisabled(r.disabled_dashboards),
			maintenanceMode: flag(r.maintenance_mode),
			maintenanceMessage: text(r.maintenance_message),
			maintenanceStartsAt: text(r.maintenance_starts_at),
			maintenanceEndsAt: text(r.maintenance_ends_at),
			maintenanceNotifySent: flag(r.maintenance_notify_sent),
			maintenanceNotifyMessage: text(r.maintenance_notify_message)
		};
	} catch {
		return {
			registrationDisabled: false,
			allDashboardsDisabled: false,
			disabledDashboards: [],
			maintenanceMode: false,
			maintenanceMessage: "",
			maintenanceStartsAt: "",
			maintenanceEndsAt: "",
			maintenanceNotifySent: false,
			maintenanceNotifyMessage: ""
		};
	}
}
/** Public: is this dashboard key write-locked? */
async function isDashboardWriteDisabled(key) {
	const c = await getSiteControls();
	if (c.allDashboardsDisabled) return true;
	return c.disabledDashboards.map((k) => k.toLowerCase()).includes(key.toLowerCase());
}
var siteControlsPublicFn = createServerFn({ method: "GET" }).handler(createSsrRpc("6b73c996adff821c4d395a8b13396a286735f09947ebcef820e3e88245e1ddbf"));
var siteControlsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("a57dacf4c222e2203c96c64300c2a4a803f0c62da119983858507acd32d036af"));
var saveSiteControlsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("ad300e227d2398cd6ee1f0f90be00713d108de29a9196415a01161acd73f50b7"));
/** Email all known users about scheduled maintenance (best-effort). */
var notifyMaintenanceEmailFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("3d0ced76fc2e7536a0113bae00aeadbde1f3c65eca58ceba31a0dad77740acdb"));
var assertRegistrationAllowedFn = createServerFn({ method: "GET" }).handler(createSsrRpc("928b7d469ccf52f1b97c1c364ebc4dda62c3fc1dc9bb06010946b639283409b4"));
/** Call from dashboard mutations: throws if dashboard is view-only */
async function assertDashboardWritable(dashboardKey) {
	if (await isDashboardWriteDisabled(dashboardKey)) throw new Error("This dashboard is view-only right now. LedgerlinePress has disabled actions on this dashboard.");
}
var troubleshootSiteFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("a49a7c69182eb954158f0408ad3603093a554cb33a13b9c6c40fa134d7e2f445"));
//#endregion
export { DASHBOARD_KEYS, assertDashboardWritable, assertRegistrationAllowedFn, getSiteControls, isDashboardWriteDisabled, notifyMaintenanceEmailFn, saveSiteControlsFn, siteControlsAdminFn, siteControlsPublicFn, troubleshootSiteFn };

//# sourceMappingURL=site-controls.server-XuEPooUU.js.map