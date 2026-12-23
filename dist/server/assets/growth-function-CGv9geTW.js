import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--JoMuPOz.js";
//#region src/lib/news/growth-function.ts
var listRolePermissionsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("59e15ff1077cb035d8a0058dd919afe1f2c345f3e1534c6478fca2630342769b"));
var setRolePermissionFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("5e3e318a2dc77e91303c0d6baf8e2e99e39f87bec2ae1e440a46d19540a5dcbc"));
var setUserPermissionOverrideFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("db857c025f4ebbff3fc3731dac9702bcd10380528e318e8c3c2829ecba57b967"));
var assignStaffRoleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("5206db77cbd618bf715041e7ad3b88602a66d6b4774a9bc007cd82fac971d7f4"));
var listDashboardFeaturesFn = createServerFn({ method: "GET" }).validator((dashboardKey) => dashboardKey || "").handler(createSsrRpc("7003819dc9bcf49d17ecbafd42afc14f3043a14c4dac0a36ee5e366946b766e0"));
var setDashboardFeatureFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("259266cf396e3264852fa2b4f43ed252eca01c5f50d96b6a2f1f38cba4a32d99"));
var recordShareEventFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("7dbf37b6cf622ddd3199c6c553e0eb91345719527f9491d3cff4356a653e68b6"));
var myReferralDashboardFn = createServerFn({ method: "GET" }).handler(createSsrRpc("774c77dfd48c42a5bc2ea1fc08c1a77ac18d40102708f649ce0cd0819b7c94d9"));
var trackReferralVisitFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("08ad18caceb9ec2e6e1e001445efbfd62693950fde0961a5dc00a966dfa9b30e"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("5c33de6c1e5a58384f81a06c69293de834683e47b10e5a149207242c8e170594"));
createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("0963acc4644ecd7e8c21ce652e786b1b386afa4bc8cfe202b777e70eb0bcf07b"));
var getSeoLandingFn = createServerFn({ method: "GET" }).validator((slug) => slug).handler(createSsrRpc("13a6b5b443dc7ef394f6eb2984c30cbdf42c195710ad1f8197ccf30101eb0a2b"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("e03258df7b75023afa30104a26b8d1d93c9d11cc1bafba7da8157cfb0b1f5074"));
var growthAnalyticsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("6092e64d254030f0f484faf5b3d8475bbe13cf7c7890b0ad2d357d16ce74f6a5"));
//#endregion
export { listRolePermissionsFn as a, setDashboardFeatureFn as c, trackReferralVisitFn as d, listDashboardFeaturesFn as i, setRolePermissionFn as l, getSeoLandingFn as n, myReferralDashboardFn as o, growthAnalyticsFn as r, recordShareEventFn as s, assignStaffRoleFn as t, setUserPermissionOverrideFn as u };

//# sourceMappingURL=growth-function-CGv9geTW.js.map