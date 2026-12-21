import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/user-admin-function.ts?tss-serverfn-split
var server = () => import("./user-admin.server-BTgn6IEp.js");
var searchUsersFn_createServerFn_handler = createServerRpc({
	id: "89310a738bc390a62088aed5eb410103c78780cd82bd6fbe7a6624613de186d4",
	name: "searchUsersFn",
	filename: "src/lib/news/user-admin-function.ts"
}, (opts) => searchUsersFn.__executeServer(opts));
var searchUsersFn = createServerFn({ method: "GET" }).validator((data) => data).handler(searchUsersFn_createServerFn_handler, async ({ data }) => (await server()).searchUsersFn({ data }));
var adminGetUserDetailFn_createServerFn_handler = createServerRpc({
	id: "f23a31edfc84b04c96067d550e3d86f46a4cacbe49e050f624b4d148e6ae6ca9",
	name: "adminGetUserDetailFn",
	filename: "src/lib/news/user-admin-function.ts"
}, (opts) => adminGetUserDetailFn.__executeServer(opts));
var adminGetUserDetailFn = createServerFn({ method: "GET" }).validator((data) => data).handler(adminGetUserDetailFn_createServerFn_handler, async ({ data }) => (await server()).adminGetUserDetailFn({ data }));
var adminListUsersByRoleFn_createServerFn_handler = createServerRpc({
	id: "a4f025d59449aebf4774881d4a56867f06ea13c1192a723d7ec4e4541842f29b",
	name: "adminListUsersByRoleFn",
	filename: "src/lib/news/user-admin-function.ts"
}, (opts) => adminListUsersByRoleFn.__executeServer(opts));
var adminListUsersByRoleFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(adminListUsersByRoleFn_createServerFn_handler, async ({ data }) => (await server()).adminListUsersByRoleFn({ data }));
var adminBanUserFn_createServerFn_handler = createServerRpc({
	id: "5adc3011a736b9d523f76d755906743d0f68eb908baeb8c6fa235d34c47e6e86",
	name: "adminBanUserFn",
	filename: "src/lib/news/user-admin-function.ts"
}, (opts) => adminBanUserFn.__executeServer(opts));
var adminBanUserFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminBanUserFn_createServerFn_handler, async ({ data }) => (await server()).adminBanUserFn({ data }));
var adminResendPasswordResetFn_createServerFn_handler = createServerRpc({
	id: "4bcff1081ff4c80bffce7f60d836b91c9ffada6391fa16126e010da179166154",
	name: "adminResendPasswordResetFn",
	filename: "src/lib/news/user-admin-function.ts"
}, (opts) => adminResendPasswordResetFn.__executeServer(opts));
var adminResendPasswordResetFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminResendPasswordResetFn_createServerFn_handler, async ({ data }) => (await server()).adminResendPasswordResetFn({ data }));
var adminSendMessageFn_createServerFn_handler = createServerRpc({
	id: "986a0e9e78faf9460b57d76e99cf8b91c23eec1a21525ca058e506f04d88df55",
	name: "adminSendMessageFn",
	filename: "src/lib/news/user-admin-function.ts"
}, (opts) => adminSendMessageFn.__executeServer(opts));
var adminSendMessageFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSendMessageFn_createServerFn_handler, async ({ data }) => (await server()).adminSendMessageFn({ data }));
var getSiteLocationFn_createServerFn_handler = createServerRpc({
	id: "568695e9d43aae370d36bbb5c64403c645e12f51a494f841a20ca24437faaeb4",
	name: "getSiteLocationFn",
	filename: "src/lib/news/user-admin-function.ts"
}, (opts) => getSiteLocationFn.__executeServer(opts));
var getSiteLocationFn = createServerFn({ method: "GET" }).handler(getSiteLocationFn_createServerFn_handler, async () => (await server()).getSiteLocationFn());
var adminSaveSiteLocationFn_createServerFn_handler = createServerRpc({
	id: "90d1d8886cc47e9491484d295b78683cf441df3d0a71600be2c82098ca93f0de",
	name: "adminSaveSiteLocationFn",
	filename: "src/lib/news/user-admin-function.ts"
}, (opts) => adminSaveSiteLocationFn.__executeServer(opts));
var adminSaveSiteLocationFn = createServerFn({ method: "POST" }).validator((data) => data).handler(adminSaveSiteLocationFn_createServerFn_handler, async ({ data }) => (await server()).adminSaveSiteLocationFn({ data }));
//#endregion
export { adminBanUserFn_createServerFn_handler, adminGetUserDetailFn_createServerFn_handler, adminListUsersByRoleFn_createServerFn_handler, adminResendPasswordResetFn_createServerFn_handler, adminSaveSiteLocationFn_createServerFn_handler, adminSendMessageFn_createServerFn_handler, getSiteLocationFn_createServerFn_handler, searchUsersFn_createServerFn_handler };

//# sourceMappingURL=user-admin-function-Dks-l-C3.js.map