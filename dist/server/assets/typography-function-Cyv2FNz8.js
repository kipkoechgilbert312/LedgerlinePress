import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as createSsrRpc } from "./createSsrRpc--g-Kv-Db.js";
import { t as authMiddleware } from "./middleware-Bs5R6fCj.js";
//#region src/lib/news/typography-function.ts
var typography_function_exports = /* @__PURE__ */ __exportAll({
	FONT_CHOICES: () => FONT_CHOICES,
	getTypographyCssFn: () => getTypographyCssFn,
	getTypographyFn: () => getTypographyFn,
	saveTypographyFn: () => saveTypographyFn
});
var FONT_CHOICES = [
	"Source Sans 3",
	"Fraunces",
	"Calibri",
	"Arial",
	"Georgia",
	"Times New Roman",
	"Verdana",
	"Tahoma",
	"Trebuchet MS",
	"Garamond",
	"Palatino Linotype",
	"Courier New",
	"Segoe UI",
	"Helvetica",
	"Roboto",
	"Open Sans",
	"Lato",
	"Merriweather",
	"Playfair Display",
	"Inter"
];
var getTypographyFn = createServerFn({ method: "GET" }).handler(createSsrRpc("01b57440392c1093b77b261be5d38f965acdf10cc11b4507bc129a7a5a5f9b66"));
var getTypographyCssFn = createServerFn({ method: "GET" }).handler(createSsrRpc("7efa4f49718451c1fdd3b321ab4d2c7de8ea251e39f576375f7e1ab9d524ea07"));
var saveTypographyFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((data) => data).handler(createSsrRpc("96062d0cceb8cb688b7f54f1b7a10e63acb8627f321a9415afad122d3a85e0dd"));
//#endregion
export { typography_function_exports as n, getTypographyCssFn as t };

//# sourceMappingURL=typography-function-Cyv2FNz8.js.map