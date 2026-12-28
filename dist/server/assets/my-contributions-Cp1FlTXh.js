//#region src/lib/news/my-contributions.ts
var EMPTY_CONTRIBUTIONS = {
	published: 0,
	pending: 0,
	drafts: 0,
	revision: 0,
	rejected: 0,
	earningsCents: 0,
	last30Cents: 0,
	recent: []
};
/** True when the user has anything to show. Empty personal sections are never rendered. */
function hasContributions(c) {
	return c.published + c.pending + c.drafts + c.revision + c.rejected > 0 || c.earningsCents > 0;
}
//#endregion
export { hasContributions as n, EMPTY_CONTRIBUTIONS as t };

//# sourceMappingURL=my-contributions-Cp1FlTXh.js.map