//#region src/lib/auth/resolve-dashboard.ts
var STAFF = /* @__PURE__ */ new Set([
	"admin",
	"super_admin",
	"superadmin",
	"editor"
]);
function normalizeRole(role) {
	return String(role || "").trim().toLowerCase();
}
/** Map profile role → dashboard path. Staff always /desk. */
function dashboardPathForRole(roleRaw) {
	const r = normalizeRole(roleRaw);
	if (STAFF.has(r)) return "/desk";
	switch (r) {
		case "author":
		case "columnist":
		case "specialist":
		case "recipe_chef": return "/author/dashboard";
		case "community_reporter":
		case "reporter": return "/reporters/dashboard";
		case "hope_contributor":
		case "hope": return "/hope/dashboard";
		case "heartbridge": return "/heartbridge/dashboard";
		case "soko_seller":
		case "seller": return "/classifieds/dashboard";
		case "employer": return "/employer/dashboard";
		case "career_seeker":
		case "seeker": return "/seeker/dashboard";
		case "business_connect": return "/directory/dashboard";
		case "savings": return "/savings";
		case "entertainment":
		case "creator": return "/entertainment/dashboard";
		case "event_organizer":
		case "organizer":
		case "events": return "/events/dashboard";
		case "subscriber":
		case "reader":
		case "member": return "/earn";
		default: return "/my-dashboard";
	}
}
/**
* Resolve final destination after ensureProfile.
* Order: founding/staff → employer markers → preferred pathway (soft roles only) → role map.
*/
function resolveDashboardDestination(input) {
	let r = normalizeRole(input.role);
	const preferred = normalizeRole(input.preferredRole);
	const jobRole = normalizeRole(input.jobRole);
	const accountType = normalizeRole(input.accountType);
	if (input.founding || STAFF.has(r) || preferred === "admin" || preferred === "super_admin" || preferred === "editor") {
		if (r === "superadmin") r = "super_admin";
		if (!STAFF.has(r)) r = preferred === "editor" ? "editor" : "admin";
		return {
			role: r,
			path: "/desk",
			isStaff: true
		};
	}
	if (preferred === "employer" || r === "employer" || jobRole === "employer" || accountType === "employer") return {
		role: "employer",
		path: "/employer/dashboard",
		isStaff: false
	};
	if (preferred === "event_organizer" || preferred === "organizer" || preferred === "events" || r === "event_organizer" || r === "organizer" || jobRole === "event_organizer" || accountType === "event_organizer") return {
		role: "event_organizer",
		path: "/events/dashboard",
		isStaff: false
	};
	if ((preferred === "author" || preferred === "writer") && !STAFF.has(r) && r !== "employer") r = "author";
	if (preferred && preferred !== "subscriber" && preferred !== "reader" && !STAFF.has(r) && r !== "employer" && (r === "subscriber" || r === "reader" || r === "member" || !r)) r = preferred;
	return {
		role: r || "subscriber",
		path: dashboardPathForRole(r || "subscriber"),
		isStaff: false
	};
}
/** Client helper: ensureProfile then hard-navigate once. */
async function navigateToResolvedDashboard(opts) {
	const preferred = opts?.preferredRole || (typeof sessionStorage !== "undefined" ? sessionStorage.getItem("ll-preferred-role") || "" : "");
	let path = opts?.fallbackPath || "/my-dashboard";
	try {
		const { ensureProfileFn } = await import("./api-functions-CuxPHAhH.js").then((n) => n.r);
		const s = await ensureProfileFn({ data: {
			referralCode: "",
			inviteCode: "",
			preferredRole: preferred === "admin" || preferred === "super_admin" || preferred === "editor" ? preferred : preferred || void 0
		} });
		const resolved = resolveDashboardDestination({
			role: s?.role,
			founding: s?.founding,
			jobRole: s?.jobRole || s?.job_role,
			accountType: s?.accountType || s?.account_type,
			preferredRole: preferred
		});
		path = resolved.path;
		if (resolved.isStaff || s?.founding) path = "/desk";
		else if (preferred === "admin" || preferred === "super_admin" || preferred === "editor") {
			const role = String(s?.role || resolved.role || "").toLowerCase();
			if ([
				"admin",
				"super_admin",
				"superadmin",
				"editor"
			].includes(role) || s?.founding) path = "/desk";
		}
		try {
			if (resolved.isStaff) {
				sessionStorage.setItem("ll-preferred-role", "admin");
				sessionStorage.setItem("ll-role-resolved", resolved.role);
			} else if (resolved.role) {
				sessionStorage.setItem("ll-preferred-role", resolved.role);
				sessionStorage.setItem("ll-role-resolved", resolved.role);
			}
			sessionStorage.setItem("ll-post-login-redirect", path);
		} catch {}
	} catch {}
	if (typeof window !== "undefined" && !(opts?.stayIfThere && window.location.pathname === path)) window.location.replace(path);
	return path;
}
//#endregion
export { navigateToResolvedDashboard as n, dashboardPathForRole as t };

//# sourceMappingURL=resolve-dashboard-CaThlPE0.js.map