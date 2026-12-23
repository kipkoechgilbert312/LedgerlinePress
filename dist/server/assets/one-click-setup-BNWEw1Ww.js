import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BeymbZJd.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/one-click-setup.ts?tss-serverfn-split
var runOneClickSetupFn_createServerFn_handler = createServerRpc({
	id: "815b52fd41772e2dd9d4fb76567fdb3ae818d931f385db7837dc01ac43c24b22",
	name: "runOneClickSetupFn",
	filename: "src/lib/news/one-click-setup.ts"
}, (opts) => runOneClickSetupFn.__executeServer(opts));
var runOneClickSetupFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(runOneClickSetupFn_createServerFn_handler, async ({ data, context }) => {
	if (!context.userId) throw new Error("Sign in required");
	const server = await import("./one-click-setup.server-BwePMknQ.js");
	await server.requireAdminUser(context.userId);
	return server.runOneClickSetup(context.userId, data);
});
var setupStatusFn_createServerFn_handler = createServerRpc({
	id: "97dcf1f9e06cd332ecc21a322e3e892167e0561948db12319cfea75f7eb9351c",
	name: "setupStatusFn",
	filename: "src/lib/news/one-click-setup.ts"
}, (opts) => setupStatusFn.__executeServer(opts));
var setupStatusFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(setupStatusFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in required");
	const server = await import("./one-click-setup.server-BwePMknQ.js");
	await server.requireAdminUser(context.userId);
	return server.setupStatus();
});
var migrationStatusFn_createServerFn_handler = createServerRpc({
	id: "4cd96a08d55372f2b543f01dc26417464af1c00487eeacf43b7523a9b315e534",
	name: "migrationStatusFn",
	filename: "src/lib/news/one-click-setup.ts"
}, (opts) => migrationStatusFn.__executeServer(opts));
var migrationStatusFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(migrationStatusFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in required");
	const server = await import("./one-click-setup.server-BwePMknQ.js");
	await server.requireAdminUser(context.userId);
	return server.migrationStatus();
});
var runMigrationsFn_createServerFn_handler = createServerRpc({
	id: "8121bb92806b676fa308fd01a0628dae1034885dd61166a730b50a0db20aa82a",
	name: "runMigrationsFn",
	filename: "src/lib/news/one-click-setup.ts"
}, (opts) => runMigrationsFn.__executeServer(opts));
var runMigrationsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(runMigrationsFn_createServerFn_handler, async ({ context }) => {
	if (!context.userId) throw new Error("Sign in required");
	const server = await import("./one-click-setup.server-BwePMknQ.js");
	await server.requireAdminUser(context.userId);
	return server.runMigrations(context.userId);
});
//#endregion
export { migrationStatusFn_createServerFn_handler, runMigrationsFn_createServerFn_handler, runOneClickSetupFn_createServerFn_handler, setupStatusFn_createServerFn_handler };

//# sourceMappingURL=one-click-setup-BNWEw1Ww.js.map