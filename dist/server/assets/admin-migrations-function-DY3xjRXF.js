import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/admin-migrations-function.ts?tss-serverfn-split
var adminListMigrationsFn_createServerFn_handler = createServerRpc({
	id: "da1974cb41ecb868aeefecbab5b802b971e2eac38b68e7a56e43a468840f85be",
	name: "adminListMigrationsFn",
	filename: "src/lib/news/admin-migrations-function.ts"
}, (opts) => adminListMigrationsFn.__executeServer(opts));
var adminListMigrationsFn = createServerFn({ method: "GET" }).handler(adminListMigrationsFn_createServerFn_handler, async () => {
	return (await import("./admin-migrations.server-Cj37uFzt.js")).adminListMigrationsFn();
});
var adminRunPendingMigrationsFn_createServerFn_handler = createServerRpc({
	id: "c29013f2341069b197111894952831015843349b02d5747ab7e0b218fa217fb7",
	name: "adminRunPendingMigrationsFn",
	filename: "src/lib/news/admin-migrations-function.ts"
}, (opts) => adminRunPendingMigrationsFn.__executeServer(opts));
var adminRunPendingMigrationsFn = createServerFn({ method: "POST" }).validator((d) => d || {}).handler(adminRunPendingMigrationsFn_createServerFn_handler, async ({ data }) => {
	return (await import("./admin-migrations.server-Cj37uFzt.js")).adminRunPendingMigrationsFn({ data });
});
var adminRunOneMigrationFn_createServerFn_handler = createServerRpc({
	id: "c0905c24af6f239d053da6154fede7a8dabf544f07910ad1af899a42348316a8",
	name: "adminRunOneMigrationFn",
	filename: "src/lib/news/admin-migrations-function.ts"
}, (opts) => adminRunOneMigrationFn.__executeServer(opts));
var adminRunOneMigrationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminRunOneMigrationFn_createServerFn_handler, async ({ data }) => {
	return (await import("./admin-migrations.server-Cj37uFzt.js")).adminRunOneMigrationFn({ data });
});
//#endregion
export { adminListMigrationsFn_createServerFn_handler, adminRunOneMigrationFn_createServerFn_handler, adminRunPendingMigrationsFn_createServerFn_handler };

//# sourceMappingURL=admin-migrations-function-DY3xjRXF.js.map