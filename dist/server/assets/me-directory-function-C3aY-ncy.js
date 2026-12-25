import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BafaKAkN.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/me-directory-function.ts?tss-serverfn-split
var server = () => import("./me-directory.server-B3eIqcvY.js");
var listMeDirectoryFn_createServerFn_handler = createServerRpc({
	id: "bee299fc07977b488228f73c676fcacf994a129fa129ebd1bb14ceecb63be290",
	name: "listMeDirectoryFn",
	filename: "src/lib/news/me-directory-function.ts"
}, (opts) => listMeDirectoryFn.__executeServer(opts));
var listMeDirectoryFn = createServerFn({ method: "GET" }).handler(listMeDirectoryFn_createServerFn_handler, async () => (await server()).listMeDirectory());
var getMePageDetailFn_createServerFn_handler = createServerRpc({
	id: "319bd54e11f6dc10725d2b8c9791caa78a59ce1f34e5a6b652248b9f481514cb",
	name: "getMePageDetailFn",
	filename: "src/lib/news/me-directory-function.ts"
}, (opts) => getMePageDetailFn.__executeServer(opts));
var getMePageDetailFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getMePageDetailFn_createServerFn_handler, async ({ data }) => (await server()).getMePageDetail(data.slug));
var adminListMeDirectoryFn_createServerFn_handler = createServerRpc({
	id: "74ee99255175b0f3aaa614c348c204ceac6399ea82cc80ad3bba9494d9278893",
	name: "adminListMeDirectoryFn",
	filename: "src/lib/news/me-directory-function.ts"
}, (opts) => adminListMeDirectoryFn.__executeServer(opts));
var adminListMeDirectoryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(adminListMeDirectoryFn_createServerFn_handler, async () => (await server()).adminListMeDirectory());
var adminSaveMeLinkFn_createServerFn_handler = createServerRpc({
	id: "3ae4efd6e298e58eedc0076f74ea682ca902bbfe71877136079f1b6789c5b8a9",
	name: "adminSaveMeLinkFn",
	filename: "src/lib/news/me-directory-function.ts"
}, (opts) => adminSaveMeLinkFn.__executeServer(opts));
var adminSaveMeLinkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(adminSaveMeLinkFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveMeLink(data));
var seedMeDirectoryFn_createServerFn_handler = createServerRpc({
	id: "bd6f6c4ea44dfa3d65ef8f69ececf48d74ceb42819f85204c4602b1540e37090",
	name: "seedMeDirectoryFn",
	filename: "src/lib/news/me-directory-function.ts"
}, (opts) => seedMeDirectoryFn.__executeServer(opts));
var seedMeDirectoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(seedMeDirectoryFn_createServerFn_handler, async () => (await server()).seedMeDirectory(true));
//#endregion
export { adminListMeDirectoryFn_createServerFn_handler, adminSaveMeLinkFn_createServerFn_handler, getMePageDetailFn_createServerFn_handler, listMeDirectoryFn_createServerFn_handler, seedMeDirectoryFn_createServerFn_handler };

//# sourceMappingURL=me-directory-function-C3aY-ncy.js.map