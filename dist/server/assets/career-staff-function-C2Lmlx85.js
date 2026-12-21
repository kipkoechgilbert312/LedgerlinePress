import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/career-staff-function.ts?tss-serverfn-split
var server = () => import("./career-staff.server-4pNCBUq6.js");
var listCareerPositionsFn_createServerFn_handler = createServerRpc({
	id: "c2342eaedf1a9bcacace0f37805fdbae308acbd9b3a82d683971286fc1175611",
	name: "listCareerPositionsFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => listCareerPositionsFn.__executeServer(opts));
var listCareerPositionsFn = createServerFn({ method: "GET" }).handler(listCareerPositionsFn_createServerFn_handler, async () => (await server()).listCareerPositionsFn());
var getCareerPositionFn_createServerFn_handler = createServerRpc({
	id: "9ed59be52bd09d8e8312239fb2f4f8805c613510b32aec7616970df0778bd41d",
	name: "getCareerPositionFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => getCareerPositionFn.__executeServer(opts));
var getCareerPositionFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getCareerPositionFn_createServerFn_handler, async ({ data }) => (await server()).getCareerPositionFn({ data }));
var submitCareerApplicationFn_createServerFn_handler = createServerRpc({
	id: "b816bccd333fb17f5846cc6a595f98fb9a495279ae084bae7205eebb33be31a4",
	name: "submitCareerApplicationFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => submitCareerApplicationFn.__executeServer(opts));
var submitCareerApplicationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitCareerApplicationFn_createServerFn_handler, async ({ data, context }) => (await server()).submitCareerApplicationFn({
	data,
	context
}));
var adminSaveCareerPositionFn_createServerFn_handler = createServerRpc({
	id: "d875bcfa997914de601f8b5dafb56c756a9d02b7e748a09ef44aa771482ef7ea",
	name: "adminSaveCareerPositionFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => adminSaveCareerPositionFn.__executeServer(opts));
var adminSaveCareerPositionFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminSaveCareerPositionFn_createServerFn_handler, async ({ data, context }) => (await server()).adminSaveCareerPositionFn({
	data,
	context
}));
var adminListCareerApplicationsFn_createServerFn_handler = createServerRpc({
	id: "a10c3db0c8ebfd640346bd7bc09b33b07005dbaaca7f3f2e19aa92fc35edd0c2",
	name: "adminListCareerApplicationsFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => adminListCareerApplicationsFn.__executeServer(opts));
var adminListCareerApplicationsFn = createServerFn({ method: "GET" }).handler(adminListCareerApplicationsFn_createServerFn_handler, async ({ context }) => {
	try {
		return await (await server()).adminListCareerApplicationsFn({ context });
	} catch {
		return await (await server()).adminListCareerApplicationsFn();
	}
});
var adminHireApplicantFn_createServerFn_handler = createServerRpc({
	id: "51a4217a8ef662f3bfa49e3c1bd031784504c562fce098c003ff2c8379129113",
	name: "adminHireApplicantFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => adminHireApplicantFn.__executeServer(opts));
var adminHireApplicantFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminHireApplicantFn_createServerFn_handler, async ({ data, context }) => (await server()).adminHireApplicantFn({
	data,
	context
}));
var adminGrantCapabilityFn_createServerFn_handler = createServerRpc({
	id: "801a4bc7fc379f47903a42504c39a144d6aac22818d187938289e451f6aba650",
	name: "adminGrantCapabilityFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => adminGrantCapabilityFn.__executeServer(opts));
var adminGrantCapabilityFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminGrantCapabilityFn_createServerFn_handler, async ({ data, context }) => (await server()).adminGrantCapabilityFn({
	data,
	context
}));
var getMyCapabilitiesFn_createServerFn_handler = createServerRpc({
	id: "d40dc3395729de02fd655714a3a23b5be207f16493cfdf57af62b84a3b5f821b",
	name: "getMyCapabilitiesFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => getMyCapabilitiesFn.__executeServer(opts));
var getMyCapabilitiesFn = createServerFn({ method: "GET" }).handler(getMyCapabilitiesFn_createServerFn_handler, async ({ context }) => {
	try {
		return await (await server()).getMyCapabilitiesFn({ context });
	} catch {
		return await (await server()).getMyCapabilitiesFn({});
	}
});
var getStaffDashboardFn_createServerFn_handler = createServerRpc({
	id: "57793db49c81d982ae3085eaecd354f83e226be0b7726a66add4861080cddc7f",
	name: "getStaffDashboardFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => getStaffDashboardFn.__executeServer(opts));
var getStaffDashboardFn = createServerFn({ method: "GET" }).handler(getStaffDashboardFn_createServerFn_handler, async ({ context }) => {
	try {
		return await (await server()).getStaffDashboardFn({ context });
	} catch {
		return await (await server()).getStaffDashboardFn({});
	}
});
var submitPaymentVerificationFn_createServerFn_handler = createServerRpc({
	id: "552a0313851c60b95a5e464e9cd69628147d5b1cad6dbee6ff4b04f4b0134717",
	name: "submitPaymentVerificationFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => submitPaymentVerificationFn.__executeServer(opts));
var submitPaymentVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(submitPaymentVerificationFn_createServerFn_handler, async ({ data, context }) => (await server()).submitPaymentVerificationFn({
	data,
	context
}));
var adminListPaymentVerificationsFn_createServerFn_handler = createServerRpc({
	id: "4449f0c5ab4ce9e22c4d370e5912be7fa908f8d6f730db3b209e67f0f7f1e2b3",
	name: "adminListPaymentVerificationsFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => adminListPaymentVerificationsFn.__executeServer(opts));
var adminListPaymentVerificationsFn = createServerFn({ method: "GET" }).handler(adminListPaymentVerificationsFn_createServerFn_handler, async ({ context }) => {
	try {
		return await (await server()).adminListPaymentVerificationsFn({ context });
	} catch {
		return await (await server()).adminListPaymentVerificationsFn();
	}
});
var adminResolvePaymentVerificationFn_createServerFn_handler = createServerRpc({
	id: "ea84db2f00ae3cac3a862d3b53c9c92165b67523a0e7e5168bf634518fffbfb2",
	name: "adminResolvePaymentVerificationFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => adminResolvePaymentVerificationFn.__executeServer(opts));
var adminResolvePaymentVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(adminResolvePaymentVerificationFn_createServerFn_handler, async ({ data, context }) => (await server()).adminResolvePaymentVerificationFn({
	data,
	context
}));
var getFeatureAutoPaymentFn_createServerFn_handler = createServerRpc({
	id: "9d41ac8b5f63f502db30618dc706b897c056b7161d6a9009cee1d15349c9a2f9",
	name: "getFeatureAutoPaymentFn",
	filename: "src/lib/news/career-staff-function.ts"
}, (opts) => getFeatureAutoPaymentFn.__executeServer(opts));
var getFeatureAutoPaymentFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getFeatureAutoPaymentFn_createServerFn_handler, async ({ data }) => (await server()).getFeatureAutoPaymentFn({ data }));
//#endregion
export { adminGrantCapabilityFn_createServerFn_handler, adminHireApplicantFn_createServerFn_handler, adminListCareerApplicationsFn_createServerFn_handler, adminListPaymentVerificationsFn_createServerFn_handler, adminResolvePaymentVerificationFn_createServerFn_handler, adminSaveCareerPositionFn_createServerFn_handler, getCareerPositionFn_createServerFn_handler, getFeatureAutoPaymentFn_createServerFn_handler, getMyCapabilitiesFn_createServerFn_handler, getStaffDashboardFn_createServerFn_handler, listCareerPositionsFn_createServerFn_handler, submitCareerApplicationFn_createServerFn_handler, submitPaymentVerificationFn_createServerFn_handler };

//# sourceMappingURL=career-staff-function-C2Lmlx85.js.map