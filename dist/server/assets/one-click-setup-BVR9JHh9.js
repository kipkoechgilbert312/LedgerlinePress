import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
//#region src/lib/news/one-click-setup.ts
var runOneClickSetupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("815b52fd41772e2dd9d4fb76567fdb3ae818d931f385db7837dc01ac43c24b22"));
var setupStatusFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("97dcf1f9e06cd332ecc21a322e3e892167e0561948db12319cfea75f7eb9351c"));
var migrationStatusFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("4cd96a08d55372f2b543f01dc26417464af1c00487eeacf43b7523a9b315e534"));
var runMigrationsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("8121bb92806b676fa308fd01a0628dae1034885dd61166a730b50a0db20aa82a"));
//#endregion
export { migrationStatusFn, runMigrationsFn, runOneClickSetupFn, setupStatusFn };

//# sourceMappingURL=one-click-setup-BVR9JHh9.js.map