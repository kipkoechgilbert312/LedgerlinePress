import { f as TSS_SERVER_FUNCTION } from "./createServerFn-Co30mfp4.js";
import { t as getServerFnById } from "./__23tanstack-start-server-fn-resolver-BTKhYjXb.js";
//#region node_modules/@tanstack/start-server-core/dist/esm/createSsrRpc.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
//#endregion
export { createSsrRpc as t };

//# sourceMappingURL=createSsrRpc-B1b8maHg.js.map