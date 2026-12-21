import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
import "node:fs";
import "node:path";
process.cwd();
var reportSystemErrorFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("e3d8b8d9c3047a5b1f7f67ba5524ebb0b3b055706ec7d766ee655587d4d9c0fd"));
var adminGetErrorWithCodeFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b8316379a47a8db6309f6507f8a37c020553b14c3bbe293c38d158a997f77a53"));
var reportSqlErrorFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ba00c5031597f6a84076250c242506036032147e18f2cc03237aef85fbfd7dcf"));
var adminListSqlErrorsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("11c567665ef004311526477a162523461c854bd7a12eb762dcd2e47cd4a947a3"));
var adminPreviewMigrationFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("b93e28f4f420cf50920227d78bdb83f8c22ec043791eb9168f69cf4f17a9196b"));
//#endregion
export { adminGetErrorWithCodeFn, adminListSqlErrorsFn, adminPreviewMigrationFn, reportSqlErrorFn, reportSystemErrorFn };

//# sourceMappingURL=system-errors.server-DukJKTit.js.map