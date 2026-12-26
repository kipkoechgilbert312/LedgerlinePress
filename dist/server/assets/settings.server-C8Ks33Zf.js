import { r as __exportAll } from "./rolldown-runtime-7_rZTKki.js";
import { a as getSql } from "./db-RUbJNqVS.js";
//#region src/lib/security/settings.server.ts
var settings_server_exports = /* @__PURE__ */ __exportAll({
	getSecuritySettings: () => getSecuritySettings,
	rejectForgedCallback: () => rejectForgedCallback
});
/** Admin-editable values (Desk → Security). Falls back to defaults before migration. */
async function getSecuritySettings() {
	let r = {};
	try {
		r = (await (await getSql())`select * from security_settings where id = 1`)[0] ?? {};
	} catch {}
	return {
		authMax: Number(r.auth_max) || 20,
		uploadMax: Number(r.upload_max) || 30,
		commentMax: Number(r.comment_max) || 40,
		mpesaCallbackToken: String(r.mpesa_callback_token || ""),
		paypalWebhookId: String(r.paypal_webhook_id || ""),
		imageMaxWidth: Number(r.image_max_width) || 1600,
		imageQuality: Number(r.image_quality) || 82,
		homeCacheSec: Number(r.home_cache_sec ?? 60)
	};
}
/** Returns a 403 response when an admin token is set and the callback URL lacks it. */
async function rejectForgedCallback(request) {
	const { mpesaCallbackToken } = await getSecuritySettings();
	if (!mpesaCallbackToken) return null;
	if (new URL(request.url).searchParams.get("token") === mpesaCallbackToken) return null;
	return new Response("Forbidden", { status: 403 });
}
//#endregion
export { rejectForgedCallback as n, settings_server_exports as r, getSecuritySettings as t };

//# sourceMappingURL=settings.server-C8Ks33Zf.js.map