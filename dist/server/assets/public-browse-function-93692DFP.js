import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc-B1b8maHg.js";
//#region src/lib/news/public-browse-function.ts
var listPublicCategoriesPageFn = createServerFn({ method: "GET" }).handler(createSsrRpc("39c2bbcc5e03b254bf88038131fd36bf81abbb7b12a1da228875fd8bdf9f2de6"));
var getCategoryPageFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("0f869fca554e220c24bb0b1389f7310c4d5c1947ece9446c4b075d89255c1573"));
var getTagPageFn = createServerFn({ method: "GET" }).validator((d) => d).handler(createSsrRpc("569527dec4c42805a210db2e235712b09131df5f5b80549901818a6601ff36f3"));
//#endregion
export { getTagPageFn as n, listPublicCategoriesPageFn as r, getCategoryPageFn as t };

//# sourceMappingURL=public-browse-function-93692DFP.js.map