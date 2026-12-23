import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-CZA2nk0J.js";
//#region src/lib/news/market-function.ts
var marketSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("c67d68b61ce1b3d3b7f2ce891e769bc120e7a6fa20d28d7cf8e7c7db2e848b52"));
var listMarketCategoriesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("d3a535a4038e083a8c747e3a286d107ed438940b9ba7a372f403c41a5059562f"));
var listMarketListingsFn = createServerFn({ method: "GET" }).validator((d = {}) => d).handler(createSsrRpc("285206f7eb5d4df893b84d21ec86f55e4f243f87c3cfe3833bc0e13f258b477c"));
var getMarketListingFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("3a9db8bef90a61d3a2158fb3a27e542c2ba26f6aa5d4827d950a4330555b53bf"));
var submitMarketVerificationFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("1840ff6f462b7f9216f4785d8ab78891167cd7f2241355f67ada462036d2d12d"));
var updateSellerProfileFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("719f831cde27b72e67781d1b56a640461a1e82b623f556ea8c5e452f755adb40"));
var listSellerPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("872b9be4b8321a3eb100f85e0238e1e761321ec2dc988bd81e1a931eb9e96c75"));
var subscribeSellerPlanFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("e253aabd22cb9dd307ac8e0c1685bf9e1e38ea6a15992ef5b04c3a6e379ab0f8"));
var createMarketListingFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("f86a1925f79a9801e0765f786c54ebfb842fd9e7a795f8a6ff9d42fdcdc2d896"));
var buyMarketListingFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("8902dd52471a9f032bbc8da6ca717a49b0c322c9b4956ffe30b1b03e5b1c453c"));
var myMarketDashboardFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3c691c6c3525d2a7e7b7856dd7c109f77d71eaa9fb95e57a0646d8ee8c86caea"));
var listDealPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("7897b09fe9fc4ea1f480a26ff55362f5d3473a126c100a40979e9d5bfbc6c694"));
var listMarketDealsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("acf56b29aaaeecb91f3a44c5553233c045f1b1732b43082217a7024441e52a26"));
var createMarketDealFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("6a4bdaef991affb8b8007d12b9c880295a0f650b03b5fb9a7b855b4e55f89fd0"));
var redeemMarketDealFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("065bec4eeba07ef4cf05a483e923045b0124154ec5e99e9c3709eb09acc58147"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d46ef3b728b615f8d97d4ca2b5013e5f2115a84935b36b9aa953c531b4dce6de"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("a7de3df3718e7fceeee028ec929bb8a72b97256f1374bfb9c00020a650847704"));
//#endregion
export { listDealPackagesFn as a, listMarketListingsFn as c, myMarketDashboardFn as d, redeemMarketDealFn as f, updateSellerProfileFn as h, getMarketListingFn as i, listSellerPlansFn as l, subscribeSellerPlanFn as m, createMarketDealFn as n, listMarketCategoriesFn as o, submitMarketVerificationFn as p, createMarketListingFn as r, listMarketDealsFn as s, buyMarketListingFn as t, marketSettingsFn as u };

//# sourceMappingURL=market-function-C7Vt-SFX.js.map