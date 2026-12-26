import { t as createServerFn } from "./createServerFn-Co30mfp4.js";
import { a as getSql } from "./db-dKBOLXm0.js";
import { t as authMiddleware } from "./middleware-BgO7cHFO.js";
import { t as createServerRpc } from "./createServerRpc-4Ya7DZK6.js";
import { t as getSecuritySettings } from "./settings.server-Ci4G30YW.js";
//#region src/lib/security/security-admin.ts?tss-serverfn-split
async function requireAdmin(userId) {
	const sql = await getSql();
	const rows = await sql`select role from profiles where user_id = ${userId}`;
	if (!["admin", "super_admin"].includes(String(rows[0]?.role))) throw new Error("Admins only.");
	return sql;
}
var loadSecuritySettingsFn_createServerFn_handler = createServerRpc({
	id: "92b69f7cdcbad3b8c4264441f5af0d3cf0f16acdeddcc4361a00ffede7da4fb2",
	name: "loadSecuritySettingsFn",
	filename: "src/lib/security/security-admin.ts"
}, (opts) => loadSecuritySettingsFn.__executeServer(opts));
var loadSecuritySettingsFn = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(loadSecuritySettingsFn_createServerFn_handler, async ({ context }) => {
	await requireAdmin(context.userId);
	return getSecuritySettings();
});
var saveSecuritySettingsFn_createServerFn_handler = createServerRpc({
	id: "f61df0f7ad4abc25d29d2ccd9cd1d3425c705be44e2546e22f45458eba4ab666",
	name: "saveSecuritySettingsFn",
	filename: "src/lib/security/security-admin.ts"
}, (opts) => saveSecuritySettingsFn.__executeServer(opts));
var saveSecuritySettingsFn = createServerFn({ method: "POST" }).middleware([authMiddleware]).inputValidator((d) => d).handler(saveSecuritySettingsFn_createServerFn_handler, async ({ context, data }) => {
	const sql = await requireAdmin(context.userId);
	const limit = (v) => Math.min(1e3, Math.max(5, Math.round(Number(v) || 0)));
	const token = String(data.mpesaCallbackToken || "").trim();
	if (token && !/^[A-Za-z0-9_-]{24,100}$/.test(token)) throw new Error("Token must be 24–100 letters, numbers, - or _.");
	await sql`
      update security_settings set auth_max = ${limit(data.authMax)},
        upload_max = ${limit(data.uploadMax)}, comment_max = ${limit(data.commentMax)},
        mpesa_callback_token = ${token},
        paypal_webhook_id = ${String(data.paypalWebhookId || "").trim().slice(0, 80)},
        image_max_width = ${Math.min(4e3, Math.max(400, Math.round(Number(data.imageMaxWidth) || 1600)))},
        home_cache_sec = ${Math.min(600, Math.max(0, Math.round(Number(data.homeCacheSec) || 0)))},
        image_quality = ${Math.min(100, Math.max(40, Math.round(Number(data.imageQuality) || 82)))}
      where id = 1
    `;
	return { ok: true };
});
var imageSettingsFn_createServerFn_handler = createServerRpc({
	id: "c77c2a227b33b1c24e28631aee6d2f8b7100cf4c697824f2f33e89de96540abb",
	name: "imageSettingsFn",
	filename: "src/lib/security/security-admin.ts"
}, (opts) => imageSettingsFn.__executeServer(opts));
var imageSettingsFn = createServerFn({ method: "GET" }).handler(imageSettingsFn_createServerFn_handler, async () => {
	const { imageMaxWidth, imageQuality } = await getSecuritySettings();
	return {
		imageMaxWidth,
		imageQuality
	};
});
//#endregion
export { imageSettingsFn_createServerFn_handler, loadSecuritySettingsFn_createServerFn_handler, saveSecuritySettingsFn_createServerFn_handler };

//# sourceMappingURL=security-admin-Cf3HDtO0.js.map