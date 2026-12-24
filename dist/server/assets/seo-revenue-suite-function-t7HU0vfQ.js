import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-C8tlcgO6.js";
//#region src/lib/news/seo-revenue-suite-function.ts
var getProgrammaticPageFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("925f0ec2990128637c333e5f22419016e638be8dd88d738b648722857772bb05"));
var saveBingSeoSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("c1e5028b98fac6841090ea1bc03f1d4575d467bed43dcbdd0908e739949f59e4"));
var syncBingWebmasterFn = createServerFn({ method: "POST" }).handler(createSsrRpc("37e9960498af04243143117207bddb5b1b3f675c942b1a2c6db5bbcb516b6e83"));
var recordGscDailyHistoryFn = createServerFn({ method: "POST" }).handler(createSsrRpc("6ba1697d70455df2db18dd32037a9f433af9deed277f39d8c047f523a6e4abff"));
var listGscDailyHistoryFn = createServerFn({ method: "GET" }).handler(createSsrRpc("ee169541bc450e55a64cf714d94e2a4e7ee34980fc2df84b9bc9118e54fb30e2"));
var runScheduledSeoCrawlFn = createServerFn({ method: "POST" }).handler(createSsrRpc("ed31d9a4409ccd77df42389ba641e825df54c96f2b302b57c9d6001584c5d0a5"));
var listSeoFixQueueFn = createServerFn({ method: "GET" }).handler(createSsrRpc("b82c48bdfac2a7c068d721334630e83da83160413fae092f121c8e955616755c"));
var updateSeoFixItemFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("5ed9e975ff7df16cf762b8493b54e71c5df90c26be1405fba05fef23a2259632"));
var saveProgrammaticTemplateFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("6649a6cc2d3043a9a42e0371fc54948b2777a222a367c727adf9e3a6786b1b98"));
var generateProgrammaticPagesFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("c4bd9461319734968f2008ee1e5833b64ef6cc05061a00458b367b4c36aecb93"));
var sendSeoDigestFn = createServerFn({ method: "POST" }).handler(createSsrRpc("a1ef3c419d62e7a180e1d9490d420e3920ea84cd54baf5f6ed1c131ddbcd38fc"));
var saveDigestSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("89107a45a70098ea08616cc2dde9c5446b43fa0306684e77777e1edcd2aa5a6e"));
var recordCwvSampleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("5d0947cc07b808eceb5cc2f73a3f9a68bc95e7aed51434b86879aee65f6e0389"));
var listCwvHistoryFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("4e80992ad75144831705a0360deb7b7968f17fbdf3e30872f3232d1dc95aa830"));
var listDiscoverDeskFn = createServerFn({ method: "GET" }).handler(createSsrRpc("2e2c267bbaee70c27001006e2249bbd3414ecb963e55f0b1e83abf8544b18f12"));
var seoRevenueSuiteOverviewFn = createServerFn({ method: "GET" }).handler(createSsrRpc("552ef2d3ab3d31c36d7ee30ed8f434cb75165eb39ad6a89eec799a7dfc8a9ad5"));
var listLocalSeoPacksFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3cf7c0875e8888c7f4c9fad8b61931ff5d369f7406dcdd1df59f9bfa06461e60"));
var orderLocalSeoPackFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("18cb8b6448455fb01e47d86e03c651333b428844fce35307919affae4f5e5571"));
var listSeoServicePackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("01c0726723d8aa0d7650145584f04139d3226d247f6de56a300b14bb1f72e9cf"));
var orderSeoServicePackageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d8390655eb96578e36010f421c165d7cae1adacf7781f72f34eac401a3e2196d"));
var listPrPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("b8216b68ad674968bcb9144fdeffa3ea37d687d92e7d033bf0f6830bb99d0c76"));
var orderPrPackageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("d6f046a21c738b80590c7e4e42f27ab5133aaa099816e25ee86b8aa3d3e4dc89"));
var subscribeSeoEmailFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b5ed6f15435096edc9218c030e3e697bd3621667843a04c10f1beb8cb34447fd"));
var trendingSearchQueriesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("4ff7a0dfcf12c7ab8b505c68c1e29a095054899b0f88b50e859f1cd4cfb91e8c"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("916b925f63c3b2644087793c9919f4ca2b60fd6d5b3347e04771003d16b2cc39"));
createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("714798f52db590ba359b0a86723670d91be6e01335ab35dc3ba5c883958a3022"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("ae6a577c6ece856c7dd7f29736c070e60a89753dcbbc6dfe475ec7e1017d49ae"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("14b2d611192bf02bf6bd3219d9904ef5e36cd5cdc5d06838ae63df9662abc6e2"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("be27b24b80b18c64ce8c91c4c88b20f00496342e5715a325580f904c3ac1d571"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("c6b1a14ee757832170d69f076fa183d30ad964914f797f2ff04a56754d7df401"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("3036fd966b150e58fdacbff5e26f61e9b0c4feedcf82250b106d52e3ae9d73d9"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("e0efdcd33bc64553e6e5dbc11004b488caf36ef6ba16d116a14091ac58224e90"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b1183cd7702b8c3a7450b84197b3552d2d447178822c6a15ec67add10c3bcba7"));
createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("d3e4bc6966c3e2c565cb21135a53bd6cb5687b2eb0194b8b8f76f02762abddf7"));
createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("9e55e41356ae6f4e1fd4b4b9176605ecbc8fd3ba00979ba54cdef27fbd212f77"));
createServerFn({ method: "GET" }).handler(createSsrRpc("b91b5f6fe688bc09206865a8e6aca8ed6b9c722b95d806243264b50df2e9ed41"));
//#endregion
export { trendingSearchQueriesFn as C, syncBingWebmasterFn as S, saveDigestSettingsFn as _, listGscDailyHistoryFn as a, seoRevenueSuiteOverviewFn as b, listSeoFixQueueFn as c, orderPrPackageFn as d, orderSeoServicePackageFn as f, saveBingSeoSettingsFn as g, runScheduledSeoCrawlFn as h, listDiscoverDeskFn as i, listSeoServicePackagesFn as l, recordGscDailyHistoryFn as m, getProgrammaticPageFn as n, listLocalSeoPacksFn as o, recordCwvSampleFn as p, listCwvHistoryFn as r, listPrPackagesFn as s, generateProgrammaticPagesFn as t, orderLocalSeoPackFn as u, saveProgrammaticTemplateFn as v, updateSeoFixItemFn as w, subscribeSeoEmailFn as x, sendSeoDigestFn as y };

//# sourceMappingURL=seo-revenue-suite-function-t7HU0vfQ.js.map