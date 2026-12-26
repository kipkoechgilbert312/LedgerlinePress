import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/growth-function.ts?tss-serverfn-split
var server = () => import("./growth.server-CJ3ycKNE.js");
var listRolePermissionsFn_createServerFn_handler = createServerRpc({
	id: "59e15ff1077cb035d8a0058dd919afe1f2c345f3e1534c6478fca2630342769b",
	name: "listRolePermissionsFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => listRolePermissionsFn.__executeServer(opts));
var listRolePermissionsFn = createServerFn({ method: "GET" }).handler(listRolePermissionsFn_createServerFn_handler, async () => (await server()).listRolePermissionsFn());
var setRolePermissionFn_createServerFn_handler = createServerRpc({
	id: "5e3e318a2dc77e91303c0d6baf8e2e99e39f87bec2ae1e440a46d19540a5dcbc",
	name: "setRolePermissionFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => setRolePermissionFn.__executeServer(opts));
var setRolePermissionFn = createServerFn({ method: "POST" }).validator((d) => d).handler(setRolePermissionFn_createServerFn_handler, async ({ data }) => (await server()).setRolePermissionFn({ data }));
var setUserPermissionOverrideFn_createServerFn_handler = createServerRpc({
	id: "db857c025f4ebbff3fc3731dac9702bcd10380528e318e8c3c2829ecba57b967",
	name: "setUserPermissionOverrideFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => setUserPermissionOverrideFn.__executeServer(opts));
var setUserPermissionOverrideFn = createServerFn({ method: "POST" }).validator((d) => d).handler(setUserPermissionOverrideFn_createServerFn_handler, async ({ data }) => (await server()).setUserPermissionOverrideFn({ data }));
var assignStaffRoleFn_createServerFn_handler = createServerRpc({
	id: "5206db77cbd618bf715041e7ad3b88602a66d6b4774a9bc007cd82fac971d7f4",
	name: "assignStaffRoleFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => assignStaffRoleFn.__executeServer(opts));
var assignStaffRoleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(assignStaffRoleFn_createServerFn_handler, async ({ data }) => (await server()).assignStaffRoleFn({ data }));
var listDashboardFeaturesFn_createServerFn_handler = createServerRpc({
	id: "7003819dc9bcf49d17ecbafd42afc14f3043a14c4dac0a36ee5e366946b766e0",
	name: "listDashboardFeaturesFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => listDashboardFeaturesFn.__executeServer(opts));
var listDashboardFeaturesFn = createServerFn({ method: "GET" }).validator((dashboardKey) => dashboardKey || "").handler(listDashboardFeaturesFn_createServerFn_handler, async ({ data }) => (await server()).listDashboardFeaturesFn({ data }));
var setDashboardFeatureFn_createServerFn_handler = createServerRpc({
	id: "259266cf396e3264852fa2b4f43ed252eca01c5f50d96b6a2f1f38cba4a32d99",
	name: "setDashboardFeatureFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => setDashboardFeatureFn.__executeServer(opts));
var setDashboardFeatureFn = createServerFn({ method: "POST" }).validator((d) => d).handler(setDashboardFeatureFn_createServerFn_handler, async ({ data }) => (await server()).setDashboardFeatureFn({ data }));
var recordShareEventFn_createServerFn_handler = createServerRpc({
	id: "7dbf37b6cf622ddd3199c6c553e0eb91345719527f9491d3cff4356a653e68b6",
	name: "recordShareEventFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => recordShareEventFn.__executeServer(opts));
var recordShareEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordShareEventFn_createServerFn_handler, async ({ data }) => (await server()).recordShareEventFn({ data }));
var myReferralDashboardFn_createServerFn_handler = createServerRpc({
	id: "774c77dfd48c42a5bc2ea1fc08c1a77ac18d40102708f649ce0cd0819b7c94d9",
	name: "myReferralDashboardFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => myReferralDashboardFn.__executeServer(opts));
var myReferralDashboardFn = createServerFn({ method: "GET" }).handler(myReferralDashboardFn_createServerFn_handler, async () => (await server()).myReferralDashboardFn());
var trackReferralVisitFn_createServerFn_handler = createServerRpc({
	id: "08ad18caceb9ec2e6e1e001445efbfd62693950fde0961a5dc00a966dfa9b30e",
	name: "trackReferralVisitFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => trackReferralVisitFn.__executeServer(opts));
var trackReferralVisitFn = createServerFn({ method: "POST" }).validator((d) => d).handler(trackReferralVisitFn_createServerFn_handler, async ({ data }) => (await server()).trackReferralVisitFn({ data }));
var attributeReferralFn_createServerFn_handler = createServerRpc({
	id: "5c33de6c1e5a58384f81a06c69293de834683e47b10e5a149207242c8e170594",
	name: "attributeReferralFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => attributeReferralFn.__executeServer(opts));
var attributeReferralFn = createServerFn({ method: "POST" }).validator((d) => d).handler(attributeReferralFn_createServerFn_handler, async ({ data }) => (await server()).attributeReferralFn({ data }));
var listSeoLandingsFn_createServerFn_handler = createServerRpc({
	id: "0963acc4644ecd7e8c21ce652e786b1b386afa4bc8cfe202b777e70eb0bcf07b",
	name: "listSeoLandingsFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => listSeoLandingsFn.__executeServer(opts));
var listSeoLandingsFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(listSeoLandingsFn_createServerFn_handler, async ({ data }) => (await server()).listSeoLandingsFn({ data }));
var getSeoLandingFn_createServerFn_handler = createServerRpc({
	id: "13a6b5b443dc7ef394f6eb2984c30cbdf42c195710ad1f8197ccf30101eb0a2b",
	name: "getSeoLandingFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => getSeoLandingFn.__executeServer(opts));
var getSeoLandingFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(getSeoLandingFn_createServerFn_handler, async ({ data }) => (await server()).getSeoLandingFn({ data }));
var adminUpsertSeoLandingFn_createServerFn_handler = createServerRpc({
	id: "e03258df7b75023afa30104a26b8d1d93c9d11cc1bafba7da8157cfb0b1f5074",
	name: "adminUpsertSeoLandingFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => adminUpsertSeoLandingFn.__executeServer(opts));
var adminUpsertSeoLandingFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminUpsertSeoLandingFn_createServerFn_handler, async ({ data }) => (await server()).adminUpsertSeoLandingFn({ data }));
var growthAnalyticsFn_createServerFn_handler = createServerRpc({
	id: "6092e64d254030f0f484faf5b3d8475bbe13cf7c7890b0ad2d357d16ce74f6a5",
	name: "growthAnalyticsFn",
	filename: "src/lib/news/growth-function.ts"
}, (opts) => growthAnalyticsFn.__executeServer(opts));
var growthAnalyticsFn = createServerFn({ method: "GET" }).handler(growthAnalyticsFn_createServerFn_handler, async () => (await server()).growthAnalyticsFn());
//#endregion
export { adminUpsertSeoLandingFn_createServerFn_handler, assignStaffRoleFn_createServerFn_handler, attributeReferralFn_createServerFn_handler, getSeoLandingFn_createServerFn_handler, growthAnalyticsFn_createServerFn_handler, listDashboardFeaturesFn_createServerFn_handler, listRolePermissionsFn_createServerFn_handler, listSeoLandingsFn_createServerFn_handler, myReferralDashboardFn_createServerFn_handler, recordShareEventFn_createServerFn_handler, setDashboardFeatureFn_createServerFn_handler, setRolePermissionFn_createServerFn_handler, setUserPermissionOverrideFn_createServerFn_handler, trackReferralVisitFn_createServerFn_handler };

//# sourceMappingURL=growth-function-BlrSQ13J.js.map