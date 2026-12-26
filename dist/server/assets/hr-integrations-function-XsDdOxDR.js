import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/hr-integrations-function.ts?tss-serverfn-split
var server = () => import("./hr-integrations.server-B-sCxX2M.js");
var employerKanbanFn_createServerFn_handler = createServerRpc({
	id: "df7c55d6e19a92c8018e0cb3c578d88ba34a81e42b3a8465f18a011af6190324",
	name: "employerKanbanFn",
	filename: "src/lib/news/hr-integrations-function.ts"
}, (opts) => employerKanbanFn.__executeServer(opts));
var employerKanbanFn = createServerFn({ method: "GET" }).validator((data) => data || {}).handler(employerKanbanFn_createServerFn_handler, async ({ data }) => {
	return (await server()).employerKanbanFn({ data });
});
var employerMoveKanbanFn_createServerFn_handler = createServerRpc({
	id: "7557307feef3dc5db4488962f646b5635c2930b55f02eab04d004ac557561ad5",
	name: "employerMoveKanbanFn",
	filename: "src/lib/news/hr-integrations-function.ts"
}, (opts) => employerMoveKanbanFn.__executeServer(opts));
var employerMoveKanbanFn = createServerFn({ method: "POST" }).validator((data) => data).handler(employerMoveKanbanFn_createServerFn_handler, async ({ data }) => {
	return (await server()).employerMoveKanbanFn({ data });
});
var employerReportFn_createServerFn_handler = createServerRpc({
	id: "cdc4f94e4a0dee734d24e6adf92f22542df93a9d84be7267161aa4a5e5a60692",
	name: "employerReportFn",
	filename: "src/lib/news/hr-integrations-function.ts"
}, (opts) => employerReportFn.__executeServer(opts));
var employerReportFn = createServerFn({ method: "GET" }).handler(employerReportFn_createServerFn_handler, async () => {
	return (await server()).employerReportFn();
});
//#endregion
export { employerKanbanFn_createServerFn_handler, employerMoveKanbanFn_createServerFn_handler, employerReportFn_createServerFn_handler };

//# sourceMappingURL=hr-integrations-function-XsDdOxDR.js.map