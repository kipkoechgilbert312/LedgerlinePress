import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
//#region src/lib/news/tenders-function.ts
var tenderSettingsFn = createServerFn({ method: "GET" }).handler(createSsrRpc("a87be20e8b598a6b7ce91041a0fea1e18259bf54a5a6d16a960360cb0b3bb2a8"));
var listTenderPlansFn = createServerFn({ method: "GET" }).handler(createSsrRpc("2e615844e29e2e8de9efcfd71a097e3e47045f0024753cbb4e411f4da462d32a"));
var listTendersFn = createServerFn({ method: "GET" }).validator((data = {}) => data).handler(createSsrRpc("d38ec39028416a494f17609ecd5eabba5eb7a94fedfc510dca2fbd74aaa6f400"));
var getTenderFn = createServerFn({ method: "GET" }).validator((data) => data).handler(createSsrRpc("444b6783c8cf48fce13d3bd4c57b846619288ef45db17c06cd1cf815f3c75cfd"));
var createTenderFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("860f04de0576148b7a8a06c5aa19fa2c64a7cf48eb691313a7390da6cba43dd9"));
var subscribeTenderPlanFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("3610dd546e41b1c27fcc316ce91c2941971102fa6cad3069bd28909e1a023b75"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("0a26f07842f4652e611638294093214c5fa6b5f8cf9a85f3eb7ea6744e70ee43"));
var submitTenderBidFn = createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("d4f116da31f350dc63787542ba430b8ff093a03cc8368b533bd32ed1251ca6b6"));
var myTenderAccountFn = createServerFn({ method: "GET" }).handler(createSsrRpc("14732767ad6e41e7d69b7906e51e9be9aed8a6d66ae16cfa059008bebb4777b6"));
createServerFn({ method: "POST" }).validator((data) => data).handler(createSsrRpc("cbe2ccc4b72562b1edd38d13b2a510e6d05b2eb22dd5e34a64175586bd4a9a8f"));
//#endregion
export { myTenderAccountFn as a, tenderSettingsFn as c, listTendersFn as i, getTenderFn as n, submitTenderBidFn as o, listTenderPlansFn as r, subscribeTenderPlanFn as s, createTenderFn as t };

//# sourceMappingURL=tenders-function-DNS44E2N.js.map