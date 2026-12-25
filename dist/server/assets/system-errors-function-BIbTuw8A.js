import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/system-errors-function.ts?tss-serverfn-split
var reportSystemErrorFn_createServerFn_handler = createServerRpc({
	id: "b0bca25cab12754d930c04fc27c894b7b352be0d419b457105f410048f398ec3",
	name: "reportSystemErrorFn",
	filename: "src/lib/news/system-errors-function.ts"
}, (opts) => reportSystemErrorFn.__executeServer(opts));
var reportSystemErrorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(reportSystemErrorFn_createServerFn_handler, async ({ data, context }) => (await import("./system-errors.server-C2OyMRU2.js")).reportSystemErrorFn({ data }));
var adminGetErrorWithCodeFn_createServerFn_handler = createServerRpc({
	id: "a356dc4d7b14c78ac064d3da7b1ea0112c6fd22c12472e2f04988d833afdd3f3",
	name: "adminGetErrorWithCodeFn",
	filename: "src/lib/news/system-errors-function.ts"
}, (opts) => adminGetErrorWithCodeFn.__executeServer(opts));
var adminGetErrorWithCodeFn = createServerFn({ method: "GET" }).validator((data) => data).handler(adminGetErrorWithCodeFn_createServerFn_handler, async ({ data, context }) => (await import("./system-errors.server-C2OyMRU2.js")).adminGetErrorWithCodeFn({ data }));
var reportSqlErrorFn_createServerFn_handler = createServerRpc({
	id: "cbb9735dfd4cf84c1545c2c5dcbc4f5148f74c742448a3e1a97c76bbab64b22b",
	name: "reportSqlErrorFn",
	filename: "src/lib/news/system-errors-function.ts"
}, (opts) => reportSqlErrorFn.__executeServer(opts));
var reportSqlErrorFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(reportSqlErrorFn_createServerFn_handler, async ({ data, context }) => (await import("./system-errors.server-C2OyMRU2.js")).reportSqlErrorFn({ data }));
var adminListSqlErrorsFn_createServerFn_handler = createServerRpc({
	id: "a1dd67098974dd7d61fa5e98a58f02c3dd9d8b5a482063071f1064413ba3e8a7",
	name: "adminListSqlErrorsFn",
	filename: "src/lib/news/system-errors-function.ts"
}, (opts) => adminListSqlErrorsFn.__executeServer(opts));
var adminListSqlErrorsFn = createServerFn({ method: "GET" }).handler(adminListSqlErrorsFn_createServerFn_handler, async ({ context }) => (await import("./system-errors.server-C2OyMRU2.js")).adminListSqlErrorsFn());
var adminPreviewMigrationFn_createServerFn_handler = createServerRpc({
	id: "15e90a4530c9b1d1d60a853b2f0809b6de671c0d42e64200431f7937572e7d63",
	name: "adminPreviewMigrationFn",
	filename: "src/lib/news/system-errors-function.ts"
}, (opts) => adminPreviewMigrationFn.__executeServer(opts));
var adminPreviewMigrationFn = createServerFn({ method: "GET" }).validator((data) => data).handler(adminPreviewMigrationFn_createServerFn_handler, async ({ data, context }) => (await import("./system-errors.server-C2OyMRU2.js")).adminPreviewMigrationFn({ data }));
//#endregion
export { adminGetErrorWithCodeFn_createServerFn_handler, adminListSqlErrorsFn_createServerFn_handler, adminPreviewMigrationFn_createServerFn_handler, reportSqlErrorFn_createServerFn_handler, reportSystemErrorFn_createServerFn_handler };

//# sourceMappingURL=system-errors-function-BIbTuw8A.js.map