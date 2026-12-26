import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/career-resources-function.ts?tss-serverfn-split
var server = () => import("./career-resources.server-lXWnQObu.js");
var listCareerResourcesFn_createServerFn_handler = createServerRpc({
	id: "f6c350f1903abf61589fb4a8443ca9a992ab6b0d33ee373f6883f36672a04747",
	name: "listCareerResourcesFn",
	filename: "src/lib/news/career-resources-function.ts"
}, (opts) => listCareerResourcesFn.__executeServer(opts));
var listCareerResourcesFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(listCareerResourcesFn_createServerFn_handler, async ({ data }) => (await server()).listCareerResourcesFn({ data }));
var adminSaveCareerResourceFn_createServerFn_handler = createServerRpc({
	id: "50fc92da7cba67d9bd0e9bdbd6275fe3881d87f3c9022eb77a71688f88ba1a42",
	name: "adminSaveCareerResourceFn",
	filename: "src/lib/news/career-resources-function.ts"
}, (opts) => adminSaveCareerResourceFn.__executeServer(opts));
var adminSaveCareerResourceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveCareerResourceFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveCareerResourceFn({ data }));
var adminDeleteCareerResourceFn_createServerFn_handler = createServerRpc({
	id: "66cd489f6512bd780bfac2ac2e0fa30170aa5da6026de9dab916d07e8cc972e6",
	name: "adminDeleteCareerResourceFn",
	filename: "src/lib/news/career-resources-function.ts"
}, (opts) => adminDeleteCareerResourceFn.__executeServer(opts));
var adminDeleteCareerResourceFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminDeleteCareerResourceFn_createServerFn_handler, async ({ data }) => (await server()).adminDeleteCareerResourceFn({ data }));
//#endregion
export { adminDeleteCareerResourceFn_createServerFn_handler, adminSaveCareerResourceFn_createServerFn_handler, listCareerResourcesFn_createServerFn_handler };

//# sourceMappingURL=career-resources-function-CgtlGOHB.js.map