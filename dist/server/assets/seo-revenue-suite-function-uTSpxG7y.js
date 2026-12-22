import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/seo-revenue-suite-function.ts?tss-serverfn-split
var server = () => import("./seo-revenue-suite.server-DAFCibWM.js");
var getProgrammaticPageFn_createServerFn_handler = createServerRpc({
	id: "925f0ec2990128637c333e5f22419016e638be8dd88d738b648722857772bb05",
	name: "getProgrammaticPageFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => getProgrammaticPageFn.__executeServer(opts));
var getProgrammaticPageFn = createServerFn({ method: "GET" }).validator((d) => d).handler(getProgrammaticPageFn_createServerFn_handler, async ({ data }) => (await server()).getProgrammaticPageFn({ data }));
var saveBingSeoSettingsFn_createServerFn_handler = createServerRpc({
	id: "c1e5028b98fac6841090ea1bc03f1d4575d467bed43dcbdd0908e739949f59e4",
	name: "saveBingSeoSettingsFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => saveBingSeoSettingsFn.__executeServer(opts));
var saveBingSeoSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveBingSeoSettingsFn_createServerFn_handler, async ({ data }) => (await server()).saveBingSeoSettingsFn({ data }));
var syncBingWebmasterFn_createServerFn_handler = createServerRpc({
	id: "37e9960498af04243143117207bddb5b1b3f675c942b1a2c6db5bbcb516b6e83",
	name: "syncBingWebmasterFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => syncBingWebmasterFn.__executeServer(opts));
var syncBingWebmasterFn = createServerFn({ method: "POST" }).handler(syncBingWebmasterFn_createServerFn_handler, async () => (await server()).syncBingWebmasterFn());
var recordGscDailyHistoryFn_createServerFn_handler = createServerRpc({
	id: "6ba1697d70455df2db18dd32037a9f433af9deed277f39d8c047f523a6e4abff",
	name: "recordGscDailyHistoryFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => recordGscDailyHistoryFn.__executeServer(opts));
var recordGscDailyHistoryFn = createServerFn({ method: "POST" }).handler(recordGscDailyHistoryFn_createServerFn_handler, async () => (await server()).recordGscDailyHistoryFn());
var listGscDailyHistoryFn_createServerFn_handler = createServerRpc({
	id: "ee169541bc450e55a64cf714d94e2a4e7ee34980fc2df84b9bc9118e54fb30e2",
	name: "listGscDailyHistoryFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listGscDailyHistoryFn.__executeServer(opts));
var listGscDailyHistoryFn = createServerFn({ method: "GET" }).handler(listGscDailyHistoryFn_createServerFn_handler, async () => (await server()).listGscDailyHistoryFn());
var runScheduledSeoCrawlFn_createServerFn_handler = createServerRpc({
	id: "ed31d9a4409ccd77df42389ba641e825df54c96f2b302b57c9d6001584c5d0a5",
	name: "runScheduledSeoCrawlFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => runScheduledSeoCrawlFn.__executeServer(opts));
var runScheduledSeoCrawlFn = createServerFn({ method: "POST" }).handler(runScheduledSeoCrawlFn_createServerFn_handler, async () => (await server()).runScheduledSeoCrawlFn());
var listSeoFixQueueFn_createServerFn_handler = createServerRpc({
	id: "b82c48bdfac2a7c068d721334630e83da83160413fae092f121c8e955616755c",
	name: "listSeoFixQueueFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listSeoFixQueueFn.__executeServer(opts));
var listSeoFixQueueFn = createServerFn({ method: "GET" }).handler(listSeoFixQueueFn_createServerFn_handler, async () => (await server()).listSeoFixQueueFn());
var updateSeoFixItemFn_createServerFn_handler = createServerRpc({
	id: "5ed9e975ff7df16cf762b8493b54e71c5df90c26be1405fba05fef23a2259632",
	name: "updateSeoFixItemFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => updateSeoFixItemFn.__executeServer(opts));
var updateSeoFixItemFn = createServerFn({ method: "POST" }).validator((d) => d).handler(updateSeoFixItemFn_createServerFn_handler, async ({ data }) => (await server()).updateSeoFixItemFn({ data }));
var saveProgrammaticTemplateFn_createServerFn_handler = createServerRpc({
	id: "6649a6cc2d3043a9a42e0371fc54948b2777a222a367c727adf9e3a6786b1b98",
	name: "saveProgrammaticTemplateFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => saveProgrammaticTemplateFn.__executeServer(opts));
var saveProgrammaticTemplateFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveProgrammaticTemplateFn_createServerFn_handler, async ({ data }) => (await server()).saveProgrammaticTemplateFn({ data }));
var generateProgrammaticPagesFn_createServerFn_handler = createServerRpc({
	id: "c4bd9461319734968f2008ee1e5833b64ef6cc05061a00458b367b4c36aecb93",
	name: "generateProgrammaticPagesFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => generateProgrammaticPagesFn.__executeServer(opts));
var generateProgrammaticPagesFn = createServerFn({ method: "POST" }).validator((d) => d).handler(generateProgrammaticPagesFn_createServerFn_handler, async ({ data }) => (await server()).generateProgrammaticPagesFn({ data }));
var sendSeoDigestFn_createServerFn_handler = createServerRpc({
	id: "a1ef3c419d62e7a180e1d9490d420e3920ea84cd54baf5f6ed1c131ddbcd38fc",
	name: "sendSeoDigestFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => sendSeoDigestFn.__executeServer(opts));
var sendSeoDigestFn = createServerFn({ method: "POST" }).handler(sendSeoDigestFn_createServerFn_handler, async () => (await server()).sendSeoDigestFn());
var saveDigestSettingsFn_createServerFn_handler = createServerRpc({
	id: "89107a45a70098ea08616cc2dde9c5446b43fa0306684e77777e1edcd2aa5a6e",
	name: "saveDigestSettingsFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => saveDigestSettingsFn.__executeServer(opts));
var saveDigestSettingsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveDigestSettingsFn_createServerFn_handler, async ({ data }) => (await server()).saveDigestSettingsFn({ data }));
var recordCwvSampleFn_createServerFn_handler = createServerRpc({
	id: "5d0947cc07b808eceb5cc2f73a3f9a68bc95e7aed51434b86879aee65f6e0389",
	name: "recordCwvSampleFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => recordCwvSampleFn.__executeServer(opts));
var recordCwvSampleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordCwvSampleFn_createServerFn_handler, async ({ data }) => (await server()).recordCwvSampleFn({ data }));
var listCwvHistoryFn_createServerFn_handler = createServerRpc({
	id: "4e80992ad75144831705a0360deb7b7968f17fbdf3e30872f3232d1dc95aa830",
	name: "listCwvHistoryFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listCwvHistoryFn.__executeServer(opts));
var listCwvHistoryFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(listCwvHistoryFn_createServerFn_handler, async ({ data }) => (await server()).listCwvHistoryFn({ data }));
var listDiscoverDeskFn_createServerFn_handler = createServerRpc({
	id: "2e2c267bbaee70c27001006e2249bbd3414ecb963e55f0b1e83abf8544b18f12",
	name: "listDiscoverDeskFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listDiscoverDeskFn.__executeServer(opts));
var listDiscoverDeskFn = createServerFn({ method: "GET" }).handler(listDiscoverDeskFn_createServerFn_handler, async () => (await server()).listDiscoverDeskFn());
var seoRevenueSuiteOverviewFn_createServerFn_handler = createServerRpc({
	id: "552ef2d3ab3d31c36d7ee30ed8f434cb75165eb39ad6a89eec799a7dfc8a9ad5",
	name: "seoRevenueSuiteOverviewFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => seoRevenueSuiteOverviewFn.__executeServer(opts));
var seoRevenueSuiteOverviewFn = createServerFn({ method: "GET" }).handler(seoRevenueSuiteOverviewFn_createServerFn_handler, async () => (await server()).seoRevenueSuiteOverviewFn());
var listLocalSeoPacksFn_createServerFn_handler = createServerRpc({
	id: "3cf7c0875e8888c7f4c9fad8b61931ff5d369f7406dcdd1df59f9bfa06461e60",
	name: "listLocalSeoPacksFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listLocalSeoPacksFn.__executeServer(opts));
var listLocalSeoPacksFn = createServerFn({ method: "GET" }).handler(listLocalSeoPacksFn_createServerFn_handler, async () => (await server()).listLocalSeoPacksFn());
var orderLocalSeoPackFn_createServerFn_handler = createServerRpc({
	id: "18cb8b6448455fb01e47d86e03c651333b428844fce35307919affae4f5e5571",
	name: "orderLocalSeoPackFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => orderLocalSeoPackFn.__executeServer(opts));
var orderLocalSeoPackFn = createServerFn({ method: "POST" }).validator((d) => d).handler(orderLocalSeoPackFn_createServerFn_handler, async ({ data }) => (await server()).orderLocalSeoPackFn({ data }));
var listSeoServicePackagesFn_createServerFn_handler = createServerRpc({
	id: "01c0726723d8aa0d7650145584f04139d3226d247f6de56a300b14bb1f72e9cf",
	name: "listSeoServicePackagesFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listSeoServicePackagesFn.__executeServer(opts));
var listSeoServicePackagesFn = createServerFn({ method: "GET" }).handler(listSeoServicePackagesFn_createServerFn_handler, async () => (await server()).listSeoServicePackagesFn());
var orderSeoServicePackageFn_createServerFn_handler = createServerRpc({
	id: "d8390655eb96578e36010f421c165d7cae1adacf7781f72f34eac401a3e2196d",
	name: "orderSeoServicePackageFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => orderSeoServicePackageFn.__executeServer(opts));
var orderSeoServicePackageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(orderSeoServicePackageFn_createServerFn_handler, async ({ data }) => (await server()).orderSeoServicePackageFn({ data }));
var listPrPackagesFn_createServerFn_handler = createServerRpc({
	id: "b8216b68ad674968bcb9144fdeffa3ea37d687d92e7d033bf0f6830bb99d0c76",
	name: "listPrPackagesFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listPrPackagesFn.__executeServer(opts));
var listPrPackagesFn = createServerFn({ method: "GET" }).handler(listPrPackagesFn_createServerFn_handler, async () => (await server()).listPrPackagesFn());
var orderPrPackageFn_createServerFn_handler = createServerRpc({
	id: "d6f046a21c738b80590c7e4e42f27ab5133aaa099816e25ee86b8aa3d3e4dc89",
	name: "orderPrPackageFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => orderPrPackageFn.__executeServer(opts));
var orderPrPackageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(orderPrPackageFn_createServerFn_handler, async ({ data }) => (await server()).orderPrPackageFn({ data }));
var subscribeSeoEmailFn_createServerFn_handler = createServerRpc({
	id: "b5ed6f15435096edc9218c030e3e697bd3621667843a04c10f1beb8cb34447fd",
	name: "subscribeSeoEmailFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => subscribeSeoEmailFn.__executeServer(opts));
var subscribeSeoEmailFn = createServerFn({ method: "POST" }).validator((d) => d).handler(subscribeSeoEmailFn_createServerFn_handler, async ({ data }) => (await server()).subscribeSeoEmailFn({ data }));
var trendingSearchQueriesFn_createServerFn_handler = createServerRpc({
	id: "4ff7a0dfcf12c7ab8b505c68c1e29a095054899b0f88b50e859f1cd4cfb91e8c",
	name: "trendingSearchQueriesFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => trendingSearchQueriesFn.__executeServer(opts));
var trendingSearchQueriesFn = createServerFn({ method: "GET" }).handler(trendingSearchQueriesFn_createServerFn_handler, async () => (await server()).trendingSearchQueriesFn());
var saveCrawlScheduleFn_createServerFn_handler = createServerRpc({
	id: "916b925f63c3b2644087793c9919f4ca2b60fd6d5b3347e04771003d16b2cc39",
	name: "saveCrawlScheduleFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => saveCrawlScheduleFn.__executeServer(opts));
var saveCrawlScheduleFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveCrawlScheduleFn_createServerFn_handler, async ({ data }) => (await server()).saveCrawlScheduleFn({ data }));
var listAffiliateOffersFn_createServerFn_handler = createServerRpc({
	id: "714798f52db590ba359b0a86723670d91be6e01335ab35dc3ba5c883958a3022",
	name: "listAffiliateOffersFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listAffiliateOffersFn.__executeServer(opts));
var listAffiliateOffersFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(listAffiliateOffersFn_createServerFn_handler, async ({ data }) => (await server()).listAffiliateOffersFn({ data }));
var saveAffiliateOfferFn_createServerFn_handler = createServerRpc({
	id: "ae6a577c6ece856c7dd7f29736c070e60a89753dcbbc6dfe475ec7e1017d49ae",
	name: "saveAffiliateOfferFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => saveAffiliateOfferFn.__executeServer(opts));
var saveAffiliateOfferFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveAffiliateOfferFn_createServerFn_handler, async ({ data }) => (await server()).saveAffiliateOfferFn({ data }));
var trackAffiliateClickFn_createServerFn_handler = createServerRpc({
	id: "14b2d611192bf02bf6bd3219d9904ef5e36cd5cdc5d06838ae63df9662abc6e2",
	name: "trackAffiliateClickFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => trackAffiliateClickFn.__executeServer(opts));
var trackAffiliateClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(trackAffiliateClickFn_createServerFn_handler, async ({ data }) => (await server()).trackAffiliateClickFn({ data }));
var listPaaForArticleFn_createServerFn_handler = createServerRpc({
	id: "be27b24b80b18c64ce8c91c4c88b20f00496342e5715a325580f904c3ac1d571",
	name: "listPaaForArticleFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listPaaForArticleFn.__executeServer(opts));
var listPaaForArticleFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listPaaForArticleFn_createServerFn_handler, async ({ data }) => (await server()).listPaaForArticleFn({ data }));
var savePaaBlockFn_createServerFn_handler = createServerRpc({
	id: "c6b1a14ee757832170d69f076fa183d30ad964914f797f2ff04a56754d7df401",
	name: "savePaaBlockFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => savePaaBlockFn.__executeServer(opts));
var savePaaBlockFn = createServerFn({ method: "POST" }).validator((d) => d).handler(savePaaBlockFn_createServerFn_handler, async ({ data }) => (await server()).savePaaBlockFn({ data }));
var hreflangForPathFn_createServerFn_handler = createServerRpc({
	id: "3036fd966b150e58fdacbff5e26f61e9b0c4feedcf82250b106d52e3ae9d73d9",
	name: "hreflangForPathFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => hreflangForPathFn.__executeServer(opts));
var hreflangForPathFn = createServerFn({ method: "GET" }).validator((d) => d).handler(hreflangForPathFn_createServerFn_handler, async ({ data }) => (await server()).hreflangForPathFn({ data }));
var saveHreflangFn_createServerFn_handler = createServerRpc({
	id: "e0efdcd33bc64553e6e5dbc11004b488caf36ef6ba16d116a14091ac58224e90",
	name: "saveHreflangFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => saveHreflangFn.__executeServer(opts));
var saveHreflangFn = createServerFn({ method: "POST" }).validator((d) => d).handler(saveHreflangFn_createServerFn_handler, async ({ data }) => (await server()).saveHreflangFn({ data }));
var generateInternalLinkSuggestionsFn_createServerFn_handler = createServerRpc({
	id: "b1183cd7702b8c3a7450b84197b3552d2d447178822c6a15ec67add10c3bcba7",
	name: "generateInternalLinkSuggestionsFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => generateInternalLinkSuggestionsFn.__executeServer(opts));
var generateInternalLinkSuggestionsFn = createServerFn({ method: "POST" }).validator((d) => d).handler(generateInternalLinkSuggestionsFn_createServerFn_handler, async ({ data }) => (await server()).generateInternalLinkSuggestionsFn({ data }));
var listInternalLinkSuggestionsFn_createServerFn_handler = createServerRpc({
	id: "d3e4bc6966c3e2c565cb21135a53bd6cb5687b2eb0194b8b8f76f02762abddf7",
	name: "listInternalLinkSuggestionsFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listInternalLinkSuggestionsFn.__executeServer(opts));
var listInternalLinkSuggestionsFn = createServerFn({ method: "GET" }).validator((d) => d).handler(listInternalLinkSuggestionsFn_createServerFn_handler, async ({ data }) => (await server()).listInternalLinkSuggestionsFn({ data }));
var recordDiscoverStatFn_createServerFn_handler = createServerRpc({
	id: "9e55e41356ae6f4e1fd4b4b9176605ecbc8fd3ba00979ba54cdef27fbd212f77",
	name: "recordDiscoverStatFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => recordDiscoverStatFn.__executeServer(opts));
var recordDiscoverStatFn = createServerFn({ method: "POST" }).validator((d) => d).handler(recordDiscoverStatFn_createServerFn_handler, async ({ data }) => (await server()).recordDiscoverStatFn({ data }));
var listLocalesFn_createServerFn_handler = createServerRpc({
	id: "b91b5f6fe688bc09206865a8e6aca8ed6b9c722b95d806243264b50df2e9ed41",
	name: "listLocalesFn",
	filename: "src/lib/news/seo-revenue-suite-function.ts"
}, (opts) => listLocalesFn.__executeServer(opts));
var listLocalesFn = createServerFn({ method: "GET" }).handler(listLocalesFn_createServerFn_handler, async () => (await server()).listLocalesFn());
//#endregion
export { generateInternalLinkSuggestionsFn_createServerFn_handler, generateProgrammaticPagesFn_createServerFn_handler, getProgrammaticPageFn_createServerFn_handler, hreflangForPathFn_createServerFn_handler, listAffiliateOffersFn_createServerFn_handler, listCwvHistoryFn_createServerFn_handler, listDiscoverDeskFn_createServerFn_handler, listGscDailyHistoryFn_createServerFn_handler, listInternalLinkSuggestionsFn_createServerFn_handler, listLocalSeoPacksFn_createServerFn_handler, listLocalesFn_createServerFn_handler, listPaaForArticleFn_createServerFn_handler, listPrPackagesFn_createServerFn_handler, listSeoFixQueueFn_createServerFn_handler, listSeoServicePackagesFn_createServerFn_handler, orderLocalSeoPackFn_createServerFn_handler, orderPrPackageFn_createServerFn_handler, orderSeoServicePackageFn_createServerFn_handler, recordCwvSampleFn_createServerFn_handler, recordDiscoverStatFn_createServerFn_handler, recordGscDailyHistoryFn_createServerFn_handler, runScheduledSeoCrawlFn_createServerFn_handler, saveAffiliateOfferFn_createServerFn_handler, saveBingSeoSettingsFn_createServerFn_handler, saveCrawlScheduleFn_createServerFn_handler, saveDigestSettingsFn_createServerFn_handler, saveHreflangFn_createServerFn_handler, savePaaBlockFn_createServerFn_handler, saveProgrammaticTemplateFn_createServerFn_handler, sendSeoDigestFn_createServerFn_handler, seoRevenueSuiteOverviewFn_createServerFn_handler, subscribeSeoEmailFn_createServerFn_handler, syncBingWebmasterFn_createServerFn_handler, trackAffiliateClickFn_createServerFn_handler, trendingSearchQueriesFn_createServerFn_handler, updateSeoFixItemFn_createServerFn_handler };

//# sourceMappingURL=seo-revenue-suite-function-uTSpxG7y.js.map