import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-yeFC1zy8.js";
//#region src/lib/news/career-staff-function.ts
var listCareerPositionsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c2342eaedf1a9bcacace0f37805fdbae308acbd9b3a82d683971286fc1175611"));
var getCareerPositionFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("9ed59be52bd09d8e8312239fb2f4f8805c613510b32aec7616970df0778bd41d"));
var submitCareerApplicationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b816bccd333fb17f5846cc6a595f98fb9a495279ae084bae7205eebb33be31a4"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d875bcfa997914de601f8b5dafb56c756a9d02b7e748a09ef44aa771482ef7ea"));
createServerFn({ method: "GET" }).handler(createSsrRpc("a10c3db0c8ebfd640346bd7bc09b33b07005dbaaca7f3f2e19aa92fc35edd0c2"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("51a4217a8ef662f3bfa49e3c1bd031784504c562fce098c003ff2c8379129113"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("801a4bc7fc379f47903a42504c39a144d6aac22818d187938289e451f6aba650"));
createServerFn({ method: "GET" }).handler(createSsrRpc("d40dc3395729de02fd655714a3a23b5be207f16493cfdf57af62b84a3b5f821b"));
var getStaffDashboardFn = createServerFn({ method: "GET" }).handler(createSsrRpc("57793db49c81d982ae3085eaecd354f83e226be0b7726a66add4861080cddc7f"));
var submitPaymentVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("552a0313851c60b95a5e464e9cd69628147d5b1cad6dbee6ff4b04f4b0134717"));
createServerFn({ method: "GET" }).handler(createSsrRpc("4449f0c5ab4ce9e22c4d370e5912be7fa908f8d6f730db3b209e67f0f7f1e2b3"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ea84db2f00ae3cac3a862d3b53c9c92165b67523a0e7e5168bf634518fffbfb2"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("9d41ac8b5f63f502db30618dc706b897c056b7161d6a9009cee1d15349c9a2f9"));
//#endregion
export { submitPaymentVerificationFn as a, submitCareerApplicationFn as i, getStaffDashboardFn as n, listCareerPositionsFn as r, getCareerPositionFn as t };

//# sourceMappingURL=career-staff-function-B-ww151J.js.map