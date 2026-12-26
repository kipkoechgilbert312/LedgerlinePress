import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
//#region src/lib/news/seo-revenue-suite.server.ts
/**
* SEO Revenue Suite — Bing, scheduled crawls, programmatic pages, affiliates,
* email digests, trending widgets, PAA, local/SEO/PR packages, CWV history,
* hreflang, internal links, Discover desk, daily GSC history.
*/
var saveBingSeoSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("df9f8c5db5feaf8e9342c582ff7817f4bfbe13d2cd2cf51dff684c70dc08a2da"));
var syncBingWebmasterFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("f4805ad04bf5cd320e316520752783944e5db489f9cefc55074547b894271f2c"));
var recordGscDailyHistoryFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("0578b45e71a733952a6ba733f469b1b9e78f1a6db963f44d7f7d9c648fa73ef6"));
var listGscDailyHistoryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("0d7963e478e3c6fc0c0beccee0e56b01d1a21706f0b8040ffb656bd9d9d7c353"));
var runScheduledSeoCrawlFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("dccbaa9b238be6f118140a80e4e71bb3155ed2e5997c0d6878080cf6830ac992"));
var listSeoFixQueueFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("033dc0ae9cb950cb447c38fc7a079e23c5ea913b9dc55377d61057b33dd7f557"));
var updateSeoFixItemFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0e060b17efa54de740b962790e436068644e019a16a91742eb8cbf5f1d43aa00"));
var saveCrawlScheduleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("16a2bded1b3d5f782a183fe10a9bdc1ae676e16b71a1ce90ecf9fa775a54dcb2"));
var saveProgrammaticTemplateFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("620a942fe5c108cc0f2eafe8e2fa531e052a5c4ddc2a5a98df4a862e7d626cac"));
var generateProgrammaticPagesFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e963826a0f484c4a4ba0e3434d82d4e8b6d48714a0dc6cc531e91e9e4fbc72c5"));
var getProgrammaticPageFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("3573bc788af59370eef3c6ec365245c0d5ace0713bbd9b06b7f3e088242904d5"));
var listAffiliateOffersFn = createServerFn({ method: "GET" }).validator((d) => d || {}).handler(createSsrRpc("ab413625e93759fb35b6d3fe0230542c4c32bebeaa3d7cbcc09cb75148c4b6c1"));
var saveAffiliateOfferFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e19c505bca4e74a1aeaf53500c4e2fde7a11d9bd4b1cba4dcc9c3d23a6f00617"));
var trackAffiliateClickFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("493a5669558cbc06b7754f226b0d08e535cc4c6c4604306c3d6f98af7f66a758"));
var subscribeSeoEmailFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("b4b29be3605d96675ebdfcaf544be72f7815561b86202f25b15c6a286e6ca9e1"));
var sendSeoDigestFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(createSsrRpc("d7d160f6c61529c875e6844b77e66c56d659983ea2726583687a7d4b58089f95"));
var saveDigestSettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("3103e88d1300246adf3dd6ad0f0109094c7d3d3461cea5aae4469176532bc9bc"));
var trendingSearchQueriesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3bceaa5b8f0023171f62017d1555b18f8b96c0dcf24f00bfc0a9f7cf363a15d1"));
var listPaaForArticleFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("00faca41b1b9f764e49577b0a02846ef3d70fc5bcea8851e4e668422f348f2fc"));
var savePaaBlockFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4de32f3b22ff03a962ac4004e55f364f268c7827c6c0b7191ea953f1be6bd59f"));
var listLocalSeoPacksFn = createServerFn({ method: "GET" }).handler(createSsrRpc("338ad78fbe9fbdfb53cb53102d92c88f350d0e05b54619efb0ee00abd81316d1"));
var orderLocalSeoPackFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("76c2f3ae2e93c00162e2695b019c6efa9d19f7af32539652dd431297ea5e5c04"));
var listSeoServicePackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("bf4fe71d9aadf9440da8d3f1b999cbc0569d88e5feba4590cb3d7ef37750d765"));
var orderSeoServicePackageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("a6525a8104c6e9587bfad71f5ec2f472ade121de08ef305b058bc24ad4752645"));
var listPrPackagesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("3571bcf0d7b72d2f820a0348664431725556b5f016b0ce6816e99ad2d7ea0313"));
var orderPrPackageFn = createServerFn({ method: "POST" }).validator((d) => d).handler(createSsrRpc("8436f586df5b266c9be07f0d5ec183409240bad54a526b6a557c8fa1e0b3eec7"));
var recordCwvSampleFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("9df3f87b3d45029c5ded7657715014facd4618959001a6960ceede85beb8084e"));
var listCwvHistoryFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d || {}).handler(createSsrRpc("2ccd97ed371a6c2ce398abae5f9da2653f7a3a2931d8406c9f0cbc9546e8b42b"));
var listLocalesFn = createServerFn({ method: "GET" }).handler(createSsrRpc("0417b8983f1ebb54c6dbb1bf4953ef34aa1577ce186f393a3477f174d154b8c1"));
var saveHreflangFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("0ae4deda25660f67b69f436c312ea496bc094dcc82b87d46692190eec6243400"));
var hreflangForPathFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("87ef55b18d7f9bb73db7738c378beb9e33387f545623ca9c79ed528988d9629d"));
var generateInternalLinkSuggestionsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("8f696ff42f29d2da0630a63b5d925352161d77fd525265dcefa9f1aac6b3f119"));
var listInternalLinkSuggestionsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("e97d4ebd643b7ae3cdfcce952c009d6047eeda595ff2570c876929f1f5e8ad59"));
var listDiscoverDeskFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e60d23ecc508de807d1ef4535e5232e41aa0cb15e04763c8f7ee99b0152646a8"));
var recordDiscoverStatFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(createSsrRpc("4b398f7e3d157724eda6f16b1562f023a2c3df846d3ab1f203582f0105216355"));
var seoRevenueSuiteOverviewFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("e2d6165712c12d40fea1df3eca8d98bf22152650aba8f75768f12d9b8d51b4c0"));
//#endregion
export { generateInternalLinkSuggestionsFn, generateProgrammaticPagesFn, getProgrammaticPageFn, hreflangForPathFn, listAffiliateOffersFn, listCwvHistoryFn, listDiscoverDeskFn, listGscDailyHistoryFn, listInternalLinkSuggestionsFn, listLocalSeoPacksFn, listLocalesFn, listPaaForArticleFn, listPrPackagesFn, listSeoFixQueueFn, listSeoServicePackagesFn, orderLocalSeoPackFn, orderPrPackageFn, orderSeoServicePackageFn, recordCwvSampleFn, recordDiscoverStatFn, recordGscDailyHistoryFn, runScheduledSeoCrawlFn, saveAffiliateOfferFn, saveBingSeoSettingsFn, saveCrawlScheduleFn, saveDigestSettingsFn, saveHreflangFn, savePaaBlockFn, saveProgrammaticTemplateFn, sendSeoDigestFn, seoRevenueSuiteOverviewFn, subscribeSeoEmailFn, syncBingWebmasterFn, trackAffiliateClickFn, trendingSearchQueriesFn, updateSeoFixItemFn };

//# sourceMappingURL=seo-revenue-suite.server-DOLhNF3R.js.map