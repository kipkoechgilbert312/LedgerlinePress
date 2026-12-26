//#region src/lib/news/content-intelligence-staff.ts
/** Thin re-exports so function layer can gate scan without circular imports */
async function requireStaffProxy(context) {
	await (await import("./content-intelligence.server-CO8P8SRP.js")).runIntelligenceOverview(context);
}
async function scanRevivalOpportunities(data) {
	return (await import("./content-intelligence.server-CO8P8SRP.js")).scanRevivalOpportunities(data);
}
//#endregion
export { requireStaffProxy, scanRevivalOpportunities };

//# sourceMappingURL=content-intelligence-staff-DVBmn_Jf.js.map