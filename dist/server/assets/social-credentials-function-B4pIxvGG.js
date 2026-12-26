import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { t as authMiddleware } from "./middleware-BNKjnEqW.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
//#region src/lib/news/social-credentials-function.ts?tss-serverfn-split
var getSocialCredentialsAdminFn_createServerFn_handler = createServerRpc({
	id: "377148016952b482f03332254e5e0982a2692aaa885cc09f6698239fd8ccb8a3",
	name: "getSocialCredentialsAdminFn",
	filename: "src/lib/news/social-credentials-function.ts"
}, (opts) => getSocialCredentialsAdminFn.__executeServer(opts));
var getSocialCredentialsAdminFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(getSocialCredentialsAdminFn_createServerFn_handler, async ({ context }) => {
	return (await import("./social-credentials.server-CTF3Tx10.js")).getSocialCredentialsAdmin(context);
});
var saveSocialCredentialsFn_createServerFn_handler = createServerRpc({
	id: "55bcebb6752ef2b85abe79567f47dd03a4d075fb9c75d935c7f1671a5d5e01ba",
	name: "saveSocialCredentialsFn",
	filename: "src/lib/news/social-credentials-function.ts"
}, (opts) => saveSocialCredentialsFn.__executeServer(opts));
var saveSocialCredentialsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(saveSocialCredentialsFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./social-credentials.server-CTF3Tx10.js")).saveSocialCredentials(data, context);
});
var getSocialCredentialsPublicFn_createServerFn_handler = createServerRpc({
	id: "347d5ff6c377625f6719ed79f2d6e4eeab8e2b1e8cb2a6dd44e0c0d1ffae3836",
	name: "getSocialCredentialsPublicFn",
	filename: "src/lib/news/social-credentials-function.ts"
}, (opts) => getSocialCredentialsPublicFn.__executeServer(opts));
var getSocialCredentialsPublicFn = createServerFn({ method: "GET" }).handler(getSocialCredentialsPublicFn_createServerFn_handler, async () => {
	return (await import("./social-credentials.server-CTF3Tx10.js")).getSocialCredentialsPublic();
});
var publishToSocialNetworkFn_createServerFn_handler = createServerRpc({
	id: "0ff14f8e3130f9f1ac2a66355cbebaf714d185c8e67573991fcb8c2dae6b7d6c",
	name: "publishToSocialNetworkFn",
	filename: "src/lib/news/social-credentials-function.ts"
}, (opts) => publishToSocialNetworkFn.__executeServer(opts));
var publishToSocialNetworkFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((d) => d).handler(publishToSocialNetworkFn_createServerFn_handler, async ({ data, context }) => {
	return (await import("./social-credentials.server-CTF3Tx10.js")).publishToSocialNetwork(data, context);
});
var listSocialPublishLogFn_createServerFn_handler = createServerRpc({
	id: "4dc09b00892d073cf80da37012be4e3045223f97557673df2d56ae8d987defe5",
	name: "listSocialPublishLogFn",
	filename: "src/lib/news/social-credentials-function.ts"
}, (opts) => listSocialPublishLogFn.__executeServer(opts));
var listSocialPublishLogFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listSocialPublishLogFn_createServerFn_handler, async ({ context }) => {
	return (await import("./social-credentials.server-CTF3Tx10.js")).listSocialPublishLog(context);
});
//#endregion
export { getSocialCredentialsAdminFn_createServerFn_handler, getSocialCredentialsPublicFn_createServerFn_handler, listSocialPublishLogFn_createServerFn_handler, publishToSocialNetworkFn_createServerFn_handler, saveSocialCredentialsFn_createServerFn_handler };

//# sourceMappingURL=social-credentials-function-B4pIxvGG.js.map