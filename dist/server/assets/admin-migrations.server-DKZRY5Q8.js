import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
//#region src/lib/news/admin-migrations.server.ts
/**
* Admin dashboard migration runner.
* Lists migrations/*.sql, shows applied vs pending (_migrations table),
* applies pending (or a single file) from the Desk — same logic as scripts/migrate.mjs.
*/
/**
* Apply one migration file by basename. Returns ok or throws.
*/
var adminListMigrationsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("da1d1a331d7c009a43da42178e9504b0545ace77960a05f2e5cdaa7a21128739"));
var adminRunPendingMigrationsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("e56ba0768934cb02dd15ed937065d46e1b639836f4d9b98078bbcdefab73dc9b"));
var adminRunOneMigrationFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8fca2c42ce7f825234bb1e85555732d085d5c2931eff6dc60d83154e5fac1a10"));
//#endregion
export { adminListMigrationsFn, adminRunOneMigrationFn, adminRunPendingMigrationsFn };

//# sourceMappingURL=admin-migrations.server-DKZRY5Q8.js.map